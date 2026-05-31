import { getFirebaseAuth } from "@/lib/firebase/config"
import { extractRoleFromRecord } from "@/lib/auth/member-role-access"
import { getApiBaseUrl } from "./url"
import type { Member, Invite, MemberRole, MemberStatus, InviteListKind } from "@/types/people/members"
import { extractApiError, apiFetch, fetchJsonWithRetry, readJsonSafe, type RequestOptions } from "./http"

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
  const email = asString(input.email) || asString(input.work_email) || ""
  const personalEmail = asString(input.personalEmail || input.personal_email)
  const phone = asString(input.phone || input.phone_number || input.phoneNumber || input.mobile || input.mobile_number)
  const avatarUrl =
    asString(input.avatarUrl || input.avatar_url || input.photoURL || input.photo_url) ||
    (() => {
      const raw = asString(input.avatar)
      return raw.startsWith("http://") || raw.startsWith("https://") || raw.startsWith("data:image") ? raw : ""
    })()
  const initials =
    name.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase() || "??"
  return {
    id: asString(input.id),
    memberUid: asString(input.memberUid || input.member_uid || input.id),
    firebaseUid: asString(input.firebaseUid || input.firebase_uid),
    createdBy: asString(input.createdBy || input.created_by),
    createdByUid: asString(input.createdByUid || input.created_by_uid),
    name,
    email: email || personalEmail,
    personalEmail,
    phone,
    avatarUrl,
    lastIp: asString(input.lastIp || input.ip_address || input.last_ip),
    avatar: avatarUrl ? initials : asString(input.avatar) || initials,
    avatarColor: asString(input.avatarColor || input.avatar_color) || "#3b82f6",
    status: (asString(input.status, "active") as MemberStatus),
    role: extractRoleFromRecord(input) as MemberRole,
    role_name: extractRoleFromRecord(input),
    projects: asNumber(input.projects, 0),
    payment: asString(input.payment) || (typeof input.payRate === "number" ? `$${input.payRate}/hr` : "$0/hr"),
    limits: asString(input.limits) || asString(input.weeklyLimit) || "No limit",
    trackingStatus: (asString(input.trackingStatus || input.tracking_status, "offline") as Member["trackingStatus"]),
    dateAdded: asString(input.dateAdded || input.date_added) || "",
    teams: Array.isArray(input.teams)
      ? input.teams.length
      : asNumber(input.teams ?? input.team_count ?? input.teamCount, 0),
    teamNames: asStringArray(input.team_names ?? input.teamNames).length
      ? asStringArray(input.team_names ?? input.teamNames)
      : Array.isArray(input.teams)
        ? asStringArray(input.teams)
        : [],
    weeklyLimit: asString(input.weeklyLimit || input.weekly_limit) || "",
  }
}

function mapInviteStatus(raw: string): Invite["status"] {
  const s = raw.toLowerCase()
  if (s === "completed" || s === "accepted") return "Joined"
  if (s === "pending_auth") return "Pending sign-in"
  if (s === "pending_signup" || s === "pending") return "Awaiting signup"
  if (s === "expired") return "Expired"
  return "Pending"
}

function projectCountFromCsv(projectIdsCsv: string): number {
  if (!projectIdsCsv || typeof projectIdsCsv !== "string") return 0
  return projectIdsCsv
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean).length
}

function normalizeInvite(input: Partial<Invite> & Record<string, unknown>): Invite {
  const id = asString(input.id)
  const listKind: InviteListKind = id.startsWith("pa_") ? "pending_account" : "invite"
  const role =
    (asString(input.role_name || input.roleName, "") as MemberRole) ||
    (asString(input.role, "User") as MemberRole)
  const pay =
    typeof input.pay_rate === "number"
      ? input.pay_rate
      : typeof input.payRate === "number"
        ? input.payRate
        : undefined
  const csv = asString(input.project_ids_csv)
  const projectCount =
    asNumber(input.project_count ?? input.projectCount, NaN) ||
    asNumber(input.projects, projectCountFromCsv(csv))
  return {
    id,
    email: asString(input.email),
    role: role || (asString(input.role, "User") as MemberRole),
    teams: asString(input.teams) || "",
    projects: projectCount,
    payment: asString(input.payment) || (typeof pay === "number" ? `$${pay}/hr` : "$0/hr"),
    weeklyLimit: asString(input.weeklyLimit || input.weekly_limit) || "",
    status: mapInviteStatus(asString(input.status, "pending")),
    listKind,
  }
}

