/**
 * Activity feed = presence / keyboard-mouse via /api/auth/presence (web app).
 * Web tab capture (URLs, app slices, viewport snapshots) posts to /api/activity/events with source=web.
 * Full desktop screen capture still requires the Desktop Agent.
 */

/** Screenshots in feed when web or task capture is enabled. */
export function isActivityScreenshotsEnabled() {
  return isWebActivityCaptureEnabled() || isTaskScreenshotCaptureEnabled();
}

/** In-browser activity capture while the task timer is active (default on). */
export function isWebActivityCaptureEnabled() {
  return process.env.ACTIVITY_WEB_CAPTURE_ENABLED !== "false";
}

/** Future: enable when task timer + proof-of-work capture ships. */
export function isTaskScreenshotCaptureEnabled() {
  return process.env.ACTIVITY_TASK_SCREENSHOTS_ENABLED === "true";
}

/** Desktop-Agent posting to /api/activity/events during task sessions. */
export function isDesktopAgentEventIngestEnabled() {
  return process.env.ACTIVITY_DESKTOP_AGENT_INGEST_ENABLED === "true";
}
