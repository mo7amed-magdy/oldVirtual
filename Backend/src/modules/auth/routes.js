import { getAuthAdmin, getDb, readFirebaseWebConfigFromEnv } from "../../config/firebase.js";
import { readIdToken } from "../../http/auth-token.js";
import { readJsonBody } from "../../http/read-json-body.js";
import { sendJson } from "../../http/response.js";
import { upsertProfileFromUserRecord } from "./profile-sync.js";
import { patchProfileSettings } from "./profile-settings.js";
import { clearProfileAvatar, setProfileAvatarFromUpload, stripBase64DataUrl } from "./profile-avatar.js";
import { promotePendingMemberCore } from "../members/routes/member-invites.routes.js";
import { ensureMemberLinkedRecordsForUserRecord } from "../members/services/ensure-member-linked-records.js";
import { alignMemberRoleTables } from "../members/services/relation-sync.js";

/**
 * @param {import("node:http").IncomingMessage} req
 * @param {import("node:http").ServerResponse} res
 * @param {URL} url
 * @param {string|undefined} origin
 * @returns {Promise<boolean>} true if handled
 */
export async function routeAuth(req, res, url, origin) {
  const authPath = url.pathname.replace(/^\/api\/v1\/auth\//, "/api/auth/");

  if (authPath === "/api/auth/promote-pending-member" && req.method === "POST") {
    const auth = getAuthAdmin();
    const db = getDb();
    if (!auth || !db) {
      sendJson(res, origin, 503, { success: false, error: "Firebase Admin or Firestore is not configured." });
      return true;
    }
    let body;
    try {
      body = await readJsonBody(req);
    } catch (e) {
      sendJson(res, origin, 400, { success: false, error: e instanceof Error ? e.message : "Invalid body" });
      return true;
    }
    const idToken = readIdToken(req, url, body);
    if (!idToken) {
      sendJson(res, origin, 401, { success: false, error: "Authorization Bearer token is required" });
      return true;
    }
    try {
      const decoded = await auth.verifyIdToken(idToken);
      const result = await promotePendingMemberCore(db, auth, decoded.uid);
      const profile = result.profile ?? (await upsertProfileFromUserRecord(db, await auth.getUser(decoded.uid)));
      sendJson(res, origin, 200, { success: true, promoted: result.promoted, profile });
    } catch (e) {
      const code = typeof e === "object" && e !== null && "code" in e ? String(/** @type {{ code?: unknown }} */ (e).code) : "";
      if (code.startsWith("auth/")) {
        sendJson(res, origin, 401, { success: false, error: e instanceof Error ? e.message : "Invalid token" });
        return true;
      }
      console.error("[auth/promote-pending-member]", e);
      sendJson(res, origin, 500, { success: false, error: e instanceof Error ? e.message : "Promote failed" });
    }
    return true;
  }

  if (url.pathname === "/api/auth/firebase-config" && req.method === "GET") {
    const web = readFirebaseWebConfigFromEnv();
    if (!web.apiKey || !web.authDomain || !web.projectId || !web.appId) {
      sendJson(res, origin, 503, {
        success: false,
        error:
          "Firebase web app config is missing. In Firebase Console open project settings → Your apps → Add Web app, then run `npm run sync:firebase-web` in Backend/ or set FIREBASE_API_KEY and FIREBASE_APP_ID in Backend/.env.",
      });
      return true;
    }
    sendJson(res, origin, 200, { success: true, config: web });
    return true;
  }

  if (url.pathname === "/api/auth/verify" && req.method === "POST") {
    const auth = getAuthAdmin();
    if (!auth) {
      sendJson(res, origin, 503, { success: false, error: "Firebase Admin is not configured; cannot verify tokens." });
      return true;
    }
    let body;
    try {
      body = await readJsonBody(req);
    } catch (e) {
      sendJson(res, origin, 400, { success: false, error: e instanceof Error ? e.message : "Invalid body" });
      return true;
    }
    const idToken = readIdToken(req, url, body);
    if (!idToken) {
      sendJson(res, origin, 401, { success: false, error: "Authorization Bearer token is required" });
      return true;
    }
    try {
      const decoded = await auth.verifyIdToken(idToken);
      const db = getDb();
      let profile = null;
      let memberId = undefined;

      if (db) {
        try {
          const userRecord = await auth.getUser(decoded.uid);
          profile = await upsertProfileFromUserRecord(db, userRecord);
          const memberBootstrap = await ensureMemberLinkedRecordsForUserRecord(db, userRecord);
          memberId = memberBootstrap.memberId;
          if (!memberId && memberBootstrap.skipped !== "pending_auth") {
            console.warn("[auth/verify] member bootstrap incomplete:", memberBootstrap);
          } else if (memberId) {
            await alignMemberRoleTables(db, memberId, decoded.uid);
          }
        } catch (dbErr) {
          console.warn(`[auth/verify] Firestore operations bypassed: ${dbErr.message}`);
        }
      }

      if (!profile) {
        // Fallback profile if Firestore is ignored, disabled, or failed
        profile = {
          uid: decoded.uid,
          primaryEmail: decoded.email || null,
          emailVerified: Boolean(decoded.email_verified),
          displayName: decoded.name || null,
          photoURL: decoded.picture || null,
          phoneNumber: decoded.phone_number || null,
          disabled: false,
          providers: decoded.firebase?.sign_in_provider ? [decoded.firebase.sign_in_provider] : [],
          identities: [],
        };
      }

      sendJson(res, origin, 200, {
        success: true,
        user: { uid: decoded.uid, email: decoded.email || null, emailVerified: Boolean(decoded.email_verified) },
        profile,
        memberId,
      });
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Invalid or expired token";
      sendJson(res, origin, 401, { success: false, error: msg });
    }
    return true;
  }

  if (authPath === "/api/auth/presence" && req.method === "POST") {
    const auth = getAuthAdmin();
    const db = getDb();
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
    const idToken = readIdToken(req, url, body);
    if (!idToken) {
      sendJson(res, origin, 401, { success: false, error: "Authorization Bearer token is required" });
      return true;
    }
    const raw = typeof body.trackingStatus === "string" ? body.trackingStatus.trim().toLowerCase() : "idle";
    const allowed = new Set(["idle", "tracking", "active", "offline", "online"]);
    const trackingStatus = allowed.has(raw) ? raw : "idle";
    try {
      const decoded = await auth.verifyIdToken(idToken);
      let memberId = "offline-fallback-member";

      if (db) {
        try {
          const { dedupeMembersForFirebaseUid } = await import("../members/services/member-dedupe.js");
          const { upsertMemberPresence, migrateLegacyPresenceOffMember } = await import(
            "../members/services/member-presence.service.js"
          );
          const dedupe = await dedupeMembersForFirebaseUid(db, decoded.uid);
          memberId = dedupe.canonicalId;
          if (!memberId) {
            console.warn("[auth/presence] No member record for this user.");
          } else {
            await upsertMemberPresence(
              db,
              memberId,
              { tracking_status: trackingStatus, last_presence_at: new Date() },
              "presence",
            );
            await migrateLegacyPresenceOffMember(db, memberId);
            await db.collection("members").doc(memberId).update({
              updated_at: new Date(),
              updated_by: "presence",
            });
          }
        } catch (dbErr) {
          console.warn(`[auth/presence] Firestore operations bypassed: ${dbErr.message}`);
        }
      }
      sendJson(res, origin, 200, { success: true, data: { memberId, trackingStatus } });
    } catch (e) {
      const code = typeof e === "object" && e !== null && "code" in e ? String(/** @type {{ code?: unknown }} */ (e).code) : "";
      if (code.startsWith("auth/")) {
        sendJson(res, origin, 401, { success: false, error: e instanceof Error ? e.message : "Invalid token" });
        return true;
      }
      console.error("[auth/presence]", e);
      sendJson(res, origin, 500, { success: false, error: e instanceof Error ? e.message : "Presence update failed" });
    }
    return true;
  }

  if (url.pathname === "/api/auth/profile" && req.method === "POST") {
    const auth = getAuthAdmin();
    const db = getDb();
    if (!auth || !db) {
      sendJson(res, origin, 503, { success: false, error: "Firebase Admin or Firestore is not configured." });
      return true;
    }
    let body;
    try {
      body = await readJsonBody(req);
    } catch (e) {
      sendJson(res, origin, 400, { success: false, error: e instanceof Error ? e.message : "Invalid body" });
      return true;
    }
    const idToken = readIdToken(req, url, body);
    if (!idToken) {
      sendJson(res, origin, 401, { success: false, error: "Authorization Bearer token is required" });
      return true;
    }
    try {
      const decoded = await auth.verifyIdToken(idToken);
      const profile = await patchProfileSettings(auth, db, decoded.uid, body);
      sendJson(res, origin, 200, { success: true, profile });
    } catch (e) {
      const code = typeof e === "object" && e !== null && "code" in e ? String(/** @type {{ code?: unknown }} */ (e).code) : "";
      if (code.startsWith("auth/")) {
        sendJson(res, origin, 401, {
          success: false,
          error: e instanceof Error ? e.message : "Invalid or expired token",
        });
        return true;
      }
      const msg = e instanceof Error ? e.message : "Profile update failed";
      const lower = msg.toLowerCase();
      if (lower.includes("no profile fields")) {
        sendJson(res, origin, 400, { success: false, error: msg });
        return true;
      }
      console.error("[auth/profile]", e);
      sendJson(res, origin, 500, { success: false, error: msg });
    }
    return true;
  }

  if (url.pathname === "/api/auth/profile-avatar" && req.method === "POST") {
    const auth = getAuthAdmin();
    const db = getDb();
    if (!auth || !db) {
      sendJson(res, origin, 503, { success: false, error: "Firebase Admin or Firestore is not configured." });
      return true;
    }
    let body;
    try {
      body = await readJsonBody(req);
    } catch (e) {
      sendJson(res, origin, 400, { success: false, error: e instanceof Error ? e.message : "Invalid body" });
      return true;
    }
    const idToken = readIdToken(req, url, body);
    if (!idToken) {
      sendJson(res, origin, 401, { success: false, error: "Authorization Bearer token is required" });
      return true;
    }
    try {
      const decoded = await auth.verifyIdToken(idToken);
      const uid = decoded.uid;

      if (body.clear === true) {
        const profile = await clearProfileAvatar(auth, db, uid);
        sendJson(res, origin, 200, { success: true, profile });
        return true;
      }

      const imageBase64 = typeof body.imageBase64 === "string" ? body.imageBase64 : "";
      const contentType = typeof body.contentType === "string" ? body.contentType.trim().toLowerCase() : "";
      if (!imageBase64 || !contentType) {
        sendJson(res, origin, 400, {
          success: false,
          error: "body.imageBase64 and body.contentType are required (or set body.clear: true to remove the picture).",
        });
        return true;
      }

      const b64 = stripBase64DataUrl(imageBase64).replace(/\s/g, "");
      let buffer;
      try {
        buffer = Buffer.from(b64, "base64");
      } catch {
        sendJson(res, origin, 400, { success: false, error: "Invalid base64 image." });
        return true;
      }
      if (buffer.length === 0) {
        sendJson(res, origin, 400, { success: false, error: "Invalid or empty image data." });
        return true;
      }

      const profile = await setProfileAvatarFromUpload(auth, db, uid, buffer, contentType);
      sendJson(res, origin, 200, { success: true, profile });
    } catch (e) {
      const code = typeof e === "object" && e !== null && "code" in e ? String(/** @type {{ code?: unknown }} */ (e).code) : "";
      if (code.startsWith("auth/")) {
        sendJson(res, origin, 401, {
          success: false,
          error: e instanceof Error ? e.message : "Invalid or expired token",
        });
        return true;
      }
      const msg = e instanceof Error ? e.message : "Avatar update failed";
      const lower = msg.toLowerCase();
      let status = 500;
      if (
        lower.includes("unsupported") ||
        lower.includes("too large") ||
        lower.includes("empty") ||
        lower.includes("invalid") ||
        lower.includes("no uploaded profile picture")
      ) {
        status = 400;
      } else if (lower.includes("not configured") || msg.startsWith("STORAGE_UNAVAILABLE")) {
        status = 503;
      } else {
        console.error("[auth/profile-avatar]", e);
      }
      sendJson(res, origin, status, { success: false, error: msg });
    }
    return true;
  }

  if (url.pathname === "/api/auth/resolve-sign-in-methods" && req.method === "POST") {
    const auth = getAuthAdmin();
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
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    if (!email || !email.includes("@")) {
      sendJson(res, origin, 400, { success: false, error: "A valid email is required." });
      return true;
    }
    try {
      const userRecord = await auth.getUserByEmail(email);
      const providerData = Array.isArray(userRecord.providerData) ? userRecord.providerData : [];
      const methods = [...new Set(providerData.map((p) => p.providerId).filter(Boolean))];
      const identities = providerData.map((p) => ({
        provider: p.providerId,
        identifier: p.email || p.phoneNumber || p.uid || null,
        federatedUid: p.uid || null,
      }));
      sendJson(res, origin, 200, {
        success: true,
        found: true,
        uid: userRecord.uid,
        methods,
        identities,
      });
    } catch (e) {
      const code = e && typeof e === "object" && "code" in e ? String(/** @type {{ code?: string }} */ (e).code) : "";
      if (code === "auth/user-not-found") {
        sendJson(res, origin, 200, { success: true, found: false, methods: [], identities: [] });
        return true;
      }
      const msg = e instanceof Error ? e.message : "Lookup failed";
      sendJson(res, origin, 500, { success: false, error: msg });
    }
    return true;
  }

  if (url.pathname === "/api/auth/check-email" && req.method === "POST") {
    const db = getDb();
    if (!db) {
      sendJson(res, origin, 503, { success: false, error: "Database is not configured" });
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
    if (!email || !email.includes("@")) {
      sendJson(res, origin, 400, { success: false, error: "A valid email is required." });
      return true;
    }
    try {
      // Check if email exists in members collection
      const membersSnapshot = await db.collection("members")
        .where("email", "==", email)
        .limit(1)
        .get();

      const exists = !membersSnapshot.empty;
      sendJson(res, origin, 200, { success: true, exists });
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Check failed";
      sendJson(res, origin, 500, { success: false, error: msg });
    }
    return true;
  }

  if (url.pathname === "/api/auth/access-request" && req.method === "POST") {
    const db = getDb();
    if (!db) {
      sendJson(res, origin, 503, { success: false, error: "Database is not configured" });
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
    const email = typeof body.email === "string" ? body.email.trim() : "";
    const phone = typeof body.phone === "string" ? body.phone.trim() : "";
    if (!name || !email) {
      sendJson(res, origin, 400, { success: false, error: "name and email are required" });
      return true;
    }
    const doc = {
      name,
      email,
      phone,
      createdAt: new Date(),
      source: "virtual-tracker-app",
    };
    const ref = await db.collection("access_requests").add(doc);
    sendJson(res, origin, 201, { success: true, data: { id: ref.id } });
    return true;
  }

  return false;
}
