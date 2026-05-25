import path from "node:path";
import { fileURLToPath } from "node:url";
import { getDb } from "../../src/config/firebase.js";

const backendRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

/**
 * @returns {import("firebase-admin/firestore").Firestore}
 */
export function connectFirestore() {
  const db = getDb();
  if (!db) {
    throw new Error(
      `Firestore is not configured. From ${backendRoot} ensure firebase-admin.local.json or FIREBASE_* env vars are set, then run:\n` +
        `  node --env-file-if-exists=.env test-data/seed-variant-data.mjs`,
    );
  }
  return db;
}

export { backendRoot };
