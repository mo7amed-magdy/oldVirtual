import { bearerAuthHeaders } from "@/lib/auth/bearer-headers"
import { getFirebaseAuth } from "@/lib/firebase/config"

export type RequestOptions = {
  signal?: AbortSignal
  retries?: number
  /** Default true — set false for public routes (invite register, etc.). */
  requireAuth?: boolean
}

export type ApiFetchOptions = {
  /** Set Content-Type: application/json when sending a body. */
  json?: boolean
  requireAuth?: boolean
}

/** Standard Backend JSON envelope (`compat`, `schema`, feature routes). */
export type ApiEnvelope<T> = {
  success?: boolean
  error?: string
  data?: T
  members?: T
  member?: T
  invites?: T
  invite?: T
  options?: T
}

export function pickEnvelopePayload<T>(json: ApiEnvelope<T> | null | undefined): T | undefined {
  if (!json) return undefined
  return json.data ?? json.member ?? json.members ?? json.invite ?? json.invites ?? json.options
}

export async function readJsonSafe<T>(res: Response): Promise<T | null> {
  try {
    return (await res.json()) as T
  } catch {
    return null
  }
}

export function extractApiError(status: number, fallback: string, body?: { error?: string } | null): Error {
  const message = body?.error?.trim() || `${fallback}: ${status}`
  return new Error(message)
}

export async function getApiAuthToken(): Promise<string | null> {
  if (typeof window === "undefined") return null
  try {
    const user = getFirebaseAuth().currentUser
    if (!user) return null
    return user.getIdToken()
  } catch {
    return null
  }
}

/** Merge Firebase Bearer token into request headers (browser only). */
export async function apiAuthHeaders(
  init: RequestInit = {},
  options: ApiFetchOptions = {},
): Promise<Headers> {
  const headers = new Headers(init.headers)
  const json = options.json ?? Boolean(init.body)
  if (json && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json")
  }
  const requireAuth = options.requireAuth !== false
  if (requireAuth && !headers.has("Authorization")) {
    const token = await getApiAuthToken()
    if (token) {
      for (const [key, value] of Object.entries(bearerAuthHeaders(token))) {
        headers.set(key, String(value))
      }
    }
  }
  return headers
}

/** `fetch` with API base paths and optional Firebase auth (default on). */
export async function apiFetch(
  input: RequestInfo | URL,
  init: RequestInit = {},
  options: ApiFetchOptions = {},
): Promise<Response> {
  const headers = await apiAuthHeaders(init, options)
  return fetch(input, { ...init, headers, signal: init.signal })
}

export async function fetchJsonWithRetry<T>(
  input: RequestInfo | URL,
  init: RequestInit = {},
  options: RequestOptions = {},
): Promise<{ res: Response; json: T | null }> {
  const retries = Math.max(0, options.retries ?? 0)
  const requireAuth = options.requireAuth !== false
  let attempt = 0
  while (true) {
    try {
      const res = await apiFetch(input, init, {
        json: Boolean(init.body),
        requireAuth,
      })
      const json = await readJsonSafe<T>(res)
      return { res, json }
    } catch (error) {
      if (options.signal?.aborted || attempt >= retries) throw error
      attempt += 1
    }
  }
}
