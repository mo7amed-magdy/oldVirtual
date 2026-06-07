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
  taskId?: string | null
  updatedAt: string | null
}

export type ActivityEvent =
  | { type: "screenshot"; imageData: string; appName: string; pageTitle: string; activityLevel: number }
  | { type: "app"; appName: string; durationSeconds: number }
  | { type: "url"; url: string; pageTitle: string; durationSeconds: number }

export interface ActivityFeedScope {
  viewerMemberId: string
  roleName: string
  canFilterByProject: boolean
  canSeeAllMembers: boolean
  projectScopeOnly: boolean
  members: { id: string; name: string; initials: string }[]
  defaultMemberId: string
}

export interface ActivityFeedQuery {
  type: "screenshots" | "apps" | "urls"
  memberId: string
  projectScopeOnly: boolean
  /** Local calendar day YYYY-MM-DD */
  day?: string
}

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
      cache: "no-store",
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
  counters?: { activeSeconds?: number; idleSeconds?: number; taskId?: string | null },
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
        taskId: counters?.taskId ?? null,
      }),
      cache: "no-store",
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
    cache: "no-store",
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
      cache: "no-store",
    })
    return res.ok
  } catch {
    return false
  }
}

export type ActivityCaptureMode = "agent" | "web"

export interface AgentStatus {
  captureMode: ActivityCaptureMode
  agentIngestEnabled: boolean
  webCaptureEnabled: boolean
  linkedAt: string | null
  agentSource: string | null
  authPort: number
}

export async function fetchAgentStatus(): Promise<AgentStatus | null> {
  const token = await getIdToken()
  if (!token) return null
  try {
    const res = await fetch(`${API_BASE}/api/activity/agent/status`, {
      headers: bearerAuthHeaders(token),
      cache: "no-store",
    })
    if (!res.ok) return null
    const json = await res.json()
    return json.data ?? null
  } catch {
    return null
  }
}

export async function fetchActivityScope(projectScopeOnly: boolean): Promise<ActivityFeedScope | null> {
  const token = await getIdToken()
  if (!token) return null
  const params = new URLSearchParams()
  if (projectScopeOnly) params.set("projectScopeOnly", "true")
  const res = await fetch(`${API_BASE}/api/activity/scope?${params}`, {
    headers: bearerAuthHeaders(token),
    cache: "no-store",
  })
  if (!res.ok) return null
  const json = await res.json()
  return json.data ?? null
}

export interface ActivityFeedResult<T> {
  data: T
  members: { id: string; name: string; initials: string }[]
  scope?: {
    roleName: string
    canFilterByProject: boolean
    projectScopeOnly: boolean
  }
  screenshotsEnabled?: boolean
  disabledReason?: string
}

export async function fetchActivityScreenshotImage(screenshotId: string): Promise<string | null> {
  const token = await getIdToken()
  if (!token || !screenshotId) return null
  try {
    const res = await fetch(`${API_BASE}/api/activity/screenshot/${encodeURIComponent(screenshotId)}`, {
      headers: bearerAuthHeaders(token),
      cache: "no-store",
    })
    if (!res.ok) return null
    const json = await res.json()
    const imageData = json.data?.imageData
    return typeof imageData === "string" && imageData.length > 0 ? imageData : null
  } catch {
    return null
  }
}

const FEED_TIMEOUT_MS = 90_000

export async function fetchActivityFeed<T>(query: ActivityFeedQuery): Promise<ActivityFeedResult<T> | null> {
  const token = await getIdToken()
  if (!token) return null
  const params = new URLSearchParams({ type: query.type })
  if (query.memberId && query.memberId !== "all") {
    params.set("memberId", query.memberId)
  } else {
    params.set("memberId", "all")
  }
  if (query.projectScopeOnly) params.set("projectScopeOnly", "true")
  if (query.day) params.set("day", query.day)
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), FEED_TIMEOUT_MS)
  let res: Response
  try {
    res = await fetch(`${API_BASE}/api/activity/feed?${params}`, {
      headers: bearerAuthHeaders(token),
      cache: "no-store",
      signal: controller.signal,
    })
  } catch {
    return null
  } finally {
    clearTimeout(timeoutId)
  }
  if (!res.ok) return null
  const json = await res.json()
  const members = json.members ?? []
  const meta = {
    members,
    scope: json.scope,
    screenshotsEnabled: json.screenshotsEnabled as boolean | undefined,
    disabledReason: typeof json.disabledReason === "string" ? json.disabledReason : undefined,
  }
  if (query.type === "apps" && json.data?.apps) {
    return { data: json.data as T, ...meta }
  }
  return { data: (json.data ?? json) as T, ...meta }
}
