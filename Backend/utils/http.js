import { applyCors, corsHeaders } from "../middleware/cors.js";

/**
 * @param {import("node:http").ServerResponse} res
 * @param {string | undefined} origin
 * @param {number} status
 * @param {unknown} body
 */
export function sendJson(res, origin, status, body) {
  applyCors(res, origin);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    ...corsHeaders(origin),
  });
  res.end(JSON.stringify(body));
}

/**
 * @param {import("node:http").ServerResponse} res
 * @param {string | undefined} origin
 */
export function sendNoContent(res, origin) {
  applyCors(res, origin);
  res.writeHead(204, corsHeaders(origin));
  res.end();
}
