import crypto from "node:crypto";
import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { applyCors, corsHeaders } from "../middleware/cors.js";
import { readJsonBody } from "../utils/json-body.js";
import { sendJson, sendNoContent } from "../utils/http.js";

const MAX_BATCH_DELETE = 100;
const TEMP_PASSWORD_BYTES = 14;

function generateTemporaryPassword() {
  return crypto.randomBytes(TEMP_PASSWORD_BYTES).toString("base64url");
}

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function isValidEmail(value) {
  if (typeof value !== "string" || value.length > 254) {
    return false;
  }
  const s = value.trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
}

function parseOptionalPayRate(payRateStr) {
  if (typeof payRateStr !== "string" || payRateStr.trim() === "") {
    return null;
  }
  const n = Number(payRateStr);
  return Number.isFinite(n) ? n : null;
}

const TRACKING_STATUSES = new Set(["tracking", "idle", "offline"]);
const MEMBER_STATUSES = new Set(["active", "inactive", "paused"]);
const MEMBER_ROLES = new Set(["Admin", "Manager", "Employee", "Viewer", "User"]);

function coerceTrackingStatus(value) {
  return TRACKING_STATUSES.has(value) ? value : "offline";
}

function coerceMemberStatus(value) {
  return MEMBER_STATUSES.has(value) ? value : "active";
}

