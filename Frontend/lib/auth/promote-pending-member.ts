import { getApiBaseUrl } from "@/lib/api/url"
import { bearerAuthHeaders } from "@/lib/auth/bearer-headers"
import type { User } from "firebase/auth"
import { parseAuthProfileSnapshot, type AuthProfileSnapshot } from "@/lib/auth/verify-session"

/**
 * After a pre-provisioned user sets their password in the client, creates the `members` row and clears `must_change_password`.
 */
export async function promotePendingMemberAfterPasswordChange(user: User): Promise<AuthProfileSnapshot | undefined> {
  const idToken = await user.getIdToken()
  const res = await fetch(`${getApiBaseUrl()}/api/auth/promote-pending-member`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...bearerAuthHeaders(idToken) },
    body: JSON.stringify({}),
  })
  const data: unknown = await res.json().catch(() => ({}))
  if (!res.ok) {
    const err =
      data && typeof data === "object" && "error" in data && typeof (data as { error: unknown }).error === "string"
        ? (data as { error: string }).error
        : `HTTP ${res.status}`
    throw new Error(err)
  }
  if (!data || typeof data !== "object" || (data as { success?: unknown }).success !== true) {
    throw new Error("Invalid promote response")
  }
  return parseAuthProfileSnapshot((data as { profile?: unknown }).profile)
}
