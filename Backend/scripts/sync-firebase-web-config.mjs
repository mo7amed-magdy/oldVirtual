/**
 * Fetches Firebase Web SDK config via Management API and writes Backend/.env fields.
 * Requires firebase-admin.local.json (service account).
 *
 * Run: node --env-file-if-exists=.env scripts/sync-firebase-web-config.mjs
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { JWT } from "google-auth-library";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const saPath = path.join(root, "firebase-admin.local.json");
const envPath = path.join(root, ".env");

function loadServiceAccount() {
  if (!existsSync(saPath)) {
    throw new Error(`Missing ${saPath}. Download from Firebase Console → Service accounts.`);
  }
  return JSON.parse(readFileSync(saPath, "utf8"));
}

async function getAccessToken(sa) {
  const client = new JWT({
    email: sa.client_email,
    key: sa.private_key,
    scopes: [
      "https://www.googleapis.com/auth/firebase.readonly",
      "https://www.googleapis.com/auth/firebase",
    ],
  });
  const { access_token: token } = await client.authorize();
  if (!token) throw new Error("Failed to obtain access token");
  return token;
}

async function listWebApps(projectId, token) {
  const url = `https://firebase.googleapis.com/v1beta1/projects/${projectId}/webApps`;
  const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error?.message || `listWebApps HTTP ${res.status}`);
  }
  return Array.isArray(data.apps) ? data.apps : [];
}

async function getSdkConfig(projectId, appId, token) {
  const url = `https://firebase.googleapis.com/v1beta1/projects/${projectId}/webApps/${appId}/config`;
  const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error?.message || `getSdkConfig HTTP ${res.status}`);
  }
  return data;
}

function upsertEnv(envText, key, value) {
  const line = `${key}=${value}`;
  const re = new RegExp(`^${key}=.*$`, "m");
  if (re.test(envText)) return envText.replace(re, line);
  return `${envText.trimEnd()}\n${line}\n`;
}

async function main() {
  const sa = loadServiceAccount();
  const projectId = sa.project_id;
  if (!projectId) throw new Error("Service account missing project_id");

  console.log(`[sync] Project: ${projectId}`);
  const token = await getAccessToken(sa);
  const apps = await listWebApps(projectId, token);
  if (!apps.length) {
    throw new Error(
      "No Web apps in this project. Firebase Console → Project settings → Your apps → Add Web app, then re-run this script.",
    );
  }

  const app = apps[0];
  const appId = app.appId || app.name?.split("/").pop();
  if (!appId) throw new Error("Could not resolve web app id");

  const sdk = await getSdkConfig(projectId, appId, token);
  const config = {
    FIREBASE_API_KEY: sdk.apiKey || "",
    FIREBASE_AUTH_DOMAIN: sdk.authDomain || `${projectId}.firebaseapp.com`,
    FIREBASE_PROJECT_ID: sdk.projectId || projectId,
    FIREBASE_STORAGE_BUCKET: sdk.storageBucket || `${projectId}.firebasestorage.app`,
    FIREBASE_MESSAGING_SENDER_ID: sdk.messagingSenderId || "",
    FIREBASE_APP_ID: sdk.appId || appId,
    FIREBASE_MEASUREMENT_ID: sdk.measurementId || "",
  };

  if (!config.FIREBASE_API_KEY || !config.FIREBASE_APP_ID) {
    throw new Error("SDK config missing apiKey or appId");
  }

  let envText = existsSync(envPath) ? readFileSync(envPath, "utf8") : "PORT=5712\n";
  for (const [key, value] of Object.entries(config)) {
    envText = upsertEnv(envText, key, value);
  }
  writeFileSync(envPath, envText, "utf8");

  const webLocal = path.join(root, "firebase-web.local.json");
  writeFileSync(
    webLocal,
    JSON.stringify(
      {
        apiKey: config.FIREBASE_API_KEY,
        authDomain: config.FIREBASE_AUTH_DOMAIN,
        projectId: config.FIREBASE_PROJECT_ID,
        storageBucket: config.FIREBASE_STORAGE_BUCKET,
        messagingSenderId: config.FIREBASE_MESSAGING_SENDER_ID,
        appId: config.FIREBASE_APP_ID,
        measurementId: config.FIREBASE_MEASUREMENT_ID || undefined,
      },
      null,
      2,
    ),
    "utf8",
  );

  console.log("[sync] Updated Backend/.env and firebase-web.local.json");
  console.log(`[sync] appId: ${config.FIREBASE_APP_ID}`);
}

main().catch((err) => {
  console.error("[sync] Failed:", err instanceof Error ? err.message : err);
  process.exit(1);
});
