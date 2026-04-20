import { getDb, getFirebaseStatus, readFirebaseWebConfigFromEnv } from "../config/firebase.js";
import { applyCors, corsHeaders } from "../middleware/cors.js";
import { routeMemberInvites, routeMembers } from "./members.js";
import { routeOrganizationFieldOptions } from "./organization-field-options.js";
import { routeProjects } from "./projects.js";
import { routeClients } from "./clients/index.js";
import { routeTasks } from "./tasks/index.js";

export async function handleRequest(req, res) {
  const origin = req.headers.origin;

  if (req.method === "OPTIONS") {
    applyCors(res, origin);
    res.writeHead(204);
    res.end();
    return;
  }

  let url;
  try {
    url = new URL(req.url ?? "/", "http://localhost");
  } catch {
    res.writeHead(400, { "Content-Type": "text/plain" });
    res.end("Bad Request");
    return;
  }

  if (req.method === "GET" && url.pathname === "/health") {
    applyCors(res, origin);
    res.writeHead(200, { "Content-Type": "application/json; charset=utf-8", ...corsHeaders(origin) });
    res.end(JSON.stringify({ ok: true }));
    return;
  }

  if (req.method === "GET" && url.pathname === "/health/firebase") {
    const web = readFirebaseWebConfigFromEnv();
    const st = getFirebaseStatus();
    applyCors(res, origin);
    res.writeHead(200, { "Content-Type": "application/json; charset=utf-8", ...corsHeaders(origin) });
    res.end(
      JSON.stringify({
        ok: true,
        admin: { initialized: st.initialized },
        webConfigFieldsPresent: {
          apiKey: Boolean(web.apiKey),
          authDomain: Boolean(web.authDomain),
          projectId: Boolean(web.projectId),
          storageBucket: Boolean(web.storageBucket),
          messagingSenderId: Boolean(web.messagingSenderId),
          appId: Boolean(web.appId),
          measurementId: Boolean(web.measurementId),
        },
        credentialHints: {
          hasInlineJson: st.hasInlineJson,
          hasCredentialsPath: st.hasCredentialsPath,
          hasServiceAccountParts: st.hasServiceAccountParts,
          hasLocalServiceAccountFile: st.hasLocalServiceAccountFile,
        },
      }),
    );
    return;
  }

  const db = getDb();
  if (!db && url.pathname.startsWith("/api/")) {
    const firebaseStatus = getFirebaseStatus();
    applyCors(res, origin);
    res.writeHead(503, { "Content-Type": "application/json; charset=utf-8", ...corsHeaders(origin) });
    res.end(
      JSON.stringify({
        error: "Firebase Admin is not configured for backend access.",
        details: firebaseStatus.initError || "No valid Firebase Admin credentials found.",
        expected:
          "Set FIREBASE_SERVICE_ACCOUNT (JSON), or GOOGLE_APPLICATION_CREDENTIALS, or FIREBASE_PROJECT_ID + FIREBASE_CLIENT_EMAIL + FIREBASE_PRIVATE_KEY.",
        detected: {
          hasInlineJson: firebaseStatus.hasInlineJson,
          hasCredentialsPath: firebaseStatus.hasCredentialsPath,
          hasServiceAccountParts: firebaseStatus.hasServiceAccountParts,
          hasLocalServiceAccountFile: firebaseStatus.hasLocalServiceAccountFile,
          hasProjectId: firebaseStatus.hasProjectId,
          hasWebFirebaseConfig: firebaseStatus.hasWebFirebaseConfig,
          hasWebMeasurementId: firebaseStatus.hasWebMeasurementId,
        },
      }),
    );
    return;
  }

  if (url.pathname.startsWith("/api/") && db) {
    if (await routeOrganizationFieldOptions(req, res, url, db, origin)) return;
    if (await routeMembers(req, res, url, db, origin)) return;
    if (await routeMemberInvites(req, res, url, db, origin)) return;
    if (await routeProjects(req, res, url, db, origin)) return;
    if (await routeClients(req, res, url, db, origin)) return;
    if (await routeTasks(req, res, url, db, origin)) return;
  }

  applyCors(res, origin);
  res.writeHead(404, { "Content-Type": "application/json; charset=utf-8", ...corsHeaders(origin) });
  res.end(JSON.stringify({ error: "Not found" }));
}
