import crypto from "node:crypto";
import { getAuthAdmin } from "../../config/firebase.js";
import { sendJson } from "../../http/response.js";
import { readJsonBody } from "../../http/read-json-body.js";
import { normalizeDoc } from "../schema/services/schema-crud.service.js";
import { assertEmailCanUseMemberInviteOrPreprovision } from "../members/services/eligibility.js";
import {
  cascadeDeleteMemberRelations,
  enrichMembersWithRoleNames,
  resolveRoleIdByName,
  syncInviteProjects,
  alignMemberRoleTables,
  syncMemberPrimaryRole,
  syncProjectMembersForMember,
  pickHighestPrivilegeRoleName,
} from "../members/services/relation-sync.js";
import {
  deleteMemberProfileData,
  getMemberProfileForm,
  updateMemberProfile,
  upsertMemberFormSnapshot,
} from "../members/services/member-profile.service.js";
import { ensureMemberLinkedRecordsForUserRecord } from "../members/services/ensure-member-linked-records.js";

function parseWithVersion(pathname, base) {
  const escaped = base.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`^/api(?:/v1)?/${escaped}(?:/([^/]+))?(?:/([^/]+))?$`).exec(pathname);
}

function formatDate(date) {
  if (!date) return ""
  const d = date.toDate ? date.toDate() : new Date(date)
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
}

/**
 * @param {Record<string, unknown>} doc
 * @returns {"online"|"active"|"tracking"|"idle"|"offline"}
 */
function effectiveTrackingStatusFromDoc(doc) {
  const raw = (typeof doc.tracking_status === "string" ? doc.tracking_status : "offline").toLowerCase();
  const last = doc.last_presence_at;
  if (last == null) return "offline";
  let t;
  if (typeof last === "object" && last !== null && "toDate" in last && typeof /** @type {{ toDate: () => Date }} */ (last).toDate === "function") {
    t = /** @type {{ toDate: () => Date }} */ (last).toDate();
  } else if (last instanceof Date) {
    t = last;
  } else {
    t = new Date(/** @type {string|number} */ (last));
  }
  if (Number.isNaN(t.getTime())) return "offline";
  const STALE_MS = 120_000;
  if (Date.now() - t.getTime() > STALE_MS) return "offline";
  if (raw === "active" || raw === "tracking") return "active";
  if (raw === "online" || raw === "idle") return raw;
  return "offline";
}

function applyWeeklyLimitUpdate(updates, weeklyLimit) {
  if (weeklyLimit === undefined || weeklyLimit === null) return;
  if (typeof weeklyLimit === "object") {
    updates.weekly_limit = weeklyLimit;
    return;
  }
  if (typeof weeklyLimit === "string") {
    const trimmed = weeklyLimit.trim();
    if (!trimmed || /^no\s/i.test(trimmed)) {
      updates.weekly_limit = null;
      return;
    }
    const numeric = Number(trimmed.replace(/[^\d.]/g, ""));
    updates.weekly_limit = Number.isFinite(numeric) ? String(numeric) : trimmed;
  }
}

async function enrichMembersWithRelations(db, members) {
  if (!members.length) return members;
  const memberIdSet = new Set(members.map((m) => m.id));
  const [teamMembersSnap, teamsSnap, projectMembersSnap] = await Promise.all([
    db.collection("team_members").limit(2000).get(),
    db.collection("teams").limit(500).get(),
    db.collection("project_members").limit(2000).get(),
  ]);
  const teamNameById = new Map(
    teamsSnap.docs.map((doc) => [doc.id, typeof doc.data()?.name === "string" ? doc.data().name : ""]),
  );
  const teamNamesByMember = new Map();
  const teamCountByMember = new Map();
  for (const doc of teamMembersSnap.docs) {
    const row = doc.data() || {};
    const memberId = typeof row.member_id === "string" ? row.member_id : "";
    const teamId = typeof row.team_id === "string" ? row.team_id : "";
    if (!memberIdSet.has(memberId) || !teamId) continue;
    teamCountByMember.set(memberId, (teamCountByMember.get(memberId) || 0) + 1);
    const teamName = teamNameById.get(teamId) || teamId;
    const list = teamNamesByMember.get(memberId) || [];
    if (!list.includes(teamName)) list.push(teamName);
    teamNamesByMember.set(memberId, list);
  }
  const projectCountByMember = new Map();
  for (const doc of projectMembersSnap.docs) {
    const memberId = typeof doc.data()?.member_id === "string" ? doc.data().member_id : "";
    if (!memberIdSet.has(memberId)) continue;
    projectCountByMember.set(memberId, (projectCountByMember.get(memberId) || 0) + 1);
  }
  return members.map((member) => ({
    ...member,
    teams: teamCountByMember.get(member.id) ?? 0,
    team_names: teamNamesByMember.get(member.id) || [],
    projects: projectCountByMember.get(member.id) ?? 0,
  }));
}

