/** Base URL for the Node API (no trailing slash). Returns empty string for same-origin requests (Netlify Functions). */
export function getApiBaseUrl(): string {
  const raw = process.env.NEXT_PUBLIC_API_URL
  if (!raw || raw === '""') {
    return "" // Use same origin for Netlify Functions
  }
  return raw.replace(/\/$/, "")
}
