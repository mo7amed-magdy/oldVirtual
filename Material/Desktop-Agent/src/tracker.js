import { ApiClient } from "./api-client.js";

/**
 * Polls activity session for tray status only.
 * Screen capture and app/url ingest are task-timer features (not deployed).
 * Activity levels in the web app use /api/auth/presence (mouse/keyboard).
 */
export class ActivityTracker {
  /** @type {ApiClient} */
  api;
  /** @type {(() => void)|null} */
  onActivityPing = null;
  /** @type {string|null} */
  sessionId = null;
  /** @type {ReturnType<typeof setInterval>|null} */
  pollInterval = null;

  /** @param {ApiClient} api */
  constructor(api) {
    this.api = api;
  }

  start() {
    if (this.pollInterval) return;
    this.pollInterval = setInterval(() => void this.tick(), 5000);
    void this.tick();
  }

  stop() {
    if (this.pollInterval) clearInterval(this.pollInterval);
    this.pollInterval = null;
    this.sessionId = null;
  }

  async tick() {
    await this.api.refreshTokenIfNeeded();
    const session = await this.api.fetchSession();

    if (!session || session.status !== "active") {
      this.sessionId = null;
      return;
    }

    this.sessionId = session.id;
  }
}
