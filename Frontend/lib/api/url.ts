/** Base URL for the Node API (no trailing slash). */
export function getApiBaseUrl(): string {
  const raw = process.env.NEXT_PUBLIC_API_URL?.trim()
  if (raw) return raw.replace(/\/$/, "")
  if (typeof window !== "undefined") {
    return "http://localhost:5712"
  }
  throw new Error(
    "NEXT_PUBLIC_API_URL is not set. Copy Frontend/.env.example to Frontend/.env (e.g. NEXT_PUBLIC_API_URL=http://localhost:5712).",
  )
}
