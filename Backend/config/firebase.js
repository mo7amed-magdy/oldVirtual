import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import admin from "firebase-admin";

/** @type {FirebaseFirestore.Firestore | null} */
let db = null;
let initError = "";

/** Optional local file (gitignored): save the JSON from Firebase Console → Service accounts → Generate new private key. */
const LOCAL_SERVICE_ACCOUNT_FILENAME = "firebase-admin.local.json";

function getLocalServiceAccountPath() {
  return path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    "..",
    LOCAL_SERVICE_ACCOUNT_FILENAME,
  );
}

function normalizePrivateKey(value) {
  if (typeof value !== "string" || value.trim() === "") {
    return "";
  }
  return value.replace(/\\n/g, "\n");
}

/**
 * Same shape as the Firebase console web snippet (`firebaseConfig`), read only from `FIREBASE_*` in `Backend/.env`.
 * Do not use `NEXT_PUBLIC_FIREBASE_*` in the frontend for server work — those values ship in the browser bundle.
 * Used by Admin `initializeApp` for `projectId` / `storageBucket` and for `/health/firebase` diagnostics.
 * (`measurementId` is not used by the Admin SDK; optional for parity with the console export.)
 *
 * @returns {{
 *   apiKey: string
 *   authDomain: string
 *   projectId: string
 *   storageBucket: string
 *   messagingSenderId: string
 *   appId: string
 *   measurementId: string
 * }}
 */
export function readFirebaseWebConfigFromEnv() {
  const env = process.env;
  return {
    apiKey: env.FIREBASE_API_KEY || "",
    authDomain: env.FIREBASE_AUTH_DOMAIN || "",
    projectId: env.FIREBASE_PROJECT_ID || "",
    storageBucket: env.FIREBASE_STORAGE_BUCKET || "",
    messagingSenderId: env.FIREBASE_MESSAGING_SENDER_ID || "",
    appId: env.FIREBASE_APP_ID || "",
    measurementId: env.FIREBASE_MEASUREMENT_ID || "",
  };
}

function getProjectId() {
  return readFirebaseWebConfigFromEnv().projectId;
}

/** Admin SDK only uses a subset of the web config; never pass apiKey/appId to Admin (unsupported / unnecessary). */
function adminOptionsFromWebConfig(overrides) {
  const cfg = readFirebaseWebConfigFromEnv();
  const opts = { ...overrides };
  if (cfg.projectId) {
    opts.projectId = cfg.projectId;
  }
  if (cfg.storageBucket) {
    opts.storageBucket = cfg.storageBucket;
  }
  return opts;
}

function getServiceAccountFromEnv() {
  const projectId = getProjectId();
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL || "";
  const privateKey = normalizePrivateKey(process.env.FIREBASE_PRIVATE_KEY);
  const privateKeyId = process.env.FIREBASE_PRIVATE_KEY_ID || undefined;

  if (!projectId || !clientEmail || !privateKey) {
    return null;
  }

  return {
    projectId,
    clientEmail,
    privateKey,
    privateKeyId,
  };
}

export function getFirebaseStatus() {
  const web = readFirebaseWebConfigFromEnv();
  const hasInlineJson = Boolean(process.env.FIREBASE_SERVICE_ACCOUNT);
  const hasCredentialsPath = Boolean(process.env.GOOGLE_APPLICATION_CREDENTIALS);
  const hasServiceAccountParts = Boolean(getServiceAccountFromEnv());
  const hasLocalServiceAccountFile = existsSync(getLocalServiceAccountPath());
  const hasProjectId = Boolean(web.projectId);
  const hasWebFirebaseConfig = Boolean(
    web.apiKey &&
      web.authDomain &&
      web.projectId &&
      web.storageBucket &&
      web.messagingSenderId &&
      web.appId,
  );
  const hasWebMeasurementId = Boolean(web.measurementId);

  return {
    initialized: Boolean(db),
    hasInlineJson,
    hasCredentialsPath,
    hasServiceAccountParts,
    hasLocalServiceAccountFile,
    hasProjectId,
    /** Console-style web app config (env); Admin still needs a service account for Firestore. */
    hasWebFirebaseConfig,
    hasWebMeasurementId,
    initError,
  };
}

/**
 * @returns {FirebaseFirestore.Firestore | null}
 */
export function getDb() {
  if (db) {
    return db;
  }

  const json = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (json) {
    try {
      const creds = JSON.parse(json);
      admin.initializeApp(
        adminOptionsFromWebConfig({ credential: admin.credential.cert(creds) }),
      );
      db = admin.firestore();
      return db;
    } catch (err) {
      initError = `Invalid FIREBASE_SERVICE_ACCOUNT JSON: ${err.message}`;
      return null;
    }
  }

  const credsFromParts = getServiceAccountFromEnv();
  if (credsFromParts) {
    try {
      admin.initializeApp(
        adminOptionsFromWebConfig({ credential: admin.credential.cert(credsFromParts) }),
      );
      db = admin.firestore();
      return db;
    } catch (err) {
      initError = `Invalid FIREBASE_* service account fields: ${err.message}`;
      return null;
    }
  }

  if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    try {
      admin.initializeApp(
        adminOptionsFromWebConfig({
          credential: admin.credential.applicationDefault(),
        }),
      );
      db = admin.firestore();
      return db;
    } catch (err) {
      initError = `Failed using GOOGLE_APPLICATION_CREDENTIALS: ${err.message}`;
      return null;
    }
  }

  const localPath = getLocalServiceAccountPath();
  if (existsSync(localPath)) {
    try {
      const creds = JSON.parse(readFileSync(localPath, "utf8"));
      if (!creds || typeof creds !== "object" || creds.type !== "service_account") {
        initError = `Invalid ${LOCAL_SERVICE_ACCOUNT_FILENAME}: expected a Firebase service account JSON (type: service_account).`;
        return null;
      }
      admin.initializeApp(
        adminOptionsFromWebConfig({ credential: admin.credential.cert(creds) }),
      );
      db = admin.firestore();
      return db;
    } catch (err) {
      initError = `Failed reading ${localPath}: ${err.message}`;
      return null;
    }
  }

  initError =
    `Missing Firebase Admin credentials. Add ONE of: (1) FIREBASE_SERVICE_ACCOUNT JSON in Backend/.env, (2) FIREBASE_CLIENT_EMAIL + FIREBASE_PRIVATE_KEY, (3) GOOGLE_APPLICATION_CREDENTIALS path to the JSON file, (4) save the downloaded key as Backend/${LOCAL_SERVICE_ACCOUNT_FILENAME} (gitignored). See Firebase Console → Project settings → Service accounts → Generate new private key.`;
  return null;
}
