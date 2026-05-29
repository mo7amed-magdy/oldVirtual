import { getApiBaseUrl } from "@/lib/api/url"
import { bearerAuthHeaders } from "@/lib/auth/bearer-headers"
import { handleSuspiciousAuthFailure, isSuspiciousAuthError } from "@/lib/auth/browser-state-hygiene"
import type { User } from "firebase/auth"

export type AuthProfileIdentity = {
  provider: string
  identifier: string | null
  federatedUid?: string | null
  displayName?: string | null
  photoURL?: string | null
}

export type AuthProfileSnapshot = {
  uid: string
  primaryEmail: string | null
  emailVerified: boolean
  displayName: string | null
  photoURL: string | null
  phoneNumber: string | null
  disabled: boolean
  providers: string[]
  identities: AuthProfileIdentity[]
  authCreationTime: string | null
  authLastSignInTime: string | null
  /** Set when the user uploaded an avatar to Firebase Storage via the Backend. */
  avatarStoragePath?: string | null
  /** App-managed fields merged from Firestore (see `PATCH` via profile settings API). */
  firstName?: string | null
  lastName?: string | null
  payRateUsdPerHour?: number | null
  twoFactorEnabled?: boolean
  /** Server-set: user must set a new password (pre-provisioned account). */
  mustChangePassword?: boolean
}

export function parseAuthProfileSnapshot(raw: unknown): AuthProfileSnapshot | undefined {
  return parseProfile(raw)
}

function parseProfile(raw: unknown): AuthProfileSnapshot | undefined {
  if (!raw || typeof raw !== "object") return undefined
  const o = raw as Record<string, unknown>
  if (typeof o.uid !== "string") return undefined
  const identitiesRaw = Array.isArray(o.identities) ? o.identities : []
  const identities: AuthProfileIdentity[] = identitiesRaw
    .filter((row): row is Record<string, unknown> => row !== null && typeof row === "object")
    .map((row) => ({
      provider: typeof row.provider === "string" ? row.provider : "",
      identifier: typeof row.identifier === "string" || row.identifier === null ? (row.identifier as string | null) : null,
      federatedUid: typeof row.federatedUid === "string" || row.federatedUid === null ? (row.federatedUid as string | null) : undefined,
      displayName: typeof row.displayName === "string" || row.displayName === null ? (row.displayName as string | null) : undefined,
      photoURL: typeof row.photoURL === "string" || row.photoURL === null ? (row.photoURL as string | null) : undefined,
    }))
    .filter((i) => i.provider.length > 0)

  const providers = Array.isArray(o.providers) ? o.providers.filter((p): p is string => typeof p === "string") : []

  const avatarStoragePath =
    typeof o.avatarStoragePath === "string" || o.avatarStoragePath === null
      ? (o.avatarStoragePath as string | null)
      : undefined

  const firstName =
    "firstName" in o && (typeof o.firstName === "string" || o.firstName === null)
      ? (o.firstName as string | null)
      : undefined
  const lastName =
    "lastName" in o && (typeof o.lastName === "string" || o.lastName === null)
      ? (o.lastName as string | null)
      : undefined
  const payRateUsdPerHour =
    "payRateUsdPerHour" in o &&
    (typeof o.payRateUsdPerHour === "number" || o.payRateUsdPerHour === null) &&
    (typeof o.payRateUsdPerHour !== "number" || !Number.isNaN(o.payRateUsdPerHour))
      ? (o.payRateUsdPerHour as number | null)
      : undefined
  const twoFactorEnabled =
    "twoFactorEnabled" in o && typeof o.twoFactorEnabled === "boolean" ? o.twoFactorEnabled : undefined
  const mustChangePasswordRaw = o.must_change_password ?? o.mustChangePassword
  const mustChangePassword =
    typeof mustChangePasswordRaw === "boolean" ? mustChangePasswordRaw : undefined

  return {
    uid: o.uid,
    primaryEmail: typeof o.primaryEmail === "string" || o.primaryEmail === null ? (o.primaryEmail as string | null) : null,
    emailVerified: Boolean(o.emailVerified),
    displayName: typeof o.displayName === "string" || o.displayName === null ? (o.displayName as string | null) : null,
    photoURL: typeof o.photoURL === "string" || o.photoURL === null ? (o.photoURL as string | null) : null,
    phoneNumber: typeof o.phoneNumber === "string" || o.phoneNumber === null ? (o.phoneNumber as string | null) : null,
    disabled: Boolean(o.disabled),
    providers,
    identities,
    authCreationTime: typeof o.authCreationTime === "string" || o.authCreationTime === null ? (o.authCreationTime as string | null) : null,
    authLastSignInTime: typeof o.authLastSignInTime === "string" || o.authLastSignInTime === null ? (o.authLastSignInTime as string | null) : null,
    ...(avatarStoragePath !== undefined ? { avatarStoragePath } : {}),
    ...(firstName !== undefined ? { firstName } : {}),
    ...(lastName !== undefined ? { lastName } : {}),
    ...(payRateUsdPerHour !== undefined ? { payRateUsdPerHour } : {}),
    ...(twoFactorEnabled !== undefined ? { twoFactorEnabled } : {}),
    ...(mustChangePassword !== undefined ? { mustChangePassword } : {}),
  }
}

export type VerifyIdTokenResult =
  | { success: true; profile?: AuthProfileSnapshot; memberId?: string }
  | { success: false; error: string }

/**
 * Verifies the ID token and upserts the Firestore `User_profiles/{uid}` document on the Backend.
 */
export async function verifyIdTokenWithBackend(user: User): Promise<VerifyIdTokenResult> {
  const idToken = await user.getIdToken()
  let res: Response
  try {
    res = await fetch(`${getApiBaseUrl()}/api/auth/verify`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...bearerAuthHeaders(idToken) },
      body: JSON.stringify({}),
    })
  } catch {
    return { success: false, error: "Failed to fetch" }
  }
  const data: unknown = await res.json().catch(() => ({}))
  if (!res.ok) {
    const err =
      data && typeof data === "object" && "error" in data && typeof (data as { error: unknown }).error === "string"
        ? (data as { error: string }).error
        : `HTTP ${res.status}`
    if (isSuspiciousAuthError(err)) {
      await handleSuspiciousAuthFailure()
    }
    return { success: false, error: err }
  }
  if (!data || typeof data !== "object" || (data as { success?: unknown }).success !== true) {
    return { success: false, error: "Invalid verify response" }
  }
  const profile = parseProfile((data as { profile?: unknown }).profile)
  const memberIdRaw = (data as { memberId?: unknown }).memberId
  const memberId = typeof memberIdRaw === "string" && memberIdRaw.trim() ? memberIdRaw.trim() : undefined
  return { success: true, ...(profile ? { profile } : {}), ...(memberId ? { memberId } : {}) }
}
