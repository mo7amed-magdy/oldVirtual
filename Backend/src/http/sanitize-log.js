/** Query / header names whose values must never appear in logs. */
const SENSITIVE_QUERY_KEYS = new Set([
  "idtoken",
  "id_token",
  "token",
  "access_token",
  "refresh_token",
  "authorization",
  "api_key",
  "apikey",
  "password",
  "secret",
]);

const JWT_LIKE = /^eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/;

/**
 * @param {string} value
 */
function redactValue(value) {
  if (!value) return value;
  if (JWT_LIKE.test(value)) return "[REDACTED_JWT]";
  if (value.length > 48) return "[REDACTED]";
  return value;
}

/**
 * @param {string} rawUrl
 * @returns {string}
 */
export function sanitizeUrlForLog(rawUrl) {
  if (!rawUrl || typeof rawUrl !== "string") return rawUrl;
  const q = rawUrl.indexOf("?");
  if (q < 0) return rawUrl;
  const path = rawUrl.slice(0, q);
  const query = rawUrl.slice(q + 1);
  if (!query) return path;
  try {
    const params = new URLSearchParams(query);
    let changed = false;
    for (const key of [...params.keys()]) {
      if (SENSITIVE_QUERY_KEYS.has(key.toLowerCase())) {
        params.set(key, "[REDACTED]");
        changed = true;
      } else {
        const v = params.get(key);
        if (v && JWT_LIKE.test(v)) {
          params.set(key, "[REDACTED_JWT]");
          changed = true;
        }
      }
    }
    if (!changed) return rawUrl;
    return `${path}?${params.toString()}`;
  } catch {
    return path;
  }
}

/**
 * @param {string} pathOrUrl
 * @returns {string}
 */
export function sanitizePathForLog(pathOrUrl) {
  if (!pathOrUrl) return pathOrUrl;
  const withoutHash = pathOrUrl.split("#")[0];
  return sanitizeUrlForLog(withoutHash);
}
