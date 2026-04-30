import { getApiBaseUrl } from "@/lib/api/url"

export type ResolvedIdentity = {
  provider: string
  identifier: string | null
  federatedUid?: string | null
}

export type ResolveSignInMethodsResponse =
  | {
      success: true
      found: true
      uid: string
      methods: string[]
      identities: ResolvedIdentity[]
    }
  | {
      success: true
      found: false
      methods: string[]
      identities: ResolvedIdentity[]
    }
  | { success: false; error: string }

/**
 * Uses the Backend (Firebase Admin) to read the same provider + identifier rows as in Firebase Auth,
 * then merges with the client SDK list (e.g. `emailLink`) where needed.
 */
export async function resolveSignInMethodsFromApi(email: string): Promise<ResolveSignInMethodsResponse | null> {
  const trimmed = email.trim().toLowerCase()
  if (!trimmed) return null
  try {
    const res = await fetch(`${getApiBaseUrl()}/api/auth/resolve-sign-in-methods`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: trimmed }),
    })
    const data: unknown = await res.json().catch(() => ({}))
    if (!res.ok) {
      return null
    }
    if (!data || typeof data !== "object" || (data as { success?: unknown }).success !== true) {
      return null
    }
    return data as ResolveSignInMethodsResponse
  } catch {
    return null
  }
}
