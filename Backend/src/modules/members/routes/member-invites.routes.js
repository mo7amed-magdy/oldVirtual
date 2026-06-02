import crypto from "node:crypto";
import { FieldValue } from "firebase-admin/firestore";
import { getAuthAdmin, getDb } from "../../../config/firebase.js";
import { readJsonBody } from "../../../http/read-json-body.js";
import { sendJson } from "../../../http/response.js";
import { normalizeDoc } from "../../schema/services/schema-crud.service.js";
import { USER_PROFILES_COLLECTION } from "../../auth/profile-collection-name.js";
import { upsertProfileFromUserRecord } from "../../auth/profile-sync.js";
import { assertEmailCanUseMemberInviteOrPreprovision, validateEmailsForAddMembersFlow } from "../services/eligibility.js";
import { recordMemberRelationship } from "../../member-relationships/service.js";
import { ensureMemberLinkedRecordsForUserRecord } from "../services/ensure-member-linked-records.js";
import {
  deletePendingAuthProjects,
  getInviteProjectIds,
  getPendingAuthProjectIds,
  resolveRoleIdByName,
  syncInviteProjects,
  syncMemberPrimaryRole,
  syncPendingAuthProjects,
  syncProjectMembersForMember,
} from "../services/relation-sync.js";

const PENDING_AUTH = "pending_auth_members";

