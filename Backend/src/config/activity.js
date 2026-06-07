/**
 * Activity capture modes:
 * - agent (default): Python / Desktop Agent on the member PC posts screenshots, apps, URLs.
 * - web: in-browser tab capture while the timer runs (legacy fallback).
 */

/** @returns {"agent"|"web"} */
export function getActivityCaptureMode() {
  const mode = String(process.env.ACTIVITY_CAPTURE_MODE || "agent").trim().toLowerCase();
  return mode === "web" ? "web" : "agent";
}

/** Screenshots in feed when web, task, or desktop/python agent capture is enabled. */
export function isActivityScreenshotsEnabled() {
  return (
    isWebActivityCaptureEnabled() ||
    isTaskScreenshotCaptureEnabled() ||
    isDesktopAgentEventIngestEnabled()
  );
}

/** In-browser activity capture while the task timer is active. Off when capture mode is agent. */
export function isWebActivityCaptureEnabled() {
  if (getActivityCaptureMode() === "agent") return false;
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
