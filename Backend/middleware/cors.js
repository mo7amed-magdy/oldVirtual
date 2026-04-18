/**
 * @param {string | undefined} origin
 * @returns {Record<string, string>}
 */
export function corsHeaders(origin) {
  const allowOrigin =
    process.env.CORS_ORIGIN === "*"
      ? "*"
      : process.env.CORS_ORIGIN || origin || "*";

  return {
    "Access-Control-Allow-Origin": allowOrigin,
    "Access-Control-Allow-Methods": "GET, POST, PATCH, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    Vary: "Origin",
  };
}

/**
 * @param {import("node:http").ServerResponse} res
 * @param {string | undefined} origin
 */
export function applyCors(res, origin) {
  const h = corsHeaders(origin);
  for (const [k, v] of Object.entries(h)) {
    res.setHeader(k, v);
  }
}
