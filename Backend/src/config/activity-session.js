/** Max age of `activity_sessions.updated_at` before a member is considered offline. */
export function getActivitySessionStaleMs() {
  const raw = Number(process.env.ACTIVITY_SESSION_STALE_MS);
  return Number.isFinite(raw) && raw > 0 ? raw : 120_000;
}
