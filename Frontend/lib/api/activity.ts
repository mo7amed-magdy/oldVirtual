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
  const res = await fetch(`${API_BASE}/api/activity/session?idToken=${encodeURIComponent(token)}`)
  if (!res.ok) return null
  const json = await res.json()
  return json.data ?? null
}

export async function postActivitySession(
  action: ActivitySessionAction,
  counters?: { activeSeconds?: number; idleSeconds?: number },
): Promise<ActivitySession | null> {
  const token = await getIdToken()
  if (!token) return null
  const res = await fetch(`${API_BASE}/api/activity/session`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      idToken: token,
      action,
      activeSeconds: counters?.activeSeconds,
      idleSeconds: counters?.idleSeconds,
    }),
  })
  if (!res.ok) return null
  const json = await res.json()
  return json.data ?? null
}

export async function postActivityEvents(sessionId: string, events: ActivityEvent[]): Promise<boolean> {
  const token = await getIdToken()
  if (!token || events.length === 0) return false
  const res = await fetch(`${API_BASE}/api/activity/events`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ idToken: token, sessionId, events }),
  })
  return res.ok
}

export async function fetchActivityFeed<T>(
  type: "screenshots" | "apps" | "urls",
  memberId?: string,
): Promise<{ data: T; members: { id: string; name: string; initials: string }[] } | null> {
  const token = await getIdToken()
  if (!token) return null
  const params = new URLSearchParams({ idToken: token, type })
  if (memberId) params.set("memberId", memberId)
  const res = await fetch(`${API_BASE}/api/activity/feed?${params}`)
  if (!res.ok) return null
  const json = await res.json()
  if (type === "apps" && json.data?.apps) {
    return { data: json.data as T, members: json.members ?? [] }
  }
  return { data: (json.data ?? json) as T, members: json.members ?? [] }
}