// API Functions
/**
 * Signed-in user's `members` row (`GET /api/members/current`). Provisions the row if missing.
 */
export async function fetchCurrentMember(): Promise<Member | null> {
  if (!getFirebaseAuth().currentUser) return null
  try {
    const res = await apiFetch(`${API_BASE}/api/members/current`, { cache: "no-store" })
    if (!res.ok) return null
    const json = await readJsonSafe<ApiEnvelope<Member>>(res)
    if (!json?.success) return null
    const payload = pickPayload(json)
    if (!payload || typeof payload !== "object") return null
    return normalizeMember(payload as unknown as Record<string, unknown>)
  } catch {
    return null
  }
}

export async function getMembers(options: RequestOptions & { fields?: string[] } = {}): Promise<Member[]> {
  const params = new URLSearchParams()
  const fields = options.fields ?? ["id", "first_name", "last_name", "name", "work_email", "email", "status", "role", "role_name", "projects", "teams", "payment", "pay_rate", "limits", "weekly_limit", "date_added", "phone", "phone_number", "avatar", "avatar_url", "avatarUrl", "avatarColor", "lastIp", "trackingStatus", "tracking_status", "personalEmail", "personal_email", "memberUid", "member_uid", "firebaseUid", "firebase_uid", "createdBy", "created_by"]
  if (fields.length) params.set("fields", fields.join(","))
  
  const query = params.toString() ? `?${params.toString()}` : ""
  const { res, json } = await fetchJsonWithRetry<ApiEnvelope<Member[]>>(`${API_BASE}/api/members${query}`, {}, { ...options, retries: 1 })
  if (!res.ok) throw extractApiError(res.status, "Failed to fetch members", json)
  if (!json) throw new Error("Failed to parse members response")
  if (!json.success) throw new Error(json.error || "Failed to fetch members")
  return (pickPayload(json) ?? []).map((member) => normalizeMember(member as unknown as Record<string, unknown>))
}

export async function getMember(id: string): Promise<Member> {
  const res = await apiFetch(`${API_BASE}/api/members/${id}`)
  if (!res.ok) throw new Error(`Failed to fetch member: ${res.status}`)
  const json = (await res.json()) as ApiEnvelope<Member>
  if (!json.success) throw new Error(json.error || "Failed to fetch member")
  return normalizeMember((pickPayload(json) ?? {}) as Record<string, unknown>)
}