function enrichMembersWithRoleNamesFromSnaps(members, memberRolesSnap, rolesSnap) {
  if (!members.length) return members;
  if (!memberRolesSnap || !rolesSnap) return members;
  const memberIdSet = new Set(members.map((m) => m.id));
  const roleNameById = new Map(
    rolesSnap.docs.map((doc) => {
      const row = doc.data() || {};
      return [doc.id, typeof row.name === "string" ? row.name.trim() : ""];
    }),
  );
  const roleNamesByMember = new Map();
  const roleIdByMember = new Map();
  for (const doc of memberRolesSnap.docs) {
    const row = doc.data() || {};
    const memberId = typeof row.member_id === "string" ? row.member_id : "";
    const roleId = typeof row.role_id === "string" ? row.role_id : "";
    if (!memberIdSet.has(memberId) || !roleId) continue;
    roleIdByMember.set(memberId, roleId);
    const storedName = typeof row.role_name === "string" && row.role_name.trim() ? row.role_name.trim() : "";
    const roleNameResolved = storedName || roleNameById.get(roleId);
    if (!roleNameResolved) continue;
    const list = roleNamesByMember.get(memberId) || [];
    list.push(roleNameResolved);
    roleNamesByMember.set(memberId, list);
  }
  return members.map((member) => {
    const fromMemberDoc =
      (typeof member.role_name === "string" && member.role_name.trim())
        ? member.role_name.trim()
        : typeof member.role === "string" && member.role.trim()
          ? member.role.trim()
          : "";
    const fromMemberRoles = roleNamesByMember.get(member.id) || [];
    const resolvedRole = pickHighestPrivilegeRoleName([fromMemberDoc, ...fromMemberRoles]);
    const roleId =
      (typeof member.role_id === "string" && member.role_id) || roleIdByMember.get(member.id) || "";
    return {
      ...member,
      role: resolvedRole,
      role_name: resolvedRole,
      role_id: roleId,
    };
  });
}

function enrichMembersWithRelationsFromSnaps(members, teamMembersSnap, teamsSnap, projectMembersSnap) {
  if (!members.length) return members;
  const memberIdSet = new Set(members.map((m) => m.id));
  
  const teamNameById = new Map();
  if (teamsSnap && teamsSnap.docs) {
    for (const doc of teamsSnap.docs) {
      teamNameById.set(doc.id, typeof doc.data()?.name === "string" ? doc.data().name : "");
    }
  }
  
  const teamNamesByMember = new Map();
  const teamCountByMember = new Map();
  if (teamMembersSnap && teamMembersSnap.docs) {
    for (const doc of teamMembersSnap.docs) {
      const row = doc.data() || {};
      const memberId = typeof row.member_id === "string" ? row.member_id : "";
      const teamId = typeof row.team_id === "string" ? row.team_id : "";
      if (!memberIdSet.has(memberId) || !teamId) continue;
      teamCountByMember.set(memberId, (teamCountByMember.get(memberId) || 0) + 1);
      const teamName = teamNameById.get(teamId) || teamId;
      const list = teamNamesByMember.get(memberId) || [];
      if (!list.includes(teamName)) list.push(teamName);
      teamNamesByMember.set(memberId, list);
    }
  }
  
  const projectCountByMember = new Map();
  if (projectMembersSnap && projectMembersSnap.docs) {
    for (const doc of projectMembersSnap.docs) {
      const memberId = typeof doc.data()?.member_id === "string" ? doc.data().member_id : "";
      if (!memberIdSet.has(memberId)) continue;
      projectCountByMember.set(memberId, (projectCountByMember.get(memberId) || 0) + 1);
    }
  }
  
  return members.map((member) => ({
    ...member,
    teams: teamCountByMember.get(member.id) ?? 0,
    team_names: teamNamesByMember.get(member.id) || [],
    projects: projectCountByMember.get(member.id) ?? 0,
  }));
}

