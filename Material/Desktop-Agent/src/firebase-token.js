import { API_URL } from "./config.js";

/** @type {string|null} */
let cachedApiKey = null;

async function getFirebaseApiKey() {
  if (cachedApiKey) return cachedApiKey;
  const res = await fetch(`${API_URL}/api/auth/firebase-config`);
  if (!res.ok) return null;
  const json = await res.json();
  const key = json?.config?.apiKey;
  if (typeof key === "string" && key.length > 10) {
    cachedApiKey = key;
    return key;
  }
  return null;
}

/**
 * @param {string} refreshToken
 * @returns {Promise<{ idToken: string; refreshToken: string }|null>}
 */
export async function refreshIdToken(refreshToken) {
  const apiKey = await getFirebaseApiKey();
  if (!apiKey || !refreshToken) return null;

  const res = await fetch(
    `https://securetoken.googleapis.com/v1/token?key=${encodeURIComponent(apiKey)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "refresh_token",
        refresh_token: refreshToken,
      }),
    },
  );
  if (!res.ok) return null;
  const json = await res.json();
  const idToken = typeof json.id_token === "string" ? json.id_token : "";
  const nextRefresh =
    typeof json.refresh_token === "string" ? json.refresh_token : refreshToken;
  if (!idToken) return null;
  return { idToken, refreshToken: nextRefresh };
}

/**
 * @param {string} idToken
 * @returns {number|null} expiry ms or null
 */
export function idTokenExpiryMs(idToken) {
  try {
    const parts = idToken.split(".");
    if (parts.length < 2) return null;
    const payload = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8"));
    return typeof payload.exp === "number" ? payload.exp * 1000 : null;
  } catch {
    return null;
  }
}
