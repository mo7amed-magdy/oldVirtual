import { getApiBaseUrl } from "@/lib/api/url"
import type { FirebaseOptions } from "firebase/app"

let cached: FirebaseOptions | null = null

export function clearFirebaseWebConfigCache(): void {
  cached = null
}

/**
 * Fetches the public Firebase web config from the Backend (not embedded in the client bundle as secrets).
 * Same values the Firebase client SDK would read from `NEXT_PUBLIC_*` in a monolithic app.
 */
export async function fetchFirebaseWebConfigFromBackend(): Promise<FirebaseOptions> {
  if (cached) return cached
  const res = await fetch(`${getApiBaseUrl()}/api/auth/firebase-config`, { cache: "no-store" })
  const data: unknown = await res.json().catch(() => ({}))
  if (!res.ok) {
    const err =
      data && typeof data === "object" && "error" in data && typeof (data as { error: unknown }).error === "string"
        ? (data as { error: string }).error
        : `HTTP ${res.status}`
    throw new Error(err)
  }
  if (
    !data ||
    typeof data !== "object" ||
    !("success" in data) ||
    (data as { success: unknown }).success !== true ||
    !("config" in data) ||
    typeof (data as { config: unknown }).config !== "object" ||
    (data as { config: { apiKey?: unknown } }).config.apiKey == null
  ) {
    throw new Error("Invalid firebase-config response from API")
  }
  cached = (data as { config: FirebaseOptions }).config
  return cached
}
