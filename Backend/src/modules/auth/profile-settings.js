import { FieldValue } from "firebase-admin/firestore";
import { USER_PROFILES_COLLECTION } from "./profile-collection-name.js";
import { upsertProfileFromUserRecord } from "./profile-sync.js";

/**
 * Merges editable profile settings into Firestore and optionally updates Auth `displayName` from first + last.
 *
 * @param {import("firebase-admin/auth").Auth} auth
 * @param {import("firebase-admin/firestore").Firestore} db
 * @param {string} uid
 * @param {Record<string, unknown>} body
 */
export async function patchProfileSettings(auth, db, uid, body) {
  const ref = db.collection(USER_PROFILES_COLLECTION).doc(uid);
  /** @type {Record<string, unknown>} */
  const patch = {};

  if ("firstName" in body) {
    patch.firstName = typeof body.firstName === "string" ? body.firstName.trim() || null : null;
  }
  if ("lastName" in body) {
    patch.lastName = typeof body.lastName === "string" ? body.lastName.trim() || null : null;
  }
  if ("payRateUsdPerHour" in body) {
    const v = body.payRateUsdPerHour;
    if (v === null || v === "") {
      patch.payRateUsdPerHour = null;
    } else if (typeof v === "number" && !Number.isNaN(v)) {
      patch.payRateUsdPerHour = v;
    } else if (typeof v === "string" && String(v).trim() !== "") {
      const n = parseFloat(String(v).trim());
      patch.payRateUsdPerHour = Number.isNaN(n) ? null : n;
    }
  }
  if ("twoFactorEnabled" in body && typeof body.twoFactorEnabled === "boolean") {
    patch.twoFactorEnabled = body.twoFactorEnabled;
  }

  if (Object.keys(patch).length === 0) {
    throw new Error("No profile fields to update. Send firstName, lastName, payRateUsdPerHour, and/or twoFactorEnabled.");
  }

  patch.uid = uid;
  patch.updatedAt = FieldValue.serverTimestamp();
  await ref.set(patch, { merge: true });

  if ("firstName" in body || "lastName" in body) {
    const f = typeof body.firstName === "string" ? body.firstName.trim() : "";
    const l = typeof body.lastName === "string" ? body.lastName.trim() : "";
    const snap = await ref.get();
    const cur = snap.exists ? snap.data() : {};
    const mergedFirst = "firstName" in body ? f : typeof cur.firstName === "string" ? cur.firstName : "";
    const mergedLast = "lastName" in body ? l : typeof cur.lastName === "string" ? cur.lastName : "";
    const combined = `${mergedFirst} ${mergedLast}`.trim();
    await auth.updateUser(uid, { displayName: combined.length > 0 ? combined : null });
  }

  const userRecord = await auth.getUser(uid);
  return upsertProfileFromUserRecord(db, userRecord);
}
