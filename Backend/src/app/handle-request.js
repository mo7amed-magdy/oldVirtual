import { getDb } from "../config/firebase.js";
import { applyCors, corsHeaders } from "../http/cors.js";
import { routeAuth } from "../modules/auth/routes.js";
import { routeMemberInvites } from "../modules/members/routes/member-invites.routes.js";
import { routeMemberRelationships } from "../modules/member-relationships/routes.js";
import { routeMemberOnboarding } from "../modules/member-onboarding/routes.js";
import { routeSchemaCrud } from "../modules/schema/routes.js";
import { routeCompatibility } from "../modules/compat/routes.js";
import { routeActivity } from "../modules/activity/routes.js";
import { routeProjects } from "../modules/projects/routes.js";
import { routeClients } from "../modules/clients/routes.js";
import { routeMonitor } from "../modules/monitor/routes.js";
import { routeTasks } from "../modules/tasks/routes.js";
import { routeNotifications } from "../modules/notifications/routes.js";

export async function handleRequest(req, res) {
  const origin = req.headers.origin;

  if (req.method === "OPTIONS") {
    res.writeHead(204, corsHeaders(origin));
    res.end();
    return;
  }

  let url;
  try {
    url = new URL(req.url ?? "/", "http://localhost");
  } catch {
    res.writeHead(400, { "Content-Type": "text/plain" });
    res.end("Bad request");
    return;
  }

  if (req.method === "GET" && url.pathname === "/health") {
    applyCors(res, origin);
    res.writeHead(200, { "Content-Type": "application/json; charset=utf-8", ...corsHeaders(origin) });
    res.end(JSON.stringify({ ok: true }));
    return;
  }

  // ── Monitoring dashboard (no CORS / auth middleware) ──────────────────────
  if (url.pathname.startsWith("/monitor")) {
    if (await routeMonitor(req, res, url)) return;
  }

  if (url.pathname.startsWith("/api/auth/")) {
    if (await routeAuth(req, res, url, origin)) return;
    applyCors(res, origin);
    res.writeHead(404, { "Content-Type": "application/json; charset=utf-8", ...corsHeaders(origin) });
    res.end(JSON.stringify({ success: false, error: "Not found" }));
    return;
  }

  const db = getDb();
  if (!db && url.pathname.startsWith("/api/")) {
    applyCors(res, origin);
    res.writeHead(503, { "Content-Type": "application/json; charset=utf-8", ...corsHeaders(origin) });
    res.end(JSON.stringify({ success: false, error: "Firestore is not configured" }));
    return;
  }

  if (url.pathname.startsWith("/api/") && db) {
    if (await routeMemberInvites(req, res, url, origin)) return;
    if (await routeMemberRelationships(req, res, url, origin)) return;
    if (await routeMemberOnboarding(req, res, url, origin)) return;
    if (await routeActivity(req, res, url, origin)) return;
    if (await routeProjects(req, res, url, db, origin)) return;
    if (await routeClients(req, res, url, db, origin)) return;
    if (await routeTasks(req, res, url, db, origin)) return;
    if (await routeNotifications(req, res, url, origin)) return;
    if (await routeCompatibility(req, res, url, db, origin)) return;
    if (await routeSchemaCrud(req, res, url, db, origin)) return;
  }

  applyCors(res, origin);
  res.writeHead(404, { "Content-Type": "application/json; charset=utf-8", ...corsHeaders(origin) });
  res.end(JSON.stringify({ success: false, error: "Not found" }));
}
