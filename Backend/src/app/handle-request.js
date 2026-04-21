import { getDb } from "../config/firebase.js";
import { applyCors, corsHeaders } from "../shared/http/cors.js";
import { routeSchemaCrud } from "../modules/schema/routes.js";
import { routeCompatibility } from "../modules/compat/routes.js";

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

  const db = getDb();
  if (!db && url.pathname.startsWith("/api/")) {
    applyCors(res, origin);
    res.writeHead(503, { "Content-Type": "application/json; charset=utf-8", ...corsHeaders(origin) });
    res.end(JSON.stringify({ success: false, error: "Firestore is not configured" }));
    return;
  }

  if (url.pathname.startsWith("/api/") && db) {
    if (await routeCompatibility(req, res, url, db, origin)) return;
    if (await routeSchemaCrud(req, res, url, db, origin)) return;
  }

  applyCors(res, origin);
  res.writeHead(404, { "Content-Type": "application/json; charset=utf-8", ...corsHeaders(origin) });
  res.end(JSON.stringify({ success: false, error: "Not found" }));
}
