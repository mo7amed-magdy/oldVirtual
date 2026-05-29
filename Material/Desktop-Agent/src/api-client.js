import { API_URL } from "./config.js";
import { idTokenExpiryMs, refreshIdToken } from "./firebase-token.js";

function authHeaders(idToken) {
  return { Authorization: `Bearer ${idToken}` };
}

export class ApiClient {
  /** @type {string|null} */
  idToken = null;
  /** @type {string|null} */
  refreshToken = null;
  /** @type {((tokens: { idToken: string; refreshToken: string }) => void)|null} */
  onTokensRefreshed = null;
  /** @type {Promise<boolean>|null} */
  refreshInFlight = null;

  /** @param {string} token */
  setToken(token) {
    this.idToken = token;
  }

  /** @param {string} token */
  setRefreshToken(token) {
    this.refreshToken = token;
  }

  async refreshTokenIfNeeded() {
    if (!this.idToken) return false;
    if (!this.refreshToken) return true;

    const exp = idTokenExpiryMs(this.idToken);
    if (exp && exp > Date.now() + 120_000) return true;

    if (this.refreshInFlight) return this.refreshInFlight;

    this.refreshInFlight = (async () => {
      try {
        const next = await refreshIdToken(this.refreshToken);
        if (!next) return false;
        this.idToken = next.idToken;
        this.refreshToken = next.refreshToken;
        if (this.onTokensRefreshed) {
          this.onTokensRefreshed({
            idToken: next.idToken,
            refreshToken: next.refreshToken,
          });
        }
        return true;
      } finally {
        this.refreshInFlight = null;
      }
    })();

    return this.refreshInFlight;
  }

  async fetchSession() {
    if (!this.idToken) return null;
    await this.refreshTokenIfNeeded();
    const res = await fetch(`${API_URL}/api/activity/session`, {
      headers: authHeaders(this.idToken),
    });
    if (!res.ok) return null;
    const json = await res.json();
    return json.data ?? null;
  }

  /**
   * @param {string} sessionId
   * @param {object[]} events
   */
  async postEvents(sessionId, events) {
    if (!this.idToken || !events.length) return false;
    await this.refreshTokenIfNeeded();
    const res = await fetch(`${API_URL}/api/activity/events`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...authHeaders(this.idToken) },
      body: JSON.stringify({ sessionId, events, source: "agent" }),
    });
    return res.ok;
  }

  async postPresence(status) {
    if (!this.idToken) return false;
    await this.refreshTokenIfNeeded();
    const res = await fetch(`${API_URL}/api/auth/presence`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...authHeaders(this.idToken) },
      body: JSON.stringify({ trackingStatus: status }),
    });
    return res.ok;
  }

  async registerAgent() {
    if (!this.idToken) return false;
    await this.refreshTokenIfNeeded();
    const res = await fetch(`${API_URL}/api/activity/agent/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...authHeaders(this.idToken) },
      body: JSON.stringify({}),
    });
    return res.ok;
  }
}
