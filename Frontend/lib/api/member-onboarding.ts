import { apiFetch } from "./http"
import { getApiBaseUrl } from "./url"

const API_BASE = getApiBaseUrl()

type ApiEnvelope<T> = {
  success?: boolean
  error?: string
  data?: T
}

export interface MemberOnboardingRow {
  id: string
  memberId: string | null
  inviteId: string | null
  email: string
  createdAccount: boolean
  downloadedApp: boolean
  trackedTime: boolean
  lastReminderSentAt: string | null
  source: "member" | "invite" | "unknown"
}

export async function getMemberOnboarding(): Promise<MemberOnboardingRow[]> {
  const res = await apiFetch(`${API_BASE}/api/member-onboarding`)
  const json = (await res.json()) as ApiEnvelope<MemberOnboardingRow[]>
  if (!res.ok || json.success !== true) {
    throw new Error(json.error || `Failed to fetch member onboarding: ${res.status}`)
  }
  return Array.isArray(json.data) ? json.data : []
}

export async function sendMemberOnboardingReminder(id: string, updatedBy?: string): Promise<MemberOnboardingRow> {
  const res = await apiFetch(`${API_BASE}/api/member-onboarding/${encodeURIComponent(id)}/reminder`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ updatedBy }),
  })
  const json = (await res.json()) as ApiEnvelope<MemberOnboardingRow>
  if (!res.ok || json.success !== true || !json.data) {
    throw new Error(json.error || `Failed to send onboarding reminder: ${res.status}`)
  }
  return json.data
}
