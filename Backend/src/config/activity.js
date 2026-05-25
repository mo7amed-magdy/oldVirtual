/**
 * Activity feed = presence / keyboard-mouse via /api/auth/presence (web app).
 * Screen capture + desktop app/url logs are task-timer features (not deployed).
 */

/** Legacy env — ignored; screenshots are task-only. */
export function isActivityScreenshotsEnabled() {
  return false;
}

/** Future: enable when task timer + proof-of-work capture ships. */
export function isTaskScreenshotCaptureEnabled() {
  return process.env.ACTIVITY_TASK_SCREENSHOTS_ENABLED === "true";
}

/** Future: Desktop-Agent posting to /api/activity/events during task sessions. */
export function isDesktopAgentEventIngestEnabled() {
  return process.env.ACTIVITY_DESKTOP_AGENT_INGEST_ENABLED === "true";
}
