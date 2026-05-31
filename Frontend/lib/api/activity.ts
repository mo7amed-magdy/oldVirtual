import { bearerAuthHeaders } from "@/lib/auth/bearer-headers"
import { getApiBaseUrl } from "./url"

const API_BASE = getApiBaseUrl()

export type ActivitySessionAction = "start" | "idle" | "resume" | "stop" | "sync"

export interface ActivitySession {
  id: string
  memberId: string
  status: "active" | "idle" | "stopped"
  startedAt: string | null
  endedAt: string | null
  activeSeconds: number
  idleSeconds: number
  updatedAt: string | null
}

export type ActivityEvent =
  | { type: "screenshot"; imageData: string; appName: string; pageTitle: string; activityLevel: number }
  | { type: "app"; appName: string; durationSeconds: number }
  | { type: "url"; url: string; pageTitle: string; durationSeconds: number }

async function getIdToken(): Promise<string | null> {
  if (typeof window === "undefined") return null
  const { getFirebaseAuth } = await import("@/lib/firebase/config")
  const u = getFirebaseAuth().currentUser
  if (!u) return null
  return u.getIdToken()
}

export async function fetchActivitySession(): Promise<ActivitySession | null> {
  const token = await getIdToken()
  if (!token) return null
  try {
    const res = await fetch(`${API_BASE}/api/activity/session`, {
      headers: bearerAuthHeaders(token),
    })
    if (!res.ok) return null
    const json = await res.json()
    return json.data ?? null
  } catch {
    return null
  }
}

export async function postActivitySession(
  action: ActivitySessionAction,
  counters?: { activeSeconds?: number; idleSeconds?: number },
): Promise<ActivitySession | null> {
  const token = await getIdToken()
  if (!token) return null
  try {
    const res = await fetch(`${API_BASE}/api/activity/session`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...bearerAuthHeaders(token) },
      body: JSON.stringify({
        action,
        activeSeconds: counters?.activeSeconds,
        idleSeconds: counters?.idleSeconds,
      }),
    })
    if (!res.ok) return null
    const json = await res.json()
    return json.data ?? null
  } catch {
    return null
  }
}

export async function postActivityEvents(sessionId: string, events: ActivityEvent[]): Promise<boolean> {
  const token = await getIdToken()
  if (!token || events.length === 0) return false
  const res = await fetch(`${API_BASE}/api/activity/events`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...bearerAuthHeaders(token) },
    body: JSON.stringify({ sessionId, events, source: "web" }),
  })
  return res.ok
}

export async function registerWebCapture(): Promise<boolean> {
  const token = await getIdToken()
  if (!token) return false
  try {
    const res = await fetch(`${API_BASE}/api/activity/agent/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...bearerAuthHeaders(token) },
      body: JSON.stringify({ source: "web" }),
    })
    return res.ok
  } catch {
    return false
  }
}

export interface ActivityFeedResult<T> {
  data: T
  members: { id: string; name: string; initials: string }[]
  screenshotsEnabled?: boolean
  disabledReason?: string
}

export async function fetchActivityFeed<T>(
  type: "screenshots" | "apps" | "urls",
  memberId?: string,
): Promise<ActivityFeedResult<T> | null> {
  const token = await getIdToken()
  if (!token) return null
  const params = new URLSearchParams({ type })
  if (memberId) params.set("memberId", memberId)
  const res = await fetch(`${API_BASE}/api/activity/feed?${params}`, {
    headers: bearerAuthHeaders(token),
  })
  if (!res.ok) return null
  const json = await res.json()
  const members = json.members ?? []
  const meta = {
    members,
    screenshotsEnabled: json.screenshotsEnabled as boolean | undefined,
    disabledReason: typeof json.disabledReason === "string" ? json.disabledReason : undefined,
  }
  if (type === "apps" && json.data?.apps) {
    return { data: json.data as T, ...meta }
  }
  return { data: (json.data ?? json) as T, ...meta }
}
