import { corsHeaders } from "./cors.js";

export function sendJson(res, origin, status, payload) {
  res.writeHead(status, {
    ...corsHeaders(origin),
    "Content-Type": "application/json; charset=utf-8",
  });
  res.end(JSON.stringify(payload));
}
