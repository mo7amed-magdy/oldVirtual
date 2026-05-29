import { getApiBaseUrl } from "@/lib/api/url"
import { bearerAuthHeaders } from "@/lib/auth/bearer-headers"
import type { User } from "firebase/auth"
import { parseAuthProfileSnapshot, type AuthProfileSnapshot } from "@/lib/auth/verify-session"

export type PatchProfileSettingsPayload = {
  firstName?: string
  lastName?: string
  payRateUsdPerHour?: number | null
  twoFactorEnabled?: boolean
}

/**
 * Merges editable profile fields into Firestore `User_profiles/{uid}` and refreshes Auth display name when first/last are sent.
 */
export async function patchProfileSettingsWithBackend(
  user: User,
  payload: PatchProfileSettingsPayload,
): Promise<AuthProfileSnapshot | undefined> {
  const idToken = await user.getIdToken()
  const res = await fetch(`${getApiBaseUrl()}/api/auth/profile`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...bearerAuthHeaders(idToken) },
    body: JSON.stringify(payload),
  })
  const data: unknown = await res.json().catch(() => ({}))
  if (!res.ok) {
    const raw =
      data && typeof data === "object" && "error" in data && typeof (data as { error: unknown }).error === "string"
        ? (data as { error: string }).error
        : `HTTP ${res.status}`
    throw new Error(raw)
  }
  if (!data || typeof data !== "object" || (data as { success?: unknown }).success !== true) {
    throw new Error("Invalid profile response")
  }
  return parseAuthProfileSnapshot((data as { profile?: unknown }).profile)
}