function mapLegacyMember(doc, profilePhotoUrl = "") {
  const first = typeof doc.first_name === "string" ? doc.first_name : "";
  const last = typeof doc.last_name === "string" ? doc.last_name : "";
  const name = `${first} ${last}`.trim() || "Unnamed member";
  const avatarUrl =
    profilePhotoUrl ||
    (typeof doc.photo_url === "string" ? doc.photo_url : "") ||
    (typeof doc.photoURL === "string" ? doc.photoURL : "") ||
    (typeof doc.avatar_url === "string" ? doc.avatar_url : "");
  const initials =
    name
      .split(/\s+/)
      .map((p) => p[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "??";
  return {
    ...normalizeDoc(doc),
    firebaseUid: typeof doc.firebase_uid === "string" ? doc.firebase_uid : "",
    name,
    email: doc.work_email || doc.personal_email || "",
    personalEmail: typeof doc.personal_email === "string" ? doc.personal_email : "",
    phone:
      (typeof doc.phone_number === "string" ? doc.phone_number : "") ||
      (typeof doc.mobile === "string" ? doc.mobile : "") ||
      (typeof doc.phone === "string" ? doc.phone : ""),
    avatarUrl,
    avatar: avatarUrl ? initials : initials,
    avatarColor: typeof doc.avatar_color === "string" ? doc.avatar_color : "#3b82f6",
    lastIp: doc.ip_address || "",
    trackingStatus: effectiveTrackingStatusFromDoc(doc),
    role: doc.role_name || doc.role || "User",
    role_name: doc.role_name || doc.role || "User",
    role_id: typeof doc.role_id === "string" ? doc.role_id : "",
    payment: doc.pay_rate ? `$${doc.pay_rate}/hr` : "",
    limits:
      doc.weekly_limit == null || doc.weekly_limit === ""
        ? "No limit"
        : typeof doc.weekly_limit === "object"
          ? JSON.stringify(doc.weekly_limit)
          : String(doc.weekly_limit),
    dateAdded: formatDate(doc.date_added),
  };
}

async function mapMembersWithProfilePhotos(db, docs, options = {}) {
  let rows = docs.map((d) => ({ id: d.id, ...d.data() }));
  if (options.needsPresence !== false) {
    const { enrichMembersWithPresenceBatch } = await import("../members/services/member-presence.service.js");
    rows = await enrichMembersWithPresenceBatch(db, rows);
  }
  const photoByUid = new Map();
  if (options.needsPhoto !== false) {
    const uids = [
      ...new Set(
        rows
          .map((r) => (typeof r.firebase_uid === "string" ? r.firebase_uid : ""))
          .filter(Boolean),
      ),
    ];
    if (uids.length > 0) {
      const { USER_PROFILES_COLLECTION } = await import("../auth/profile-collection-name.js");
      const refs = uids.map((uid) => db.collection(USER_PROFILES_COLLECTION).doc(uid));
      const snaps = await db.getAll(...refs);
      for (const snap of snaps) {
        if (!snap.exists) continue;
        const photoURL = snap.data()?.photoURL;
        if (typeof photoURL === "string" && photoURL) photoByUid.set(snap.id, photoURL);
      }
    }
  }
  return rows.map((row) => {
    const uid = typeof row.firebase_uid === "string" ? row.firebase_uid : "";
    return mapLegacyMember(row, uid ? photoByUid.get(uid) || "" : "");
  });
}

let hasNormalizedLegacyDocIds = false;

export async function routeCompatibility(req, res, url, db, origin) {
  if ((url.pathname === "/api/members/events" || url.pathname === "/api/v1/members/events") && req.method === "GET") {
    res.writeHead(200, { "Access-Control-Allow-Origin": origin || "*", "Content-Type": "text/event-stream; charset=utf-8", "Cache-Control": "no-cache, no-transform", Connection: "keep-alive" });
    const unsubscribe = db.collection("members").onSnapshot((snapshot) => res.write(`data: ${JSON.stringify({ members: snapshot.docs.map((d) => normalizeDoc({ id: d.id, ...d.data() })) })}\n\n`), (error) => res.write(`event: error\ndata: ${JSON.stringify({ message: error.message })}\n\n`));
    req.on("close", () => unsubscribe());
    return true;
  }
  if ((url.pathname === "/api/members/batch-delete" || url.pathname === "/api/v1/members/batch-delete") && req.method === "POST") {
    const body = await readJsonBody(req);
    const ids = (Array.isArray(body?.ids) ? body.ids : []).filter((id) => typeof id === "string" && id.length > 0);
    if (!ids.length) return sendJson(res, origin, 400, { success: false, error: "body.ids must be a non-empty array" }), true;
    const batch = db.batch();
    for (const id of ids.slice(0, 100)) {
      await cascadeDeleteMemberRelations(db, id);
      batch.delete(db.collection("members").doc(id));
    }
    await batch.commit();
    sendJson(res, origin, 200, { success: true, data: { deleted: Math.min(ids.length, 100) } });
    return true;
  }
  const membersRoot = url.pathname === "/api/members" || url.pathname === "/api/v1/members";
  const membersCurrent =
    url.pathname === "/api/members/current" || url.pathname === "/api/v1/members/current";
  if (membersCurrent && req.method === "GET") {
    const authHeader = req.headers.authorization;
    const token = typeof authHeader === "string" && authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";
    if (!token) return sendJson(res, origin, 401, { success: false, error: "Not authenticated" }), true;
    const auth = getAuthAdmin();
    if (!auth) return sendJson(res, origin, 503, { success: false, error: "Auth not configured" }), true;
    const decoded = await auth.verifyIdToken(token);
    let snap = await db.collection("members").where("firebase_uid", "==", decoded.uid).limit(1).get();
    if (snap.empty && typeof decoded.email === "string" && decoded.email) {
      snap = await db.collection("members").where("work_email", "==", decoded.email.trim().toLowerCase()).limit(1).get();
    }
    if (snap.empty) {
      const indexSnap = await db.collection("member_auth_index").doc(decoded.uid).get();
      const indexedId =
        indexSnap.exists && typeof indexSnap.data()?.member_id === "string" ? indexSnap.data().member_id : "";
      if (indexedId) {
        const indexedDoc = await db.collection("members").doc(indexedId).get();
        if (indexedDoc.exists) snap = { empty: false, docs: [indexedDoc] };
      }
    }
    if (snap.empty) {
      const userRecord = await auth.getUser(decoded.uid);
      await ensureMemberLinkedRecordsForUserRecord(db, userRecord);
      snap = await db.collection("members").where("firebase_uid", "==", decoded.uid).limit(1).get();
      if (snap.empty && typeof decoded.email === "string" && decoded.email) {
        snap = await db.collection("members").where("work_email", "==", decoded.email.trim().toLowerCase()).limit(1).get();
      }
    }
    if (snap.empty) return sendJson(res, origin, 404, { success: false, error: "Member not found" }), true;
    const doc = snap.docs[0];
    await alignMemberRoleTables(db, doc.id, decoded.uid);
    const refreshed = await db.collection("members").doc(doc.id).get();
    const memberDoc = refreshed.exists ? refreshed : doc;
    const [member] = await mapMembersWithProfilePhotos(db, [memberDoc]);
    let enriched = await enrichMembersWithRoleNames(db, [member]);
    enriched = await enrichMembersWithRelations(db, enriched);
    sendJson(res, origin, 200, { success: true, data: enriched[0] });
    return true;
  }
  if (membersRoot && req.method === "GET") {
    const { normalizeLegacyMemberDocumentIds } = await import("../members/services/normalize-member-doc-ids.js");
    if (!hasNormalizedLegacyDocIds) {
      try {
        await normalizeLegacyMemberDocumentIds(db);
        hasNormalizedLegacyDocIds = true;
      } catch (e) {
        console.warn("[members] legacy id normalize:", e instanceof Error ? e.message : e);
      }
    }

    const fieldsParam = url.searchParams.get("fields");
    const fieldsToSelect = fieldsParam
      ? fieldsParam.split(",").map((f) => f.trim()).filter(Boolean)
      : null;

    const needsRoles = !fieldsToSelect || fieldsToSelect.some(f => ["role", "role_name", "role_id", "roleName", "roleId"].includes(f));
    const needsTeams = !fieldsToSelect || fieldsToSelect.some(f => ["teams", "team_names", "teamNames"].includes(f));
    const needsProjects = !fieldsToSelect || fieldsToSelect.some(f => ["projects"].includes(f));
    const needsPresence = !fieldsToSelect || fieldsToSelect.some(f => ["trackingStatus", "tracking_status", "lastPresenceAt", "last_presence_at", "lastIp", "ip_address", "ipAddress"].includes(f));
    const needsPhoto = !fieldsToSelect || fieldsToSelect.some(f => ["avatarUrl", "photo_url", "photoURL", "avatar"].includes(f));

    let membersQuery = db.collection("members").limit(500);
    if (fieldsToSelect) {
      const fields = [...fieldsToSelect];
      if (!fields.includes("date_added")) {
        fields.push("date_added");
      }
      if (needsPhoto && !fields.includes("firebase_uid")) {
        fields.push("firebase_uid");
      }
      if (fieldsToSelect.some(f => ["name", "avatar", "initials"].includes(f))) {
        if (!fields.includes("first_name")) fields.push("first_name");
        if (!fields.includes("last_name")) fields.push("last_name");
      }
      
      const firestoreFields = new Set();
      for (const f of fields) {
        if (f === "dateAdded" || f === "date_added") {
          firestoreFields.add("date_added");
        } else if (f === "firebaseUid" || f === "firebase_uid") {
          firestoreFields.add("firebase_uid");
        } else if (f === "personalEmail" || f === "personal_email") {
          firestoreFields.add("personal_email");
        } else if (f === "weeklyLimit" || f === "weekly_limit" || f === "limits") {
          firestoreFields.add("weekly_limit");
        } else if (f === "payRate" || f === "pay_rate" || f === "payment") {
          firestoreFields.add("pay_rate");
        } else if (f === "payPeriod" || f === "pay_period") {
          firestoreFields.add("pay_period");
        } else if (f === "avatarColor" || f === "avatar_color") {
          firestoreFields.add("avatar_color");
        } else if (f === "trackingStatus" || f === "tracking_status") {
          firestoreFields.add("tracking_status");
          firestoreFields.add("last_presence_at");
        } else if (f === "lastPresenceAt" || f === "last_presence_at") {
          firestoreFields.add("last_presence_at");
        } else if (f === "roleName" || f === "role_name" || f === "role") {
          firestoreFields.add("role_name");
        } else if (f === "roleId" || f === "role_id") {
          firestoreFields.add("role_id");
        } else if (f === "workEmail" || f === "work_email") {
          firestoreFields.add("work_email");
        } else if (f === "employeeId" || f === "employee_id") {
          firestoreFields.add("employee_id");
        } else if (f === "email") {
          firestoreFields.add("work_email");
          firestoreFields.add("personal_email");
        } else if (f === "phone") {
          firestoreFields.add("phone_number");
          firestoreFields.add("mobile");
          firestoreFields.add("phone");
        } else if (f === "avatarUrl" || f === "avatar_url" || f === "photo_url" || f === "photoURL") {
          firestoreFields.add("photo_url");
          firestoreFields.add("photoURL");
          firestoreFields.add("avatar_url");
        } else {
          firestoreFields.add(f);
        }
      }
      
      const physicalFields = [
        "first_name", "last_name", "work_email", "personal_email", "employee_id",
        "ip_address", "status", "date_added", "created_by", "created_by_uid",
        "updated_by", "updated_at", "role_id", "role_name", "role", "pay_rate",
        "pay_period", "weekly_limit", "tracking_status", "last_presence_at",
        "firebase_uid", "phone_number", "mobile", "phone", "avatar_color"
      ];
      const selectFields = Array.from(firestoreFields).filter(f => physicalFields.includes(f));
      if (selectFields.length > 0) {
        membersQuery = membersQuery.select(...selectFields);
      }
    }

    const promises = [
      membersQuery.get(),
      needsRoles ? db.collection("member_roles").limit(2000).get() : Promise.resolve(null),
      needsRoles ? db.collection("roles").limit(100).get() : Promise.resolve(null),
      needsTeams ? db.collection("team_members").limit(2000).get() : Promise.resolve(null),
      needsTeams ? db.collection("teams").limit(500).get() : Promise.resolve(null),
      needsProjects ? db.collection("project_members").limit(2000).get() : Promise.resolve(null),
    ];

    const [
      snapshot,
      memberRolesSnap,
      rolesSnap,
      teamMembersSnap,
      teamsSnap,
      projectMembersSnap
    ] = await Promise.all(promises);

    let members = await mapMembersWithProfilePhotos(db, snapshot.docs, {
      needsPresence,
      needsPhoto
    });
    
    if (needsRoles) {
      members = enrichMembersWithRoleNamesFromSnaps(members, memberRolesSnap, rolesSnap);
    }
    if (needsTeams || needsProjects) {
      members = enrichMembersWithRelationsFromSnaps(members, teamMembersSnap, teamsSnap, projectMembersSnap);
    }
    
    members.sort((a, b) => {
      const toMs = (v) => {
        if (!v) return 0;
        if (typeof v?.toDate === "function") return v.toDate().getTime();
        if (v instanceof Date) return v.getTime();
        const ms = Date.parse(String(v));
        return Number.isFinite(ms) ? ms : 0;
      };
      return toMs(b.date_added ?? b.dateAdded) - toMs(a.date_added ?? a.dateAdded);
    });
    sendJson(res, origin, 200, { success: true, data: members.slice(0, 200), members: members.slice(0, 200) });
    return true;
  }
  if (membersRoot && req.method === "POST") {
    const body = await readJsonBody(req);
    const [firstName, ...rest] = (typeof body.name === "string" ? body.name.trim() : "").split(/\s+/).filter(Boolean);
    const payload = {
      id: crypto.randomUUID(),
      first_name: firstName || "Member",
      last_name: rest.join(" "),
      work_email: typeof body.email === "string" ? body.email : "",
      personal_email: "",
      employee_id: "",
      ip_address: typeof body.lastIp === "string" ? body.lastIp : "",
      status: typeof body.status === "string" ? body.status : "active",
      date_added: new Date(),
      created_by: typeof body.createdBy === "string" ? body.createdBy : "",
      created_by_uid: typeof body.createdByUid === "string" ? body.createdByUid : "",
      updated_by: "",
      updated_at: new Date(),
    };
    if (typeof body.role === "string") {
      const rid = await resolveRoleIdByName(db, body.role);
      payload.role_id = rid;
      const rSnap = await db.collection("roles").doc(rid).get();
      const canonical =
        rSnap.exists && typeof rSnap.data()?.name === "string" && rSnap.data().name.trim()
          ? rSnap.data().name.trim()
          : body.role.trim();
      payload.role_name = canonical;
      payload.role = canonical;
    }
    if (typeof body.payRate === "number") payload.pay_rate = body.payRate;
    if (typeof body.payPeriod === "string") payload.pay_period = body.payPeriod;
    applyWeeklyLimitUpdate(payload, body.weeklyLimit);
    await db.collection("members").doc(payload.id).set(payload);
    if (typeof body.role === "string") {
      await syncMemberPrimaryRole(db, payload.id, body.role, typeof body.createdBy === "string" ? body.createdBy : "");
    }
    const projectIds = Array.isArray(body.projects) ? body.projects.filter((x) => typeof x === "string") : [];
    if (projectIds.length > 0) {
      await syncProjectMembersForMember(
        db,
        payload.id,
        projectIds,
        typeof body.createdBy === "string" ? body.createdBy : "",
      );
    }
    let created = mapLegacyMember({
      ...payload,
      role: typeof body.role === "string" ? body.role : "User",
    });
    [created] = await enrichMembersWithRoleNames(db, [created]);
    [created] = await enrichMembersWithRelations(db, [created]);
    sendJson(res, origin, 201, { success: true, data: created });
    return true;
  }
  const membersMatch = parseWithVersion(url.pathname, "members");
  if (membersMatch?.[1] && !membersMatch?.[2] && req.method === "GET") {
    const id = membersMatch[1];
    if (id === "events" || id === "batch-delete") return false;
    const doc = await db.collection("members").doc(id).get();
    if (!doc.exists) return sendJson(res, origin, 404, { success: false, error: "Not found" }), true;
    let [mapped] = await mapMembersWithProfilePhotos(db, [doc]);
    [mapped] = await enrichMembersWithRoleNames(db, [mapped]);
    [mapped] = await enrichMembersWithRelations(db, [mapped]);
    sendJson(res, origin, 200, { success: true, data: mapped });
    return true;
  }
  const profileMatch = /^\/api(?:\/v1)?\/members\/([^/]+)\/profile$/.exec(url.pathname);
  if (profileMatch?.[1] && req.method === "GET") {
    const id = profileMatch[1];
    try {
      const doc = await db.collection("members").doc(id).get();
      if (!doc.exists) return sendJson(res, origin, 404, { success: false, error: "Not found" }), true;
      let form = await getMemberProfileForm(db, id);
      let [member] = await mapMembersWithProfilePhotos(db, [doc]);
      [member] = await enrichMembersWithRoleNames(db, [member]);
      [member] = await enrichMembersWithRelations(db, [member]);
      if (member?.role) form = { ...form, role: member.role };
      sendJson(res, origin, 200, { success: true, data: { form, member } });
    } catch (error) {
      sendJson(res, origin, 400, { success: false, error: error instanceof Error ? error.message : "Failed to load profile" });
    }
    return true;
  }
  if (profileMatch?.[1] && (req.method === "PATCH" || req.method === "PUT")) {
    const id = profileMatch[1];
    try {
      const body = await readJsonBody(req);
      const updatedBy = typeof body.updatedBy === "string" ? body.updatedBy : "";
      const form = await updateMemberProfile(db, id, body, updatedBy);
      await upsertMemberFormSnapshot(db, id, body, updatedBy);
      const doc = await db.collection("members").doc(id).get();
      let [member] = await mapMembersWithProfilePhotos(db, [doc]);
      [member] = await enrichMembersWithRoleNames(db, [member]);
      [member] = await enrichMembersWithRelations(db, [member]);
      sendJson(res, origin, 200, { success: true, data: { form: { ...form, role: member?.role ?? form.role }, member } });
    } catch (error) {
      sendJson(res, origin, 400, { success: false, error: error instanceof Error ? error.message : "Failed to save profile" });
    }
    return true;
  }
  if (membersMatch?.[1] && req.method === "DELETE") {
    const id = membersMatch[1];
    if (id === "events" || id === "batch-delete" || id === "current") return false;
    try {
      await deleteMemberProfileData(db, id);
      await db.collection("members").doc(id).delete();
      sendJson(res, origin, 200, { success: true, data: { id, deleted: true } });
    } catch (error) {
      sendJson(res, origin, 500, { success: false, error: error instanceof Error ? error.message : "Delete failed" });
    }
    return true;
  }
  if (membersMatch?.[1] && (req.method === "PUT" || req.method === "PATCH")) {
    const id = membersMatch[1];
    if (id === "events" || id === "batch-delete") return false;
    const body = await readJsonBody(req);
    const updates = {};
    if (typeof body.name === "string") {
      const [firstName, ...rest] = body.name.trim().split(/\s+/).filter(Boolean);
      updates.first_name = firstName || "";
      updates.last_name = rest.join(" ");
    }
    if (typeof body.email === "string") updates.work_email = body.email;
    if (typeof body.status === "string") updates.status = body.status;
    if (typeof body.lastIp === "string") updates.ip_address = body.lastIp;
    if (typeof body.updatedBy === "string") updates.updated_by = body.updatedBy;
    if (typeof body.role === "string") {
      const rid = await resolveRoleIdByName(db, body.role);
      updates.role_id = rid;
      const rSnap = await db.collection("roles").doc(rid).get();
      const canonical =
        rSnap.exists && typeof rSnap.data()?.name === "string" && rSnap.data().name.trim()
          ? rSnap.data().name.trim()
          : body.role.trim();
      updates.role_name = canonical;
      updates.role = canonical;
    }
    if (typeof body.payRate === "number") updates.pay_rate = body.payRate;
    if (typeof body.payPeriod === "string") updates.pay_period = body.payPeriod;
    applyWeeklyLimitUpdate(updates, body.weeklyLimit);
    if (typeof body.trackingStatus === "string") updates.tracking_status = body.trackingStatus;
    updates.updated_at = new Date();
    await db.collection("members").doc(id).update(updates);
    const nextDoc = await db.collection("members").doc(id).get();
    const row = nextDoc.exists ? nextDoc.data() || {} : {};
    const syncRoleName =
      typeof body.role === "string"
        ? body.role.trim()
        : typeof row.role_name === "string" && row.role_name.trim()
          ? row.role_name.trim()
          : typeof row.role === "string" && row.role.trim()
            ? row.role.trim()
            : "User";
    const shouldRefreshMemberRoles =
      typeof body.role === "string" ||
      updates.first_name !== undefined ||
      updates.last_name !== undefined ||
      updates.work_email !== undefined;
    if (shouldRefreshMemberRoles) {
      await syncMemberPrimaryRole(db, id, syncRoleName, typeof body.updatedBy === "string" ? body.updatedBy : "");
    }
    const next = await db.collection("members").doc(id).get();
    let mapped = mapLegacyMember({ id: next.id, ...next.data() });
    [mapped] = await enrichMembersWithRoleNames(db, [mapped]);
    [mapped] = await enrichMembersWithRelations(db, [mapped]);
    sendJson(res, origin, 200, { success: true, data: mapped });
    return true;
  }
  const inviteAccept = parseWithVersion(url.pathname, "invites");
  if (inviteAccept?.[1] && inviteAccept?.[2] === "accept" && req.method === "PUT") {
    const id = inviteAccept[1];
    await db.collection("invites").doc(id).update({ status: "accepted", accepted_at: new Date() });
    const next = await db.collection("invites").doc(id).get();
    sendJson(res, origin, 200, { success: true, data: normalizeDoc({ id: next.id, ...next.data() }) });
    return true;
  }
  if ((url.pathname === "/api/invites" || url.pathname === "/api/v1/invites") && req.method === "POST") {
    const body = await readJsonBody(req);
    const payload = { id: crypto.randomUUID(), email: typeof body.email === "string" ? body.email : "", role_id: typeof body.roleId === "string" ? body.roleId : "", pay_rate: typeof body.payRate === "number" ? body.payRate : 0, currency: typeof body.currency === "string" ? body.currency : "USD", status: "pending", sent_at: new Date(), accepted_at: null, created_by: typeof body.createdBy === "string" ? body.createdBy : "", created_by_uid: typeof body.createdByUid === "string" ? body.createdByUid : "", updated_by: "" };
    await db.collection("invites").doc(payload.id).set(payload);
    sendJson(res, origin, 201, { success: true, data: normalizeDoc(payload) });
    return true;
  }
  if ((url.pathname === "/api/invites/bulk" || url.pathname === "/api/v1/invites/bulk") && req.method === "POST") {
    const body = await readJsonBody(req);
    const rows = Array.isArray(body.rows) ? body.rows : [];
    const roleName = typeof body.role === "string" ? body.role.trim() : "User";
    const projects = Array.isArray(body.projects) ? body.projects.filter((x) => typeof x === "string") : [];
    const inviteKind = body.inviteKind === "open_link" ? "open_link" : "email";
    const appOrigin = typeof body.appOrigin === "string" && body.appOrigin.startsWith("http") ? body.appOrigin.replace(/\/$/, "") : "";
    const auth = getAuthAdmin();
    if (inviteKind === "email" && !auth) {
      sendJson(res, origin, 503, { success: false, error: "Cannot verify email availability (Firebase Admin not configured)." });
      return true;
    }
    const seenInRequest = new Set();
    if (inviteKind === "email" && auth) {
      for (const row of rows) {
        const em = typeof row?.email === "string" ? row.email.trim().toLowerCase() : "";
        if (!em) continue;
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) continue;
        if (seenInRequest.has(em)) {
          sendJson(res, origin, 400, { success: false, error: `Duplicate email in this request: ${em}` });
          return true;
        }
        seenInRequest.add(em);
        const check = await assertEmailCanUseMemberInviteOrPreprovision(db, auth, em);
        if (!check.ok) {
          const status = check.reason === "auth_exists" || check.reason === "member_exists" ? 409 : 400;
          sendJson(res, origin, status, {
            success: false,
            error: `${em}: ${check.message}`,
            reason: check.reason,
            email: em,
          });
          return true;
        }
      }
    }
    const created = [];
    for (const row of rows) {
      const email = typeof row?.email === "string" ? row.email.trim().toLowerCase() : "";
      if (inviteKind === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) continue;
      const token = crypto.randomBytes(24).toString("hex");
      const id = crypto.randomUUID();
      const payRaw = typeof row?.pay_rate === "number" ? row.pay_rate : typeof row?.payRate === "number" ? row.payRate : 0;
      const pay_rate = Number.isFinite(payRaw) ? payRaw : 0;
      const role_id = await resolveRoleIdByName(db, roleName);
      const payload = {
        id,
        email: inviteKind === "email" ? email : "",
        invite_token: token,
        invite_kind: inviteKind,
        role_name: roleName,
        role_id,
        pay_rate,
        currency: "USD",
        status: "pending_signup",
        sent_at: new Date(),
        accepted_at: null,
        created_by: typeof row?.created_by === "string" ? row.created_by : typeof body.createdBy === "string" ? body.createdBy : "",
        created_by_uid: typeof body.createdByUid === "string" ? body.createdByUid : "",
        updated_by: "",
      };
      await db.collection("invites").doc(id).set(payload);
      if (projects.length > 0) {
        await syncInviteProjects(
          db,
          id,
          projects,
          typeof body.createdBy === "string" ? body.createdBy : "",
        );
      }
      const invitePath = `/invite/${token}`;
      const inviteUrl = appOrigin ? `${appOrigin}${invitePath}` : invitePath;
      created.push({ ...normalizeDoc(payload), inviteUrl });
      console.info(`[invites/bulk] ${inviteKind} invite ${id} → ${inviteUrl}`);
    }
    sendJson(res, origin, 201, { success: true, data: created });
    return true;
  }
  const memberInvites = parseWithVersion(url.pathname, "member-invites");
  if (memberInvites) {
    const [, id, action] = memberInvites;
    if (!id && req.method === "GET") {
      const snapshot = await db.collection("invites").orderBy("sent_at", "desc").limit(200).get();
      const invites = snapshot.docs.map((d) => normalizeDoc({ id: d.id, ...d.data() }));
      sendJson(res, origin, 200, { success: true, data: invites, invites });
      return true;
    }
    if (id && req.method === "DELETE") return await db.collection("invites").doc(id).delete(), sendJson(res, origin, 200, { success: true, data: { id, deleted: true } }), true;
    if (id && req.method === "PATCH") {
      const body = await readJsonBody(req);
      const updates = {};
      if (typeof body.status === "string") updates.status = body.status;
      if (typeof body.pay_rate === "number") updates.pay_rate = body.pay_rate;
      if (typeof body.role_id === "string") updates.role_id = body.role_id;
      if (Object.keys(updates).length === 0) return sendJson(res, origin, 400, { success: false, error: "No valid fields to update" }), true;
      await db.collection("invites").doc(id).update(updates);
      const next = await db.collection("invites").doc(id).get();
      sendJson(res, origin, 200, { success: true, data: normalizeDoc({ id: next.id, ...next.data() }) });
      return true;
    }
    if (id && action === "accept" && req.method === "POST") return await db.collection("invites").doc(id).update({ status: "accepted", accepted_at: new Date() }), sendJson(res, origin, 200, { success: true, data: normalizeDoc({ id, ...(await (await db.collection("invites").doc(id).get()).data()) }) }), true;
  }
  if (url.pathname === "/api/organization-field-options" || url.pathname === "/api/v1/organization-field-options") {
    const validTypes = ["jobTitle", "department", "jobType", "employmentType", "employedThrough", "workplaceModel", "taxType", "terminationReason", "memberFormSnapshot"];
    if (req.method === "GET") {
      const type = url.searchParams.get("type");
      if (!type || !validTypes.includes(type)) {
        sendJson(res, origin, 400, { success: false, error: "Invalid type" });
        return true;
      }
      const memberDocId = url.searchParams.get("memberDocId");
      let query = db.collection("members_field_data").where("type", "==", type);
      if (memberDocId) query = query.where("memberDocId", "==", memberDocId);
      let snapshot;
      try {
        snapshot = await query.orderBy("position", "asc").limit(200).get();
      } catch {
        snapshot = await query.limit(200).get();
      }
      const options = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      sendJson(res, origin, 200, { success: true, data: options, options });
      return true;
    }
    if (req.method === "POST") {
      const body = await readJsonBody(req);
      const type = typeof body.type === "string" ? body.type : (typeof body.recordType === "string" ? body.recordType : "");
      if (!validTypes.includes(type)) {
        sendJson(res, origin, 400, { success: false, error: "Invalid type" });
        return true;
      }
      if (type === "memberFormSnapshot") {
        const memberDocId = typeof body.memberDocId === "string" ? body.memberDocId : "";
        if (!memberDocId) {
          sendJson(res, origin, 400, { success: false, error: "memberDocId is required for memberFormSnapshot" });
          return true;
        }
        const modifiedBy = typeof body.modifiedBy === "string" ? body.modifiedBy : "";
        const formData = body.formData && typeof body.formData === "object" ? body.formData : body;
        const snapshotId = await upsertMemberFormSnapshot(db, memberDocId, formData, modifiedBy);
        sendJson(res, origin, 200, { success: true, data: { id: snapshotId, memberDocId, type } });
        return true;
      }
      const payload = { type, label: typeof body.label === "string" ? body.label : "", position: Number.isInteger(body.position) ? body.position : 0, created_at: new Date(), ...body };
      const ref = db.collection("members_field_data").doc();
      await ref.set(payload);
      sendJson(res, origin, 201, { success: true, data: { id: ref.id, ...payload } });
      return true;
    }
  }
  return false;
}
