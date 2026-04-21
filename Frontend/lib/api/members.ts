import { getApiBaseUrl } from "./url"
import type { Member, Invite, MemberRole, MemberStatus } from "@/types/people/members"
import { extractApiError, fetchJsonWithRetry, type RequestOptions } from "./http"

const API_BASE = getApiBaseUrl()

type ApiEnvelope<T> = {
  success?: boolean
  error?: string
  data?: T
  member?: T
  members?: T
  invite?: T
  invites?: T
}

function pickPayload<T>(json: ApiEnvelope<T>): T | undefined {
  return json.data ?? json.member ?? json.members ?? json.invite ?? json.invites
}

function asString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback
}

function asNumber(value: unknown, fallback = 0): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback
}

function asStringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((v): v is string => typeof v === "string") : []
}

function normalizeMember(input: Partial<Member> & Record<string, unknown>): Member {
  const name =
    asString(input.name) ||
    [asString(input.first_name), asString(input.last_name)].filter(Boolean).join(" ").trim() ||
    "Unknown Member"
  const email = asString(input.email) || asString(input.work_email) || asString(input.personal_email) || ""
  return {
    id: asString(input.id),
    memberUid: asString(input.memberUid || input.member_uid || input.id),
    name,
    email,
    lastIp: asString(input.lastIp || input.ip_address || input.last_ip),
    avatar: asString(input.avatar) || name.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase() || "??",
    avatarColor: asString(input.avatarColor) || "#3b82f6",
    status: (asString(input.status, "active") as MemberStatus),
    role: (asString(input.role, "User") as MemberRole),
    projects: asNumber(input.projects, 0),
    payment: asString(input.payment) || (typeof input.payRate === "number" ? `$${input.payRate}/hr` : "$0/hr"),
    limits: asString(input.limits) || asString(input.weeklyLimit) || "No limit",
    trackingStatus: (asString(input.trackingStatus || input.tracking_status, "offline") as Member["trackingStatus"]),
    dateAdded: asString(input.dateAdded || input.date_added) || "",
    teams: asStringArray(input.teams),
    weeklyLimit: asString(input.weeklyLimit || input.weekly_limit) || "",
  }
}

function normalizeInvite(input: Partial<Invite> & Record<string, unknown>): Invite {
  return {
    id: asString(input.id),
    email: asString(input.email),
    role: (asString(input.role, "User") as MemberRole),
    teams: asString(input.teams) || "",
    projects: asNumber(input.projects, 0),
    payment: asString(input.payment) || (typeof input.payRate === "number" ? `$${input.payRate}/hr` : "$0/hr"),
    weeklyLimit: asString(input.weeklyLimit || input.weekly_limit) || "",
    status: (asString(input.status, "Pending") as Invite["status"]),
  }
}

// API Functions
export async function getMembers(options: RequestOptions = {}): Promise<Member[]> {
  const { res, json } = await fetchJsonWithRetry<ApiEnvelope<Member[]>>(`${API_BASE}/api/members`, {}, { ...options, retries: 1 })
  if (!res.ok) throw extractApiError(res.status, "Failed to fetch members", json)
  if (!json) throw new Error("Failed to parse members response")
  if (!json.success) throw new Error(json.error || "Failed to fetch members")
  return (pickPayload(json) ?? []).map((member) => normalizeMember(member as unknown as Record<string, unknown>))
}

export async function getMember(id: string): Promise<Member> {
  const res = await fetch(`${API_BASE}/api/members/${id}`)
  if (!res.ok) throw new Error(`Failed to fetch member: ${res.status}`)
  const json = (await res.json()) as ApiEnvelope<Member>
  if (!json.success) throw new Error(json.error || "Failed to fetch member")
  return normalizeMember((pickPayload(json) ?? {}) as Record<string, unknown>)
}

export interface CreateMemberInput {
  name: string
  email: string
  role?: MemberRole
  status?: MemberStatus
  payRate?: number
  weeklyLimit?: string
}

export async function createMember(data: CreateMemberInput, createdBy?: string): Promise<Member> {
  const [firstName = "", ...rest] = data.name.trim().split(/\s+/)
  const lastName = rest.join(" ")
  const payload = {
    name: data.name,
    first_name: firstName,
    last_name: lastName,
    work_email: data.email,
    email: data.email,
    role: data.role || "User",
    status: data.status || "active",
    payRate: data.payRate,
    weeklyLimit: data.weeklyLimit,
    createdBy,
  }
  
  const res = await fetch(`${API_BASE}/api/members`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  })
  if (!res.ok) throw new Error(`Failed to create member: ${res.status}`)
  const json = (await res.json()) as ApiEnvelope<Member>
  if (!json.success) throw new Error(json.error || "Failed to create member")
  return normalizeMember((pickPayload(json) ?? {}) as Record<string, unknown>)
}

