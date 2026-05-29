import { getApiBaseUrl } from "@/lib/api/url"
import { bearerAuthHeaders } from "@/lib/auth/bearer-headers"
import type { User } from "firebase/auth"
import { parseAuthProfileSnapshot, type AuthProfileSnapshot } from "@/lib/auth/verify-session"

function normalizeAvatarApiError(message: string): string {
  const prefix = "STORAGE_UNAVAILABLE:"
  if (message.startsWith(prefix)) {
    return message.slice(prefix.length).trim()
  }
  return message
}

async function postProfileAvatar(
  user: User,
  body: Record<string, unknown>,
): Promise<AuthProfileSnapshot | undefined> {
  const idToken = await user.getIdToken()
  const res = await fetch(`${getApiBaseUrl()}/api/auth/profile-avatar`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...bearerAuthHeaders(idToken) },
    body: JSON.stringify(body),
  })
  const data: unknown = await res.json().catch(() => ({}))
  if (!res.ok) {
    const raw =
      data && typeof data === "object" && "error" in data && typeof (data as { error: unknown }).error === "string"
        ? (data as { error: string }).error
        : `HTTP ${res.status}`
    throw new Error(normalizeAvatarApiError(raw))
  }
  if (!data || typeof data !== "object" || (data as { success?: unknown }).success !== true) {
    throw new Error("Invalid profile-avatar response")
  }
  return parseAuthProfileSnapshot((data as { profile?: unknown }).profile)
}

/**
 * Uploads a profile image to Firebase Storage (via Backend) and updates Auth + `User_profiles/{uid}`.
 */
function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader()
    r.onload = () => resolve(typeof r.result === "string" ? r.result : "")
    r.onerror = () => reject(r.error ?? new Error("Could not read file"))
    r.readAsDataURL(file)
  })
}

export async function uploadProfileAvatarWithBackend(
  user: User,
  file: File,
): Promise<AuthProfileSnapshot | undefined> {
  const contentType = file.type.toLowerCase()
  const imageBase64 = await readFileAsDataUrl(file)
  if (!imageBase64) {
    throw new Error("Could not read image file.")
  }
  return postProfileAvatar(user, { imageBase64, contentType })
}

/**
 * Removes the uploaded Storage avatar only (OAuth provider photos are not cleared this way on the server).
 */
export async function clearUploadedProfileAvatarWithBackend(user: User): Promise<AuthProfileSnapshot | undefined> {
  return postProfileAvatar(user, { clear: true })
}
