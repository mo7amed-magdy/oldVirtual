function listAllowedOrigins() {
  const raw = process.env.CORS_ORIGINS
  if (raw && String(raw).trim().length) {
    return String(raw)
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return ["http://localhost:3000", "http://127.0.0.1:3000", "http://localhost:3001", "http://127.0.0.1:3001"];
}

export function isOriginAllowed(origin) {
  if (!origin) return false;
  return listAllowedOrigins().includes(origin);
}

/**
 * CORS: when `origin` is in `CORS_ORIGINS`, echo it and allow credentials. Otherwise `*` (no credentials).
 * @param {string | undefined} origin Request Origin header
 */
export function corsHeaders(origin) {
  if (isOriginAllowed(origin)) {
    return {
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Credentials": "true",
      "Access-Control-Allow-Methods": "GET,POST,PUT,PATCH,DELETE,OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Requested-With",
    };
  }
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET,POST,PUT,PATCH,DELETE,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Requested-With",
  };
}

export function applyCors(res, origin) {
  const headers = corsHeaders(origin);
  for (const [key, value] of Object.entries(headers)) {
    res.setHeader(key, value);
  }
}
