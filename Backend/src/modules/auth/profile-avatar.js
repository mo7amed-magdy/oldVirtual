import { randomUUID } from "node:crypto";
import { FieldValue } from "firebase-admin/firestore";
import { getStorageBucket } from "../../config/firebase.js";
import { USER_PROFILES_COLLECTION } from "./profile-collection-name.js";
import { upsertProfileFromUserRecord } from "./profile-sync.js";

const MAX_BYTES = 2.5 * 1024 * 1024;

/** @type {Map<string, string>} */
const ALLOWED_TYPES = new Map([
  ["image/jpeg", "jpg"],
  ["image/jpg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
  ["image/gif", "gif"],
]);

/**
 * @param {string} bucketName
 * @param {string} objectPath
 * @param {string} token
 */
function firebaseStorageDownloadURL(bucketName, objectPath, token) {
  const enc = encodeURIComponent(objectPath);
  return `https://firebasestorage.googleapis.com/v0/b/${bucketName}/o/${enc}?alt=media&token=${token}`;
}

/**
 * Normalizes client base64 (strips data URL prefix).
 * @param {string} raw
 * @returns {string}
 */
export function stripBase64DataUrl(raw) {
  const s = typeof raw === "string" ? raw.trim() : "";
  const m = /^data:image\/[a-z0-9.+-]+;base64,(.+)$/i.exec(s);
  return m ? m[1] : s;
}

/**
 * Uploads avatar bytes to Storage, updates Auth `photoURL`, merges `User_profiles/{uid}` (including `avatarStoragePath`).
 *
 * @param {import('firebase-admin/auth').Auth} auth
 * @param {import('firebase-admin/firestore').Firestore} db
 * @param {string} uid
 * @param {Buffer} buffer
 * @param {string} contentType
 */
export async function setProfileAvatarFromUpload(auth, db, uid, buffer, contentType) {
  const ext = ALLOWED_TYPES.get(String(contentType).toLowerCase());
  if (!ext) {
    throw new Error("Unsupported image type (use JPEG, PNG, WebP, or GIF).");
  }
  if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
    throw new Error("Empty image.");
  }
  if (buffer.length > MAX_BYTES) {
    throw new Error("Image too large (max 2.5MB).");
  }

  const bucket = getStorageBucket();
  if (!bucket) {
    throw new Error(
      "STORAGE_UNAVAILABLE: Firebase Storage is not available. Set FIREBASE_STORAGE_BUCKET in Backend/.env (see Firebase Console > Project settings), or enable Storage for this project.",
    );
  }

  const profileRef = db.collection(USER_PROFILES_COLLECTION).doc(uid);
  const prevSnap = await profileRef.get();
  const oldPath =
    prevSnap.exists && typeof prevSnap.data()?.avatarStoragePath === "string"
      ? prevSnap.data().avatarStoragePath
      : null;

  const objectPath = `profile-avatars/${uid}/avatar.${ext}`;
  const token = randomUUID();
  const file = bucket.file(objectPath);

  try {
    await file.save(buffer, {
      resumable: false,
      metadata: {
        contentType: String(contentType).toLowerCase(),
        metadata: { firebaseStorageDownloadTokens: token },
      },
    });
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err);
    console.warn("[auth/profile-avatar] file.save failed:", detail);
    throw new Error(
      `STORAGE_UNAVAILABLE: Could not upload the image (${detail}). Enable Storage in the Firebase console (Build > Storage), confirm billing/API access if required, and set FIREBASE_STORAGE_BUCKET to your bucket (often {projectId}.appspot.com).`,
    );
  }

  if (oldPath && oldPath !== objectPath) {
    try {
      await bucket.file(oldPath).delete({ ignoreNotFound: true });
    } catch {
      /* ignore cleanup failures */
    }
  }

  const photoURL = firebaseStorageDownloadURL(bucket.name, objectPath, token);
  await auth.updateUser(uid, { photoURL });

  await profileRef.set(
    {
      uid,
      photoURL,
      avatarStoragePath: objectPath,
      updatedAt: FieldValue.serverTimestamp(),
    },
    { merge: true },
  );

  const userRecord = await auth.getUser(uid);
  return upsertProfileFromUserRecord(db, userRecord);
}

/**
 * Removes custom Storage avatar if present; clears Auth and profile `photoURL`.
 *
 * @param {import('firebase-admin/auth').Auth} auth
 * @param {import('firebase-admin/firestore').Firestore} db
 * @param {string} uid
 */
export async function clearProfileAvatar(auth, db, uid) {
  const bucket = getStorageBucket();
  const profileRef = db.collection(USER_PROFILES_COLLECTION).doc(uid);
  const prevSnap = await profileRef.get();
  const oldPath =
    prevSnap.exists && typeof prevSnap.data()?.avatarStoragePath === "string"
      ? prevSnap.data().avatarStoragePath
      : null;

  if (!oldPath) {
    throw new Error("No uploaded profile picture to remove.");
  }

  if (bucket) {
    try {
      await bucket.file(oldPath).delete({ ignoreNotFound: true });
    } catch {
      /* ignore */
    }
  }

  await auth.updateUser(uid, { photoURL: null });

  await profileRef.set(
    {
      uid,
      photoURL: null,
      avatarStoragePath: FieldValue.delete(),
      updatedAt: FieldValue.serverTimestamp(),
    },
    { merge: true },
  );

  const userRecord = await auth.getUser(uid);
  return upsertProfileFromUserRecord(db, userRecord);
}
