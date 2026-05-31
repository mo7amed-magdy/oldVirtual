import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import admin from "firebase-admin";

let db = null;
let initError = "";
const LOCAL_SERVICE_ACCOUNT_FILENAME = "firebase-admin.local.json";
const LOCAL_WEB_CONFIG_FILENAME = "firebase-web.local.json";
const getLocalServiceAccountPath = () => path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", LOCAL_SERVICE_ACCOUNT_FILENAME);
const getLocalWebConfigPath = () => path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", LOCAL_WEB_CONFIG_FILENAME);
const normalizePrivateKey = (value) => (typeof value === "string" && value.trim() ? value.replace(/\\n/g, "\n") : "");

function readFirebaseWebConfigFromLocalFile() {
  const localPath = getLocalWebConfigPath();
  if (!existsSync(localPath)) return null;
  try {
    const raw = JSON.parse(readFileSync(localPath, "utf8"));
    if (!raw || typeof raw !== "object") return null;
    return {
      apiKey: typeof raw.apiKey === "string" ? raw.apiKey : "",
      authDomain: typeof raw.authDomain === "string" ? raw.authDomain : "",
      projectId: typeof raw.projectId === "string" ? raw.projectId : "",
      storageBucket: typeof raw.storageBucket === "string" ? raw.storageBucket : "",
      messagingSenderId: typeof raw.messagingSenderId === "string" ? raw.messagingSenderId : "",
      appId: typeof raw.appId === "string" ? raw.appId : "",
      measurementId: typeof raw.measurementId === "string" ? raw.measurementId : "",
    };
  } catch {
    return null;
  }
}

