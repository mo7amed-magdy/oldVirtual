import { getApiBaseUrl } from "@/lib/api/url"
import { bearerAuthHeaders } from "@/lib/auth/bearer-headers"

const API_BASE = getApiBaseUrl()

export type MemberPresenceState = "idle" | "tracking" | "active" | "online" | "offline"

/**
 * Updates this user's `members` row (`tracking_status` + `last_presence_at`) for live status on the members list.
 * Call on an interval while the app is in use.
 * Accepts `active` as an alias for `tracking`.
 */
export async function postMemberPresence(trackingStatus: MemberPresenceState = "idle", idToken?: string): Promise<boolean> {
  if (typeof window === "undefined") return false
  const { getFirebaseAuth } = await import("@/lib/firebase/config")
  const auth = getFirebaseAuth()
  const u = auth.currentUser
  if (!u) return false
  const token = idToken ?? (await u.getIdToken())
  try {
    const res = await fetch(`${API_BASE}/api/auth/presence`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...bearerAuthHeaders(token) },
      body: JSON.stringify({ trackingStatus }),
    })
    return res.ok
  } catch {
    return false
  }
}
