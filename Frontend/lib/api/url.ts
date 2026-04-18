/** Base URL for the Node API (no trailing slash). */
export function getApiBaseUrl(): string {
  const raw = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001"
  return raw.replace(/\/$/, "")
}
