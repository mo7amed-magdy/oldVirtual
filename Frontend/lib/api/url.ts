/** Base URL for the Node API (no trailing slash). Empty string = same-origin (dev proxy in next.config). */
export function getApiBaseUrl(): string {
  const configured = process.env.NEXT_PUBLIC_API_URL?.trim().replace(/\/$/, "")
  if (typeof window !== "undefined" && process.env.NODE_ENV === "development") {
    return ""
  }
  if (configured) return configured
  if (typeof window !== "undefined") {
    return "http://localhost:5712"
  }
  throw new Error(
    "NEXT_PUBLIC_API_URL is not set. Copy Frontend/.env.example to Frontend/.env (e.g. NEXT_PUBLIC_API_URL=http://localhost:5712).",
  )
}