function formatFirestoreDate(value) {
  if (value instanceof Timestamp) {
    return value.toDate().toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }
  return new Date().toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function buildInitials(name) {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
  return initials || "NA";
}

function isUuidLike(value) {
  return typeof value === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

function mapMemberDoc(id, data) {
  const name = typeof data.name === "string" ? data.name.trim() : "";
  const displayName = name || "Unnamed member";
  const payRate = typeof data.payRate === "number" ? data.payRate : null;
  const weeklyLimit =
    typeof data.weeklyLimit === "string" && data.weeklyLimit.trim()
      ? data.weeklyLimit.trim()
      : "No limit";
  const memberUid =
    typeof data.memberUid === "string" && isUuidLike(data.memberUid) ? data.memberUid : "";

  return {
    id,
    memberUid: memberUid || undefined,
    name: displayName,
    email: typeof data.email === "string" ? data.email.trim() : "",
    lastIp: typeof data.lastIp === "string" ? data.lastIp.trim() : "",
    avatar: buildInitials(displayName),
    avatarColor: "#3b82f6",
    status: coerceMemberStatus(data.status ?? "active"),
    role: data.role ?? "User",
    projects: Array.isArray(data.projects) ? data.projects.length : 0,
    payment: payRate !== null ? `$${payRate}/hr` : "No rate set",
    limits: weeklyLimit,
    trackingStatus: coerceTrackingStatus(data.trackingStatus ?? "offline"),
    dateAdded: formatFirestoreDate(data.createdAt),
    teams: Array.isArray(data.teams) ? data.teams : [],
    weeklyLimit,
  };
}

function mapInviteDoc(docSnap) {
  const data = docSnap.data();
  const projects = Array.isArray(data.projects) ? data.projects : [];
  const payRate = typeof data.payRate === "number" ? data.payRate : null;
  const weeklyLimitLabel =
    typeof data.weeklyLimit === "string" && data.weeklyLimit.trim()
      ? data.weeklyLimit.trim()
      : "No weekly limit";
  return {
    id: docSnap.id,
    email: typeof data.email === "string" ? data.email : "",
    role: data.role ?? "User",
    teams: "None",
    projects: projects.length,
    payment: payRate !== null ? `$${payRate}/hr` : "No rate set",
    weeklyLimit: weeklyLimitLabel,
    status: data.status ?? "Pending",
  };
}

export async function routeMembers(req, res, url, firestore, origin) {
  const path = url.pathname;

  if (req.method === "GET" && path === "/api/members/events") {
    res.writeHead(200, {
      ...corsHeaders(origin),
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    });

    const col = firestore.collection("members");
    const unsubscribe = col.onSnapshot(
      (snapshot) => {
        const members = snapshot.docs.map((d) => mapMemberDoc(d.id, d.data()));
        res.write(`data: ${JSON.stringify({ members })}\n\n`);
      },
      (err) => {
        res.write(`event: error\ndata: ${JSON.stringify({ message: err.message })}\n\n`);
      },
    );

    req.on("close", () => {
      unsubscribe();
    });

    return true;
  }

  if (req.method === "GET" && path === "/api/members") {
    const snapshot = await firestore.collection("members").get();
    const members = snapshot.docs.map((d) => mapMemberDoc(d.id, d.data()));
    sendJson(res, origin, 200, { members });
    return true;
  }

  if (req.method === "POST" && path === "/api/members/batch-delete") {
    const body = await readJsonBody(req);
    const rawIds = Array.isArray(body.ids) ? body.ids : [];
    const ids = rawIds
      .filter((id) => typeof id === "string" && id.length > 0 && id !== "events")
      .slice(0, MAX_BATCH_DELETE);
    if (ids.length === 0) {
      sendJson(res, origin, 400, { error: "Expected body.ids as a non-empty array of member document ids." });
      return true;
    }
    const batch = firestore.batch();
    for (const id of ids) {
      batch.delete(firestore.collection("members").doc(id));
    }
    await batch.commit();
    sendJson(res, origin, 200, { deleted: ids.length });
    return true;
  }

  if (req.method === "POST" && path === "/api/members") {
    const body = await readJsonBody(req);

    if (body.mode === "invites" && Array.isArray(body.rows)) {
      const invites = [];
      for (const row of body.rows) {
        if (!row || typeof row !== "object") continue;
        const email = typeof row.email === "string" ? row.email.trim() : "";
        if (!isValidEmail(email)) continue;
        const payRateStr = typeof row.payRate === "string" ? row.payRate : "";
        let payRate = null;
        if (payRateStr !== "") {
          const parsed = parseOptionalPayRate(payRateStr);
          if (parsed === null) continue;
          payRate = parsed;
        }
        const docRef = await firestore.collection("memberInvites").add({
          email,
          payRate,
          role: body.role ?? "User",
          projects: Array.isArray(body.projects) ? body.projects : [],
          status: "Pending",
          teams: [],
          createdAt: FieldValue.serverTimestamp(),
          source: "members-modal",
        });
        const snap = await docRef.get();
        invites.push(mapInviteDoc(snap));
      }
      if (invites.length === 0) {
        sendJson(res, origin, 400, {
          error: "No valid invite rows. Each row needs a valid email address.",
        });
        return true;
      }
      sendJson(res, origin, 201, { invites });
      return true;
    }

    if (body.mode === "accounts" && Array.isArray(body.rows)) {
      const ids = [];
      const memberUids = [];
      const rows = body.rows.slice(0, 1);
      for (const row of rows) {
        if (!row || typeof row !== "object") continue;
        const name = typeof row.name === "string" ? row.name.trim() : "";
        const email = typeof row.email === "string" ? row.email.trim() : "";
        const password = generateTemporaryPassword();
        if (!isNonEmptyString(name) || !isValidEmail(email)) continue;
        const payRateStr = typeof row.payRate === "string" ? row.payRate : "";
        let payRate = null;
        if (payRateStr !== "") {
          const parsed = parseOptionalPayRate(payRateStr);
          if (parsed === null) continue;
          payRate = parsed;
        }
        const memberUid = crypto.randomUUID();
        const docRef = await firestore.collection("members").add({
          memberUid,
          name,
          email,
          temporaryPassword: password,
          payRate,
          role: body.role ?? "User",
          projects: Array.isArray(body.projects) ? body.projects : [],
          status: "active",
          trackingStatus: "offline",
          teams: [],
          weeklyLimit: "No limit",
          createdAt: FieldValue.serverTimestamp(),
          source: "members-modal",
        });
        ids.push(docRef.id);
        memberUids.push(memberUid);
      }
      if (ids.length === 0) {
        sendJson(res, origin, 400, {
          error: "Provide a full name and a valid email to create one member account.",
        });
        return true;
      }
      sendJson(res, origin, 201, { ids, memberUids });
      return true;
    }

    sendJson(res, origin, 400, {
      error: "Invalid body: expected mode invites|accounts with rows",
    });
    return true;
  }

  const memberIdMatch = /^\/api\/members\/([^/]+)$/.exec(path);
  if (memberIdMatch) {
    const id = memberIdMatch[1];
    if (id === "events") {
      return false;
    }
    const ref = firestore.collection("members").doc(id);

    if (req.method === "PATCH") {
      const snap = await ref.get();
      if (!snap.exists) {
        sendJson(res, origin, 404, { error: "Member not found" });
        return true;
      }
      const body = await readJsonBody(req);
      const prev = snap.data();
      const updates = {};
      if (typeof prev.memberUid !== "string" || !isUuidLike(prev.memberUid)) {
        updates.memberUid = crypto.randomUUID();
      }
      if (typeof body.name === "string" && body.name.trim()) {
        updates.name = body.name.trim();
      }
      if (typeof body.email === "string" && isValidEmail(body.email)) {
        updates.email = body.email.trim();
      }
      if (typeof body.payRate === "number" && Number.isFinite(body.payRate)) {
        updates.payRate = body.payRate;
      }
      if (typeof body.weeklyLimit === "string") {
        updates.weeklyLimit = body.weeklyLimit.trim() || "No limit";
      }
      if (typeof body.role === "string" && MEMBER_ROLES.has(body.role)) {
        updates.role = body.role;
      }
      if (typeof body.status === "string" && MEMBER_STATUSES.has(body.status)) {
        updates.status = body.status;
      }
      if (
        typeof body.trackingStatus === "string" &&
        TRACKING_STATUSES.has(body.trackingStatus)
      ) {
        updates.trackingStatus = body.trackingStatus;
      }
      if (typeof body.lastIp === "string") {
        const lip = body.lastIp.trim().slice(0, 64);
        if (lip) {
          updates.lastIp = lip;
        }
      }
      if (Object.keys(updates).length === 0) {
        sendJson(res, origin, 400, { error: "No valid fields to update" });
        return true;
      }
      await ref.update(updates);
      const next = await ref.get();
      sendJson(res, origin, 200, { member: mapMemberDoc(next.id, next.data()) });
      return true;
    }

    if (req.method === "DELETE") {
      const snap = await ref.get();
      if (!snap.exists) {
        sendJson(res, origin, 404, { error: "Member not found" });
        return true;
      }
      await ref.delete();
      sendNoContent(res, origin);
      return true;
    }
  }

  return false;
}

export async function routeMemberInvites(req, res, url, firestore, origin) {
  const path = url.pathname;
  const inviteIdMatch = /^\/api\/member-invites\/([^/]+)$/.exec(path);

  if (inviteIdMatch) {
    const id = inviteIdMatch[1];
    const ref = firestore.collection("memberInvites").doc(id);

    if (req.method === "PATCH") {
      const snap = await ref.get();
      if (!snap.exists) {
        sendJson(res, origin, 404, { error: "Invite not found" });
        return true;
      }
      const body = await readJsonBody(req);
      const updates = {};
      if (typeof body.email === "string" && isValidEmail(body.email)) {
        updates.email = body.email.trim();
      }
      if (typeof body.payRate === "number" && Number.isFinite(body.payRate)) {
        updates.payRate = body.payRate;
      }
      if (typeof body.weeklyLimit === "string") {
        updates.weeklyLimit = body.weeklyLimit.trim() || "No weekly limit";
      }
      if (typeof body.role === "string" && MEMBER_ROLES.has(body.role)) {
        updates.role = body.role;
      }
      if (Object.keys(updates).length === 0) {
        sendJson(res, origin, 400, { error: "No valid fields to update" });
        return true;
      }
      await ref.update(updates);
      const next = await ref.get();
      sendJson(res, origin, 200, { invite: mapInviteDoc(next) });
      return true;
    }

    if (req.method === "DELETE") {
      const snap = await ref.get();
      if (!snap.exists) {
        sendJson(res, origin, 404, { error: "Invite not found" });
        return true;
      }
      await ref.delete();
      sendNoContent(res, origin);
      return true;
    }

    return false;
  }

  if (path !== "/api/member-invites" || req.method !== "GET") {
    return false;
  }

  const snapshot = await firestore
    .collection("memberInvites")
    .orderBy("createdAt", "desc")
    .get()
    .catch(async () => firestore.collection("memberInvites").get());

  const invites = snapshot.docs.map((d) => mapInviteDoc(d));
  sendJson(res, origin, 200, { invites });
  return true;
}