export interface UpdateMemberInput {
  name?: string
  email?: string
  role?: MemberRole
  status?: MemberStatus
  payRate?: number
  weeklyLimit?: string
  trackingStatus?: string
  lastIp?: string
}

export async function updateMember(id: string, data: UpdateMemberInput, updatedBy?: string): Promise<Member> {
  const res = await fetch(`${API_BASE}/api/members/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...data, updatedBy }),
  })
  if (!res.ok) throw new Error(`Failed to update member: ${res.status}`)
  const json = (await res.json()) as ApiEnvelope<Member>
  if (!json.success) throw new Error(json.error || "Failed to update member")
  return normalizeMember((pickPayload(json) ?? {}) as Record<string, unknown>)
}

export async function deleteMember(id: string): Promise<void> {
  const res = await fetch(`${API_BASE}/api/members/${id}`, { method: "DELETE" })
  if (!res.ok) throw new Error(`Failed to delete member: ${res.status}`)
}

// Invites
export async function getInvites(options: RequestOptions = {}): Promise<Invite[]> {
  const { res, json } = await fetchJsonWithRetry<ApiEnvelope<Invite[]>>(`${API_BASE}/api/invites`, {}, { ...options, retries: 1 })
  if (!res.ok) throw extractApiError(res.status, "Failed to fetch invites", json)
  if (!json) throw new Error("Failed to parse invites response")
  if (!json.success) throw new Error(json.error || "Failed to fetch invites")
  return (pickPayload(json) ?? []).map((invite) => normalizeInvite(invite as unknown as Record<string, unknown>))
}

export interface CreateInviteInput {
  email: string
  role: MemberRole
  projects?: string[]
  payRate?: number
  weeklyLimit?: string
}

export async function createInvite(data: CreateInviteInput, createdBy?: string): Promise<Invite> {
  const payload = {
    email: data.email,
    role: data.role,
    projects: data.projects || [],
    payRate: data.payRate,
    weeklyLimit: data.weeklyLimit,
    createdBy,
  }
  
  const res = await fetch(`${API_BASE}/api/invites`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  })
  if (!res.ok) throw new Error(`Failed to create invite: ${res.status}`)
  const json = (await res.json()) as ApiEnvelope<Invite>
  if (!json.success) throw new Error(json.error || "Failed to create invite")
  return normalizeInvite((pickPayload(json) ?? {}) as Record<string, unknown>)
}

export async function updateInvite(id: string, data: Partial<CreateInviteInput>, updatedBy?: string): Promise<Invite> {
  const res = await fetch(`${API_BASE}/api/invites/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...data, updatedBy }),
  })
  if (!res.ok) throw new Error(`Failed to update invite: ${res.status}`)
  const json = (await res.json()) as ApiEnvelope<Invite>
  if (!json.success) throw new Error(json.error || "Failed to update invite")
  return normalizeInvite((pickPayload(json) ?? {}) as Record<string, unknown>)
}

export async function createInvitesBulk(
  rows: Array<{ email: string; payRate?: number }>,
  role: MemberRole,
  projects: string[] = [],
): Promise<Invite[]> {
  const res = await fetch(`${API_BASE}/api/invites/bulk`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ rows, role, projects }),
  })
  if (!res.ok) throw new Error(`Failed to create invites in bulk: ${res.status}`)
  const json = (await res.json()) as ApiEnvelope<Invite[]>
  if (!json.success) throw new Error(json.error || "Failed to create invites in bulk")
  return (pickPayload(json) ?? []).map((invite) => normalizeInvite(invite as unknown as Record<string, unknown>))
}

export async function acceptInvite(id: string, acceptedBy?: string): Promise<Invite> {
  const res = await fetch(`${API_BASE}/api/invites/${id}/accept`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ acceptedBy }),
  })
  if (!res.ok) throw new Error(`Failed to accept invite: ${res.status}`)
  const json = (await res.json()) as ApiEnvelope<Invite>
  if (!json.success) throw new Error(json.error || "Failed to accept invite")
  return normalizeInvite((pickPayload(json) ?? {}) as Record<string, unknown>)
}

export async function deleteInvite(id: string): Promise<void> {
  const res = await fetch(`${API_BASE}/api/invites/${id}`, { method: "DELETE" })
  if (!res.ok) throw new Error(`Failed to delete invite: ${res.status}`)
}