function normalizePathname(pathname) {
  return pathname.replace(/^\/api\/v1\//, "/api/");
}

function randomInviteToken() {
  return crypto.randomBytes(24).toString("hex");
}

function randomTempPassword() {
  const chars = "abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let s = "";
  for (let i = 0; i < 14; i += 1) s += chars[crypto.randomInt(chars.length)];
  return `${s}!a1`;
}

/**
 * @param {import("firebase-admin/firestore").Firestore} db
 * @param {string} token
 */
async function findInviteByToken(db, token) {
  if (!token || typeof token !== "string" || token.length < 16) return null;
  const q = await db.collection("invites").where("invite_token", "==", token).limit(1).get();
  if (q.empty) return null;
  const doc = q.docs[0];
  return { ref: doc.ref, id: doc.id, data: doc.data() };
}

/**
 * @param {import("firebase-admin/firestore").Firestore} db
 * @param {import("firebase-admin/auth").Auth} auth
 * @param {string} uid
 */
async function promotePendingMemberCore(db, auth, uid) {
  const pendRef = db.collection(PENDING_AUTH).doc(uid);
  const pendSnap = await pendRef.get();
  if (!pendSnap.exists) {
    const profileRef = db.collection(USER_PROFILES_COLLECTION).doc(uid);
    await profileRef.set({ must_change_password: false, updatedAt: FieldValue.serverTimestamp() }, { merge: true });
    const userRecord = await auth.getUser(uid);
    return { promoted: false, profile: await upsertProfileFromUserRecord(db, userRecord) };
  }
  const p = pendSnap.data() || {};
  const email = typeof p.email === "string" ? p.email : "";
  const displayName = typeof p.display_name === "string" ? p.display_name : "";
  const [firstName, ...rest] = displayName.split(/\s+/).filter(Boolean);
  const lastName = rest.join(" ");
  const memberId = crypto.randomUUID();
  const memberPayload = {
    id: memberId,
    first_name: firstName || "Member",
    last_name: lastName,
    work_email: email,
    personal_email: "",
    employee_id: "",
    ip_address: "",
    status: "active",
    date_added: new Date(),
    created_by: "invite-preprovision",
    created_by_uid: typeof p.created_by_uid === "string" ? p.created_by_uid : "",
    updated_by: "",
    updated_at: new Date(),
    firebase_uid: uid,
  };
  const roleName = typeof p.role_name === "string" && p.role_name ? p.role_name : "Viewer";
  const resolvedRoleId = await resolveRoleIdByName(db, roleName);
  memberPayload.role_id = resolvedRoleId;
  const rSnap = await db.collection("roles").doc(resolvedRoleId).get();
  const canonicalRole =
    rSnap.exists && typeof rSnap.data()?.name === "string" && rSnap.data().name.trim()
      ? rSnap.data().name.trim()
      : roleName;
  memberPayload.role_name = canonicalRole;
  memberPayload.role = canonicalRole;
  if (typeof p.pay_rate === "number" && !Number.isNaN(p.pay_rate)) memberPayload.pay_rate = p.pay_rate;

  const projects = await getPendingAuthProjectIds(db, uid);

  await db.collection("members").doc(memberId).set(memberPayload);
  await syncMemberPrimaryRole(db, memberId, roleName, typeof p.created_by_uid === "string" ? p.created_by_uid : "");
  if (projects.length > 0) {
    await syncProjectMembersForMember(db, memberId, projects, typeof p.created_by_uid === "string" ? p.created_by_uid : "");
  }

  // Record relationship: who added this member
  const createdByUid = typeof p.created_by_uid === "string" ? p.created_by_uid : "";
  if (createdByUid) {
    try {
      // Find the member ID of the creator
      const creatorQuery = await db.collection("members").where("firebase_uid", "==", createdByUid).limit(1).get();
      if (!creatorQuery.empty) {
        const creatorMemberId = creatorQuery.docs[0].id;
        await recordMemberRelationship(db, {
          parentMemberId: creatorMemberId,
          childMemberId: memberId,
          relationshipType: "preprovision",
          createdBy: creatorMemberId,
          projects,
        });
      }
    } catch (relErr) {
      console.error("[promotePendingMemberCore] Failed to record relationship:", relErr);
      // Don't fail the promotion if relationship recording fails
    }
  }

  await pendRef.delete();
  await deletePendingAuthProjects(db, uid);
  const profileRef = db.collection(USER_PROFILES_COLLECTION).doc(uid);
  await profileRef.set({ must_change_password: false, updatedAt: FieldValue.serverTimestamp() }, { merge: true });
  const userRecord = await auth.getUser(uid);
  try {
    await ensureMemberLinkedRecordsForUserRecord(db, userRecord);
  } catch (e) {
    console.warn("[promotePendingMemberCore] ensure member-linked records failed:", e instanceof Error ? e.message : e);
  }
  const profile = await upsertProfileFromUserRecord(db, userRecord);
  return { promoted: true, memberId, profile };
}

export { promotePendingMemberCore };

/**
 * @param {import("node:http").IncomingMessage} req
 * @param {import("node:http").ServerResponse} res
 * @param {URL} url
 * @param {string|undefined} origin
 * @returns {Promise<boolean>}
 */
export async function routeMemberInvites(req, res, url, origin) {
  const db = getDb();
  if (!db) return false;
  const auth = getAuthAdmin();
  const pn = normalizePathname(url.pathname);

  const paInvite = /^\/api(?:\/v1)?\/invites\/(pa_[^/]+)$/.exec(pn);
  if (paInvite && (req.method === "PUT" || req.method === "PATCH")) {
    sendJson(res, origin, 400, {
      success: false,
      error: "Pre-provisioned accounts cannot be edited from this list. Remove the pending account to cancel it.",
    });
    return true;
  }
  if (paInvite && req.method === "DELETE") {
    if (!auth) {
      sendJson(res, origin, 503, { success: false, error: "Authentication service is not configured." });
      return true;
    }
    const rawId = paInvite[1];
    const uid = rawId.startsWith("pa_") ? rawId.slice(3) : rawId;
    if (!uid || uid.length < 10) {
      sendJson(res, origin, 400, { success: false, error: "Invalid id" });
      return true;
    }
    const pendRef = db.collection(PENDING_AUTH).doc(uid);
    const snap = await pendRef.get();
    if (!snap.exists) {
      sendJson(res, origin, 404, { success: false, error: "Pending account not found" });
      return true;
    }
    try {
      await pendRef.delete();
      await deletePendingAuthProjects(db, uid);
      try {
        await auth.deleteUser(uid);
      } catch (e) {
        const code = typeof e === "object" && e !== null && "code" in e ? String(/** @type {{ code?: string }} */ (e).code) : "";
        if (code !== "auth/user-not-found") {
          console.error("[invites/pa_ delete] auth", e);
        }
      }
      sendJson(res, origin, 200, { success: true, data: { id: rawId, deleted: true } });
    } catch (e) {
      sendJson(res, origin, 500, { success: false, error: e instanceof Error ? e.message : "Delete failed" });
    }
    return true;
  }

  if (pn === "/api/members/validate-add" && req.method === "POST") {
    if (!auth) {
      sendJson(res, origin, 503, { success: false, error: "Firebase Admin is not configured." });
      return true;
    }
    let body;
    try {
      body = await readJsonBody(req);
    } catch (e) {
      sendJson(res, origin, 400, { success: false, error: e instanceof Error ? e.message : "Invalid body" });
      return true;
    }
    const emails = Array.isArray(body.emails) ? body.emails : [];
    const forOpen = body.forOpenInviteLink === true;
    try {
      const { allOk, results } = await validateEmailsForAddMembersFlow(db, auth, emails, { forOpenInviteLink: forOpen });
      sendJson(res, origin, 200, { success: true, allOk, results });
    } catch (e) {
      console.error("[members/validate-add]", e);
      sendJson(res, origin, 500, { success: false, error: e instanceof Error ? e.message : "Validation failed" });
    }
    return true;
  }

  if (pn.startsWith("/api/public/invites/") && req.method === "GET") {
    const token = decodeURIComponent(pn.replace("/api/public/invites/", "").split("/")[0] || "");
    const inv = await findInviteByToken(db, token);
    if (!inv) {
      sendJson(res, origin, 404, { success: false, error: "Invite not found or expired." });
      return true;
    }
    const row = inv.data;
    const status = typeof row.status === "string" ? row.status : "";
    if (status !== "pending_signup") {
      sendJson(res, origin, 410, { success: false, error: "This invite is no longer valid." });
      return true;
    }
    const inviteKind = typeof row.invite_kind === "string" ? row.invite_kind : "email";
    const email = typeof row.email === "string" ? row.email.trim() : "";
    sendJson(res, origin, 200, {
      success: true,
      invite: {
        inviteKind,
        emailLocked: inviteKind === "email",
        email: inviteKind === "email" ? email : "",
        roleName: typeof row.role_name === "string" ? row.role_name : "Viewer",
      },
    });
    return true;
  }

  if (pn.startsWith("/api/public/invites/") && pn.endsWith("/register") && req.method === "POST") {
    const token = decodeURIComponent(pn.replace("/api/public/invites/", "").replace(/\/register$/, ""));
    const auth = getAuthAdmin();
    if (!auth) {
      sendJson(res, origin, 503, { success: false, error: "Authentication service is not configured." });
      return true;
    }
    let body;
    try {
      body = await readJsonBody(req);
    } catch (e) {
      sendJson(res, origin, 400, { success: false, error: e instanceof Error ? e.message : "Invalid body" });
      return true;
    }
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      sendJson(res, origin, 400, { success: false, error: "A valid email is required." });
      return true;
    }
    if (password.length < 6) {
      sendJson(res, origin, 400, { success: false, error: "Password must be at least 6 characters." });
      return true;
    }
    const inv = await findInviteByToken(db, token);
    if (!inv) {
      sendJson(res, origin, 404, { success: false, error: "Invite not found." });
      return true;
    }
    const row = inv.data;
    if ((typeof row.status === "string" ? row.status : "") !== "pending_signup") {
      sendJson(res, origin, 410, { success: false, error: "This invite is no longer valid." });
      return true;
    }
    const inviteKind = typeof row.invite_kind === "string" ? row.invite_kind : "email";
    const inviteEmail = (typeof row.email === "string" ? row.email : "").trim().toLowerCase();
    if (inviteKind === "email" && inviteEmail && inviteEmail !== email) {
      sendJson(res, origin, 400, { success: false, error: "Email must match the invited address." });
      return true;
    }
    const preCheck = await assertEmailCanUseMemberInviteOrPreprovision(db, auth, email, { ignoreInviteId: inv.id });
    if (!preCheck.ok) {
      sendJson(res, origin, 400, { success: false, error: preCheck.message, reason: preCheck.reason });
      return true;
    }
    try {
      const userRecord = await auth.createUser({
        email,
        password,
        emailVerified: false,
        displayName: email.split("@")[0] || "Member",
      });
      const uid = userRecord.uid;
      const memberId = crypto.randomUUID();
      const roleName = typeof row.role_name === "string" ? row.role_name : "Viewer";
      const payRate = typeof row.pay_rate === "number" && !Number.isNaN(row.pay_rate) ? row.pay_rate : 0;
      const inviteProjects = await getInviteProjectIds(db, inv.id);
      const roleResolvedId = await resolveRoleIdByName(db, roleName);
      const roleDocSnap = await db.collection("roles").doc(roleResolvedId).get();
      const canonicalInviteRole =
        roleDocSnap.exists && typeof roleDocSnap.data()?.name === "string" && roleDocSnap.data().name.trim()
          ? roleDocSnap.data().name.trim()
          : roleName;
      const memberPayload = {
        id: memberId,
        first_name: email.split("@")[0] || "Member",
        last_name: "",
        work_email: email,
        personal_email: "",
        employee_id: "",
        ip_address: "",
        status: "active",
        date_added: new Date(),
        created_by: "self-invite",
        created_by_uid: typeof row.created_by_uid === "string" ? row.created_by_uid : "",
        updated_by: "",
        updated_at: new Date(),
        role_id: roleResolvedId,
        role_name: canonicalInviteRole,
        role: canonicalInviteRole,
        pay_rate: payRate,
        firebase_uid: uid,
      };
      await db.collection("members").doc(memberId).set(memberPayload);
      await syncMemberPrimaryRole(db, memberId, roleName, typeof row.created_by_uid === "string" ? row.created_by_uid : "");
      if (inviteProjects.length > 0) {
        await syncProjectMembersForMember(
          db,
          memberId,
          inviteProjects,
          typeof row.created_by_uid === "string" ? row.created_by_uid : "",
        );
      }

      // Record relationship: who invited this member
      const inviterUid = typeof row.created_by_uid === "string" ? row.created_by_uid : "";
      if (inviterUid) {
        try {
          const inviterQuery = await db.collection("members").where("firebase_uid", "==", inviterUid).limit(1).get();
          if (!inviterQuery.empty) {
            const inviterMemberId = inviterQuery.docs[0].id;
            await recordMemberRelationship(db, {
              parentMemberId: inviterMemberId,
              childMemberId: memberId,
              relationshipType: "invite",
              createdBy: inviterMemberId,
              projects: inviteProjects,
            });
          }
        } catch (relErr) {
          console.error("[invite/register] Failed to record relationship:", relErr);
        }
      }

      await inv.ref.update({
        status: "completed",
        accepted_at: new Date(),
        firebase_uid: uid,
        updated_at: new Date(),
      });
      await upsertProfileFromUserRecord(db, await auth.getUser(uid));
      sendJson(res, origin, 201, {
        success: true,
        uid,
        message: "Account created. You can sign in now.",
      });
    } catch (e) {
      const code = typeof e === "object" && e !== null && "code" in e ? String(/** @type {{ code?: string }} */ (e).code) : "";
      if (code === "auth/email-already-exists") {
        sendJson(res, origin, 409, { success: false, error: "An account already exists for this email. Sign in instead." });
        return true;
      }
      const msg = e instanceof Error ? e.message : "Registration failed";
      console.error("[public/invites/register]", e);
      sendJson(res, origin, 500, { success: false, error: msg });
    }
    return true;
  }

  if (pn === "/api/invites/open-link" && req.method === "POST") {
    let body;
    try {
      body = await readJsonBody(req);
    } catch (e) {
      sendJson(res, origin, 400, { success: false, error: e instanceof Error ? e.message : "Invalid body" });
      return true;
    }
    const roleName = typeof body.role === "string" ? body.role.trim() : "Viewer";
    if (roleName.toLowerCase() === "owner") {
      sendJson(res, origin, 400, { success: false, error: "Cannot assign the Owner role through the application interface." });
      return true;
    }
    const projects = Array.isArray(body.projects) ? body.projects.filter((x) => typeof x === "string") : [];
    const payRate = typeof body.payRate === "number" && !Number.isNaN(body.payRate) ? body.payRate : 0;
    const token = randomInviteToken();
    const id = crypto.randomUUID();
    const role_id = await resolveRoleIdByName(db, roleName);
    const payload = {
      id,
      email: "",
      invite_token: token,
      invite_kind: "open_link",
      role_name: roleName,
      role_id,
      pay_rate: payRate,
      currency: "USD",
      status: "pending_signup",
      sent_at: new Date(),
      accepted_at: null,
      created_by: typeof body.createdBy === "string" ? body.createdBy : "open-link",
      created_by_uid: typeof body.createdByUid === "string" ? body.createdByUid : "",
      updated_by: "",
    };
    await db.collection("invites").doc(id).set(payload);
    if (projects.length > 0) {
      await syncInviteProjects(db, id, projects, typeof body.createdBy === "string" ? body.createdBy : "");
    }
    const base =
      typeof body.appOrigin === "string" && body.appOrigin.startsWith("http")
        ? body.appOrigin.replace(/\/$/, "")
        : "";
    const invitePath = `/invite/${token}`;
    const inviteUrl = base ? `${base}${invitePath}` : invitePath;
    sendJson(res, origin, 201, {
      success: true,
      data: normalizeDoc({ ...payload, id }),
      token,
      inviteUrl,
    });
    return true;
  }

  if (pn === "/api/members/preprovision" && req.method === "POST") {
    if (!auth) {
      sendJson(res, origin, 503, { success: false, error: "Firebase Admin is not configured." });
      return true;
    }
    let body;
    try {
      body = await readJsonBody(req);
    } catch (e) {
      sendJson(res, origin, 400, { success: false, error: e instanceof Error ? e.message : "Invalid body" });
      return true;
    }
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      sendJson(res, origin, 400, { success: false, error: "name and a valid email are required." });
      return true;
    }
    const roleName = typeof body.role === "string" ? body.role.trim() : "Viewer";
    if (roleName.toLowerCase() === "owner") {
      sendJson(res, origin, 400, { success: false, error: "Cannot assign the Owner role through the application interface." });
      return true;
    }
    const createdByUid = typeof body.createdByUid === "string" ? body.createdByUid : "";
    const projects = Array.isArray(body.projects) ? body.projects.filter((x) => typeof x === "string") : [];
    const payRate = typeof body.payRate === "number" && !Number.isNaN(body.payRate) ? body.payRate : 0;
    const tempPassword = randomTempPassword();
    const eligible = await assertEmailCanUseMemberInviteOrPreprovision(db, auth, email);
    if (!eligible.ok) {
      const status = eligible.reason === "auth_exists" || eligible.reason === "member_exists" ? 409 : 400;
      sendJson(res, origin, status, { success: false, error: eligible.message, reason: eligible.reason });
      return true;
    }
    try {
      const userRecord = await auth.createUser({
        email,
        password: tempPassword,
        displayName: name,
        emailVerified: false,
      });
      const uid = userRecord.uid;
      await db.collection(PENDING_AUTH).doc(uid).set({
        email,
        display_name: name,
        role_name: roleName,
        pay_rate: payRate,
        created_by_uid: createdByUid,
        created_at: new Date(),
      });
      if (projects.length > 0) {
        await syncPendingAuthProjects(db, uid, projects);
      }
      await db.collection(USER_PROFILES_COLLECTION).doc(uid).set(
        {
          uid,
          must_change_password: true,
          primaryEmail: email,
          updatedAt: FieldValue.serverTimestamp(),
        },
        { merge: true },
      );
      await upsertProfileFromUserRecord(db, userRecord);
      const sendWelcomeEmail = body.sendWelcomeEmail === true;
      const devHint =
        process.env.NODE_ENV !== "production"
          ? { tempPassword, note: "Remove in production: credentials echoed for local testing only." }
          : {};
      console.info(
        `[members/preprovision] Created pending user ${email}. Welcome email requested: ${sendWelcomeEmail}.`,
        sendWelcomeEmail ? "Configure outbound email (SMTP/Resend) to deliver credentials." : "",
      );
      sendJson(res, origin, 201, {
        success: true,
        firebaseUid: uid,
        emailSent: false,
        sendWelcomeEmailRequested: sendWelcomeEmail,
        ...devHint,
      });
    } catch (e) {
      const code = typeof e === "object" && e !== null && "code" in e ? String(/** @type {{ code?: string }} */ (e).code) : "";
      if (code === "auth/email-already-exists") {
        sendJson(res, origin, 409, { success: false, error: "This email is already registered." });
        return true;
      }
      console.error("[members/preprovision]", e);
      sendJson(res, origin, 500, { success: false, error: e instanceof Error ? e.message : "Pre-provision failed" });
    }
    return true;
  }

  return false;
}
