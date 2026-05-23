import crypto from "node:crypto";
import { getAuthAdmin } from "../../config/firebase.js";
import { sendJson } from "../../shared/http/response.js";
import { readJsonBody } from "../../shared/http/read-json-body.js";
import { normalizeDoc } from "../schema/service/schema-crud.service.js";
import { assertEmailCanUseMemberInviteOrPreprovision } from "../members/eligibility.js";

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
    role: doc.role || "User",
    payment: doc.pay_rate ? `$${doc.pay_rate}/hr` : "",
    limits: doc.weekly_limit || null,
    dateAdded: formatDate(doc.date_added),
  };
}

async function mapMembersWithProfilePhotos(db, docs) {
  const rows = docs.map((d) => ({ id: d.id, ...d.data() }));
  const uids = [
    ...new Set(
      rows
        .map((r) => (typeof r.firebase_uid === "string" ? r.firebase_uid : ""))
        .filter(Boolean),
    ),
  ];
  const photoByUid = new Map();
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
  return rows.map((row) => {
    const uid = typeof row.firebase_uid === "string" ? row.firebase_uid : "";
    return mapLegacyMember(row, uid ? photoByUid.get(uid) || "" : "");
  });
}

export async function routeCompatibility(req, res, url, db, origin) {
  if ((url.pathname === "/api/members/events" || url.pathname === "/api/v1/members/events") && req.method === "GET") {
    res.writeHead(200, { "Access-Control-Allow-Origin": origin || "*", "Content-Type": "text/event-stream; charset=utf-8", "Cache-Control": "no-cache, no-transform", Connection: "keep-alive" });
    const unsubscribe = db.collection("members").onSnapshot((snapshot) => res.write(`data: ${JSON.stringify({ members: snapshot.docs.map((d) => normalizeDoc({ id: d.id, ...d.data() })) })}\n\n`), (error) => res.write(`event: error\ndata: ${JSON.stringify({ message: error.message })}\n\n`));
    req.on("close", () => unsubscribe());
    return true;
  }
  if ((url.pathname === "/api/members/batch-delete" || url.pathname === "/api/v1/members/batch-delete") && req.method === "POST") {
    const ids = (Array.isArray((await readJsonBody(req)).ids) ? (await readJsonBody(req)).ids : []).filter((id) => typeof id === "string" && id.length > 0);
    if (!ids.length) return sendJson(res, origin, 400, { success: false, error: "body.ids must be a non-empty array" }), true;
    const batch = db.batch();
    for (const id of ids.slice(0, 100)) batch.delete(db.collection("members").doc(id));
    await batch.commit();
    sendJson(res, origin, 200, { success: true, data: { deleted: Math.min(ids.length, 100) } });
    return true;
  }
  const membersRoot = url.pathname === "/api/members" || url.pathname === "/api/v1/members";
  if (membersRoot && req.method === "GET") {
    const snapshot = await db.collection("members").orderBy("date_added", "desc").limit(200).get();
    const members = await mapMembersWithProfilePhotos(db, snapshot.docs);
    sendJson(res, origin, 200, { success: true, data: members, members });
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
    if (typeof body.role === "string") payload.role = body.role;
    if (typeof body.payRate === "number") payload.pay_rate = body.payRate;
    if (typeof body.payPeriod === "string") payload.pay_period = body.payPeriod;
    if (typeof body.weeklyLimit === "object" && body.weeklyLimit !== null) payload.weekly_limit = body.weeklyLimit;
    await db.collection("members").doc(payload.id).set(payload);
    sendJson(res, origin, 201, { success: true, data: normalizeDoc(payload) });
    return true;
  }
  const membersMatch = parseWithVersion(url.pathname, "members");
  if (membersMatch?.[1] && !membersMatch?.[2] && req.method === "GET") {
    const id = membersMatch[1];
    if (id === "events" || id === "batch-delete") return false;
    const doc = await db.collection("members").doc(id).get();
    if (!doc.exists) return sendJson(res, origin, 404, { success: false, error: "Not found" }), true;
    const [mapped] = await mapMembersWithProfilePhotos(db, [doc]);
    sendJson(res, origin, 200, { success: true, data: mapped });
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
    if (typeof body.role === "string") updates.role = body.role;
    if (typeof body.payRate === "number") updates.pay_rate = body.payRate;
    if (typeof body.payPeriod === "string") updates.pay_period = body.payPeriod;
    if (typeof body.weeklyLimit === "object" && body.weeklyLimit !== null) updates.weekly_limit = body.weeklyLimit;
    if (typeof body.trackingStatus === "string") updates.tracking_status = body.trackingStatus;
    updates.updated_at = new Date();
    await db.collection("members").doc(id).update(updates);
    const next = await db.collection("members").doc(id).get();
    sendJson(res, origin, 200, { success: true, data: mapLegacyMember({ id: next.id, ...next.data() }) });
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
      const payload = {
        id,
        email: inviteKind === "email" ? email : "",
        invite_token: token,
        invite_kind: inviteKind,
        role_name: roleName,
        role_id: typeof row?.role_id === "string" ? row.role_id : typeof row?.roleId === "string" ? row.roleId : "",
        project_ids_csv: projects.join(","),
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
      const snapshot = await db.collection("members_field_data").where("type", "==", type).orderBy("position", "asc").limit(200).get();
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
      const payload = { type, label: typeof body.label === "string" ? body.label : "", position: Number.isInteger(body.position) ? body.position : 0, created_at: new Date(), ...body };
      const ref = db.collection("members_field_data").doc();
      await ref.set(payload);
      sendJson(res, origin, 201, { success: true, data: { id: ref.id, ...payload } });
      return true;
    }
  }
  return false;
}
