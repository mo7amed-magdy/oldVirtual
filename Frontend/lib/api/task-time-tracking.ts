import { bearerAuthHeaders } from "@/lib/auth/bearer-headers"
import { getApiBaseUrl } from "./url"

const API_BASE = getApiBaseUrl()

export interface TaskTimeTrackingRecord {
  id: string
  taskId: string
  userId: string
  projectId: string | null
  activeSeconds: number
  idleSeconds: number
  startedAt: string | null
  lastActivityAt: string | null
  sessionId: string | null
  reviewNotes: string
  createdAt: string | null
  updatedAt: string | null
}

export interface TaskTimeTrackingState {
  tracking: TaskTimeTrackingRecord | null
  activeSeconds: number
  idleSeconds: number
  taskStatus: string
  estimatedSeconds: number | null
  progressPercent: number | null
}

export interface ManagementTaskTrackingRow extends TaskTimeTrackingRecord {
  employeeName: string
  projectName: string
  taskName: string
  taskStatus: string
  estimatedSeconds: number | null
  progressPercent: number | null
}

export type TaskTimerSyncAction = "start" | "idle" | "resume" | "stop" | "sync"

async function getIdToken(): Promise<string | null> {
  if (typeof window === "undefined") return null
  try {
    const { getFirebaseAuth } = await import("@/lib/firebase/config")
    const u = getFirebaseAuth().currentUser
    if (!u) return null
    return u.getIdToken()
  } catch {
    return null
  }
}

export async function fetchTaskTimeTracking(taskId: string): Promise<TaskTimeTrackingState | null> {
  const token = await getIdToken()
  if (!token) return null
  try {
    const res = await fetch(`${API_BASE}/api/tasks/${encodeURIComponent(taskId)}/time-tracking`, {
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

export async function syncTaskTimeTrackingApi(
  taskId: string,
  action: TaskTimerSyncAction,
  counters: { activeSeconds: number; idleSeconds: number; sessionId?: string | null },
): Promise<(TaskTimeTrackingState & { statusChanged?: boolean }) | null> {
  const token = await getIdToken()
  if (!token) return null
  try {
    const res = await fetch(`${API_BASE}/api/tasks/${encodeURIComponent(taskId)}/time-tracking`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...bearerAuthHeaders(token) },
      body: JSON.stringify({
        action,
        activeSeconds: counters.activeSeconds,
        idleSeconds: counters.idleSeconds,
        sessionId: counters.sessionId ?? null,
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

export async function fetchManagementTaskTracking(filters?: {
  projectId?: string
  memberId?: string
  status?: string
}): Promise<ManagementTaskTrackingRow[]> {
  const token = await getIdToken()
  if (!token) return []
  const params = new URLSearchParams()
  if (filters?.projectId) params.set("projectId", filters.projectId)
  if (filters?.memberId) params.set("memberId", filters.memberId)
  if (filters?.status) params.set("status", filters.status)
  const qs = params.toString()
  try {
    const res = await fetch(`${API_BASE}/api/task-time-tracking/management${qs ? `?${qs}` : ""}`, {
      headers: bearerAuthHeaders(token),
      cache: "no-store",
    })
    if (!res.ok) return []
    const json = await res.json()
    return json.data ?? []
  } catch {
    return []
  }
}

export async function reviewTaskTimeTracking(
  taskId: string,
  decision: "approve" | "rework",
  notes?: string,
): Promise<{ taskStatus: string } | null> {
  const token = await getIdToken()
  if (!token) return null
  try {
    const res = await fetch(`${API_BASE}/api/tasks/${encodeURIComponent(taskId)}/time-tracking/review`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...bearerAuthHeaders(token) },
      body: JSON.stringify({ decision, notes: notes ?? "" }),
      cache: "no-store",
    })
    if (!res.ok) return null
    const json = await res.json()
    return json.data ?? null
  } catch {
    return null
  }
}