/** Loads signed-in member; falls back to `GET /api/members/:id` when verify returned an id. */
export async function fetchCurrentMemberWithFallback(memberId?: string): Promise<Member | null> {
  for (let attempt = 0; attempt < 2; attempt++) {
    const member = await fetchCurrentMember()
    if (member) return member
    if (attempt === 0) {
      await new Promise((resolve) => setTimeout(resolve, 250))
    }
  }
  if (memberId) {
    try {
      return await getMember(memberId)
    } catch {
      return null
    }
  }
  return null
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
  
  const res = await apiFetch(`${API_BASE}/api/members`, {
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
  const res = await apiFetch(`${API_BASE}/api/members/${id}`, {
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
  const res = await apiFetch(`${API_BASE}/api/members/${id}`, { method: "DELETE" })
  if (!res.ok) throw new Error(`Failed to delete member: ${res.status}`)
}

export type MemberProfilePayload = {
  updatedBy?: string
  info?: {
    editFirst?: string
    editLast?: string
    editEmail?: string
    editPersonalEmail?: string
    employeeId?: string
    clientIp?: string
  }
  employment?: Record<string, unknown>
  roles?: { role?: MemberRole }
  payBill?: { paySegment?: string; payRate?: string; payPeriod?: string }
  workLimits?: {
    weeklyLimit?: string
    dailyLimit?: string
    disableTrackingSpecificDays?: boolean
    workDays?: number[]
  }
  settings?: {
    ableToTrack?: boolean
    idleMode?: string
    idleTimeout?: string
    manualTime?: string
    requireApproval?: boolean
  }
}

export type MemberProfileForm = MemberProfilePayload["info"] &
  MemberProfilePayload["employment"] &
  MemberProfilePayload["roles"] &
  MemberProfilePayload["payBill"] &
  MemberProfilePayload["workLimits"] &
  MemberProfilePayload["settings"] & {
    editFirst: string
    editLast: string
    editEmail: string
    editPersonalEmail: string
    employeeId: string
    clientIp: string
    role: MemberRole
    payRate: string
    paySegment: "pay" | "bill"
    payPeriod: string
    weeklyLimit: string
    dailyLimit: string
    disableTrackingSpecificDays: boolean
    workDays: number[]
    ableToTrack: boolean
    idleMode: "Prompt" | "Always" | "Never"
    idleTimeout: string
    manualTime: string
    requireApproval: boolean
    empJobTitle: string
    empDepartment: string
    empJobType: string
    empWorkAddress: string
    empMailing: boolean
    empEmploymentType: string
    empEmployedThrough: string
    empWorkplace: string
    empOfficePct: string
    empRemotePct: string
    empTaxInfo: string
    empAccountCode: string
    empTaxType: string
    empStartDate: string
    empEndDate: string
    empTermination: string
    empComments: string
  }

export async function getMemberProfile(id: string): Promise<{ form: Partial<MemberProfileForm>; member: Member }> {
  const res = await apiFetch(`${API_BASE}/api/members/${id}/profile`)
  const json = (await res.json()) as ApiEnvelope<{ form: Partial<MemberProfileForm>; member: Member }>
  if (!res.ok || !json.success) throw new Error(json.error || `Failed to load member profile: ${res.status}`)
  const data = pickPayload(json) ?? { form: {}, member: {} as Member }
  return {
    form: (data.form ?? {}) as Partial<MemberProfileForm>,
    member: normalizeMember((data.member ?? {}) as unknown as Record<string, unknown>),
  }
}

export async function updateMemberProfile(
  id: string,
  payload: MemberProfilePayload,
  updatedBy?: string,
): Promise<{ form: Partial<MemberProfileForm>; member: Member }> {
  const res = await apiFetch(`${API_BASE}/api/members/${id}/profile`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...payload, updatedBy }),
  })
  const json = (await res.json()) as ApiEnvelope<{ form: Partial<MemberProfileForm>; member: Member }>
  if (!res.ok || !json.success) throw new Error(json.error || `Failed to save member profile: ${res.status}`)
  const data = pickPayload(json) ?? { form: {}, member: {} as Member }
  return {
    form: (data.form ?? {}) as Partial<MemberProfileForm>,
    member: normalizeMember((data.member ?? {}) as unknown as Record<string, unknown>),
  }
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
  
  const res = await apiFetch(`${API_BASE}/api/invites`, {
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
  const payload: Record<string, unknown> = {}
  if (updatedBy) payload.updated_by = updatedBy
  if (data.email !== undefined) payload.email = data.email
  if (data.role !== undefined) {
    payload.role_name = data.role
  }
  if (data.payRate !== undefined) payload.pay_rate = data.payRate
  if (data.weeklyLimit !== undefined) payload.weekly_limit = data.weeklyLimit

  const res = await apiFetch(`${API_BASE}/api/invites/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  })
  if (!res.ok) throw new Error(`Failed to update invite: ${res.status}`)
  const json = (await res.json()) as ApiEnvelope<Invite>
  if (!json.success) throw new Error(json.error || "Failed to update invite")
  return normalizeInvite((pickPayload(json) ?? {}) as Record<string, unknown>)
}

export type CreateInvitesBulkOptions = {
  /** Default `email` — each row must include an email. */
  inviteKind?: "email" | "open_link"
  /** Used to build absolute invite URLs in the API response (e.g. `window.location.origin`). */
  appOrigin?: string
  createdBy?: string
  createdByUid?: string
}

export async function createInvitesBulk(
  rows: Array<{ email: string; payRate?: number }>,
  role: MemberRole,
  projects: string[] = [],
  options: CreateInvitesBulkOptions = {},
): Promise<Invite[]> {
  const res = await apiFetch(`${API_BASE}/api/invites/bulk`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      rows,
      role,
      projects,
      inviteKind: options.inviteKind ?? "email",
      appOrigin: options.appOrigin,
      createdBy: options.createdBy,
      createdByUid: options.createdByUid,
    }),
  })
  const json = (await res.json()) as ApiEnvelope<Invite[]> & { error?: string; reason?: string; email?: string }
  if (!res.ok) throw new Error(json.error || `Failed to create invites in bulk: ${res.status}`)
  if (!json.success) throw new Error(json.error || "Failed to create invites in bulk")
  return (pickPayload(json) ?? []).map((invite) => normalizeInvite(invite as unknown as Record<string, unknown>))
}

export type OpenInviteLinkInput = {
  role: MemberRole
  projects: string[]
  payRate?: number
  appOrigin?: string
  createdBy?: string
  createdByUid?: string
}

export async function createOpenInviteLink(input: OpenInviteLinkInput): Promise<{ inviteUrl: string; token: string }> {
  const res = await apiFetch(`${API_BASE}/api/invites/open-link`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      role: input.role,
      projects: input.projects,
      payRate: input.payRate,
      appOrigin: input.appOrigin,
      createdBy: input.createdBy,
      createdByUid: input.createdByUid,
    }),
  })
  const json = (await res.json()) as ApiEnvelope<unknown> & { inviteUrl?: string; token?: string }
  if (!res.ok) throw new Error(json.error || `Failed to create open invite: ${res.status}`)
  if (!json.success) throw new Error(json.error || "Failed to create open invite")
  const inviteUrl = typeof json.inviteUrl === "string" ? json.inviteUrl : ""
  const token = typeof json.token === "string" ? json.token : ""
  if (!inviteUrl) throw new Error("Missing inviteUrl in response")
  return { inviteUrl, token }
}

export type ValidateAddEmailResult = {
  email: string
  ok: boolean
  reason: string
  message: string
}

/**
 * Returns whether each email can be invited or pre-provisioned (not already in Auth, not pending, not a member).
 */
export async function validateEmailsForAddMembers(
  emails: string[],
  options: { forOpenInviteLink?: boolean } = {},
): Promise<{ allOk: boolean; results: ValidateAddEmailResult[] }> {
  const res = await apiFetch(`${API_BASE}/api/members/validate-add`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ emails, forOpenInviteLink: options.forOpenInviteLink === true }),
  })
  const json = (await res.json()) as {
    success?: boolean
    error?: string
    allOk?: boolean
    results?: ValidateAddEmailResult[]
  }
  if (!res.ok || json.success !== true) {
    throw new Error(json.error || `Email check failed: ${res.status}`)
  }
  return {
    allOk: json.allOk === true,
    results: Array.isArray(json.results) ? json.results : [],
  }
}

export type ResolvePublicInviteResult = {
  inviteKind: string
  emailLocked: boolean
  email: string
  roleName: string
}

export async function resolvePublicInvite(token: string): Promise<ResolvePublicInviteResult> {
  const res = await apiFetch(`${API_BASE}/api/public/invites/${encodeURIComponent(token)}`, {}, { requireAuth: false })
  const json = (await res.json()) as { success?: boolean; error?: string; invite?: ResolvePublicInviteResult }
  if (!res.ok) throw new Error(json.error || `Invite lookup failed: ${res.status}`)
  if (!json.success || !json.invite) throw new Error(json.error || "Invalid invite")
  return json.invite
}

export async function registerViaInviteToken(
  token: string,
  body: { email: string; password: string },
): Promise<void> {
  const res = await apiFetch(
    `${API_BASE}/api/public/invites/${encodeURIComponent(token)}/register`,
    { method: "POST", body: JSON.stringify(body) },
    { requireAuth: false, json: true },
  )
  const json = (await res.json()) as { success?: boolean; error?: string }
  if (!res.ok) throw new Error(json.error || `Registration failed: ${res.status}`)
  if (!json.success) throw new Error(json.error || "Registration failed")
}

export type PreprovisionMemberInput = {
  name: string
  email: string
  role: MemberRole
  projects: string[]
  payRate?: number
  sendWelcomeEmail: boolean
  createdByUid?: string
}

export type PreprovisionMemberResult = {
  firebaseUid: string
  emailSent: boolean
  tempPassword?: string
}

export async function preprovisionMember(input: PreprovisionMemberInput): Promise<PreprovisionMemberResult> {
  const res = await apiFetch(`${API_BASE}/api/members/preprovision`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: input.name,
      email: input.email,
      role: input.role,
      projects: input.projects,
      payRate: input.payRate,
      sendWelcomeEmail: input.sendWelcomeEmail,
      createdByUid: input.createdByUid,
    }),
  })
  const json = (await res.json()) as Record<string, unknown>
  if (!res.ok || json.success !== true) {
    const err = typeof json.error === "string" ? json.error : `Pre-provision failed: ${res.status}`
    throw new Error(err)
  }
  return {
    firebaseUid: typeof json.firebaseUid === "string" ? json.firebaseUid : "",
    emailSent: json.emailSent === true,
    tempPassword: typeof json.tempPassword === "string" ? json.tempPassword : undefined,
  }
}

export async function acceptInvite(id: string, acceptedBy?: string): Promise<Invite> {
  const res = await apiFetch(`${API_BASE}/api/invites/${id}/accept`, {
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
  const res = await apiFetch(`${API_BASE}/api/invites/${id}`, { method: "DELETE" })
  if (!res.ok) throw new Error(`Failed to delete invite: ${res.status}`)
}