export function readFirebaseWebConfigFromEnv() {
  const env = process.env;
  const fromFile = readFirebaseWebConfigFromLocalFile();
  const pick = (envKey, fileKey) => {
    const fromEnv = env[envKey];
    if (typeof fromEnv === "string" && fromEnv.trim()) return fromEnv.trim();
    const fromLocal = fromFile?.[fileKey];
    return typeof fromLocal === "string" ? fromLocal : "";
  };
  return {
    apiKey: pick("FIREBASE_API_KEY", "apiKey"),
    authDomain: pick("FIREBASE_AUTH_DOMAIN", "authDomain"),
    projectId: pick("FIREBASE_PROJECT_ID", "projectId"),
    storageBucket: pick("FIREBASE_STORAGE_BUCKET", "storageBucket"),
    messagingSenderId: pick("FIREBASE_MESSAGING_SENDER_ID", "messagingSenderId"),
    appId: pick("FIREBASE_APP_ID", "appId"),
    measurementId: pick("FIREBASE_MEASUREMENT_ID", "measurementId"),
  };
}
const adminOptionsFromWebConfig = (overrides, credentialProjectId) => {
  const cfg = readFirebaseWebConfigFromEnv();
  const opts = { ...overrides };
  const webProjectId = cfg.projectId || "";
  const adminProjectId = credentialProjectId || webProjectId;
  if (credentialProjectId && webProjectId && credentialProjectId !== webProjectId) {
    console.warn(
      `[firebase] Web config project (${webProjectId}) differs from service account (${credentialProjectId}); using service account project for Admin SDK.`,
    );
  }
  if (adminProjectId) opts.projectId = adminProjectId;
  if (cfg.storageBucket) opts.storageBucket = cfg.storageBucket;
  return opts;
};
function getServiceAccountFromEnv() {
  const projectId = readFirebaseWebConfigFromEnv().projectId;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL || "";
  const privateKey = normalizePrivateKey(process.env.FIREBASE_PRIVATE_KEY);
  const privateKeyId = process.env.FIREBASE_PRIVATE_KEY_ID || undefined;
  if (!projectId || !clientEmail || !privateKey) return null;
  return { projectId, clientEmail, privateKey, privateKeyId };
}
export function getFirebaseStatus() {
  const web = readFirebaseWebConfigFromEnv();
  return {
    initialized: Boolean(db),
    hasInlineJson: Boolean(process.env.FIREBASE_SERVICE_ACCOUNT),
    hasCredentialsPath: Boolean(process.env.GOOGLE_APPLICATION_CREDENTIALS),
    hasServiceAccountParts: Boolean(getServiceAccountFromEnv()),
    hasLocalServiceAccountFile: existsSync(getLocalServiceAccountPath()),
    hasProjectId: Boolean(web.projectId),
    hasWebFirebaseConfig: Boolean(web.apiKey && web.authDomain && web.projectId && web.storageBucket && web.messagingSenderId && web.appId),
    hasWebMeasurementId: Boolean(web.measurementId),
    initError,
  };
}
export function getDb() {
  if (db) return db;
  const json = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (json) {
    try {
      const creds = JSON.parse(json);
      admin.initializeApp(adminOptionsFromWebConfig({ credential: admin.credential.cert(creds) }, creds.project_id));
      db = admin.firestore();
      return db;
    } catch (err) { initError = `Invalid FIREBASE_SERVICE_ACCOUNT JSON: ${err.message}`; return null; }
  }
  const credsFromParts = getServiceAccountFromEnv();
  if (credsFromParts) {
    try {
      admin.initializeApp(adminOptionsFromWebConfig({ credential: admin.credential.cert(credsFromParts) }, credsFromParts.projectId));
      db = admin.firestore();
      return db;
    } catch (err) { initError = `Invalid FIREBASE_* service account fields: ${err.message}`; return null; }
  }
  if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    try {
      admin.initializeApp(adminOptionsFromWebConfig({ credential: admin.credential.applicationDefault() }));
      db = admin.firestore();
      return db;
    } catch (err) { initError = `Failed using GOOGLE_APPLICATION_CREDENTIALS: ${err.message}`; return null; }
  }
  const localPath = getLocalServiceAccountPath();
  if (existsSync(localPath)) {
    try {
      const creds = JSON.parse(readFileSync(localPath, "utf8"));
      if (!creds || typeof creds !== "object" || creds.type !== "service_account") { initError = `Invalid ${LOCAL_SERVICE_ACCOUNT_FILENAME}: expected a Firebase service account JSON (type: service_account).`; return null; }
      admin.initializeApp(adminOptionsFromWebConfig({ credential: admin.credential.cert(creds) }, creds.project_id));
      db = admin.firestore();
      return db;
    } catch (err) { initError = `Failed reading ${localPath}: ${err.message}`; return null; }
  }
  initError = `Missing Firebase Admin credentials. Add ONE of: (1) FIREBASE_SERVICE_ACCOUNT JSON in Backend/.env, (2) FIREBASE_CLIENT_EMAIL + FIREBASE_PRIVATE_KEY, (3) GOOGLE_APPLICATION_CREDENTIALS path to the JSON file, (4) save the downloaded key as Backend/${LOCAL_SERVICE_ACCOUNT_FILENAME} (gitignored). See Firebase Console -> Project settings -> Service accounts -> Generate new private key.`;
  return null;
}

/** Firebase Auth Admin API; requires a successful {@link getDb} init (same app instance). */
export function getAuthAdmin() {
  if (!getDb()) return null;
  try {
    return admin.auth();
  } catch {
    return null;
  }
}

/**
 * Resolves the GCS bucket name for Firebase Storage.
 * Uses `FIREBASE_STORAGE_BUCKET` when set; otherwise the classic default `{projectId}.appspot.com`.
 */
export function resolveStorageBucketName() {
  const web = readFirebaseWebConfigFromEnv();
  const fromEnv = (web.storageBucket || "").trim();
  if (fromEnv) return fromEnv;
  if (web.projectId) return `${web.projectId}.appspot.com`;
  return "";
}

/** Default Storage bucket for the initialized app. */
export function getStorageBucket() {
  if (!getDb()) return null;
  const bucketName = resolveStorageBucketName();
  if (!bucketName) return null;
  try {
    return admin.storage().bucket(bucketName);
  } catch (err) {
    console.warn("[firebase] getStorageBucket failed:", err instanceof Error ? err.message : err);
    return null;
  }
}
