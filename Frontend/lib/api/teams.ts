import { apiFetch } from "./http"
import { getApiBaseUrl } from "./url"

const API_BASE = getApiBaseUrl()

export interface Team {
  id: string
  name: string
  schedule_weekly_report?: boolean
  created_at?: string
  created_by?: string
  updated_by?: string
}

export interface TeamMember {
  id: string
  team_id: string
  member_id: string
  is_lead: boolean
  joined_at?: string
  assigned_by?: string
  updated_by?: string
  member_name?: string
  member_avatar?: string
  member_email?: string
  member_color?: string
}

function normalizeTeamMember(input: Record<string, unknown>): TeamMember {
  return {
    id: String(input.id ?? ""),
    team_id: String(input.team_id ?? input.teamId ?? ""),
    member_id: String(input.member_id ?? input.memberId ?? ""),
    is_lead: Boolean(input.is_lead ?? input.isLead),
    joined_at: input.joined_at != null ? String(input.joined_at) : undefined,
    assigned_by: input.assigned_by != null ? String(input.assigned_by) : undefined,
    updated_by: input.updated_by != null ? String(input.updated_by) : undefined,
    member_name:
      typeof input.member_name === "string"
        ? input.member_name
        : typeof input.memberName === "string"
          ? input.memberName
          : undefined,
    member_avatar:
      typeof input.member_avatar === "string"
        ? input.member_avatar
        : typeof input.memberAvatar === "string"
          ? input.memberAvatar
          : undefined,
    member_email:
      typeof input.member_email === "string"
        ? input.member_email
        : typeof input.memberEmail === "string"
          ? input.memberEmail
          : undefined,
    member_color:
      typeof input.member_color === "string"
        ? input.member_color
        : typeof input.memberColor === "string"
          ? input.memberColor
          : undefined,
  }
}

export interface TeamProject {
  id: string
  team_id: string
  project_id: string
  assigned_at?: string
  assigned_by?: string
  // Joined fields from projects
  project_name?: string
}

export interface CreateTeamPayload {
  name: string
  schedule_weekly_report?: boolean
}

export interface CreateTeamMemberPayload {
  team_id: string
  member_id: string
  is_lead?: boolean
}

export interface CreateTeamProjectPayload {
  team_id: string
  project_id: string
}

// Teams API
export async function getTeams(options: { fields?: string[] } = {}): Promise<Team[]> {
  const params = new URLSearchParams()
  const fields = options.fields ?? ["id", "name", "schedule_weekly_report", "created_at", "created_by", "updated_by"]
  if (fields.length) params.set("fields", fields.join(","))
  const query = params.toString() ? `?${params.toString()}` : ""
  const res = await apiFetch(`${API_BASE}/api/teams${query}`)
  if (!res.ok) throw new Error(`Failed to fetch teams: ${res.status}`)
  const data = await res.json()
  return data.data || []
}

export async function createTeam(payload: CreateTeamPayload): Promise<Team> {
  const res = await apiFetch(`${API_BASE}/api/teams`, { method: "POST", body: JSON.stringify(payload) }, { json: true })
  if (!res.ok) throw new Error(`Failed to create team: ${res.status}`)
  const data = await res.json()
  return data.data
}

export async function updateTeam(id: string, payload: Partial<CreateTeamPayload>): Promise<Team> {
  const res = await apiFetch(`${API_BASE}/api/teams/${id}`, { method: "PATCH", body: JSON.stringify(payload) }, { json: true })
  if (!res.ok) throw new Error(`Failed to update team: ${res.status}`)
  const data = await res.json()
  return data.data
}

export async function deleteTeam(id: string): Promise<void> {
  const res = await apiFetch(`${API_BASE}/api/teams/${id}`, { method: "DELETE" })
  if (!res.ok) throw new Error(`Failed to delete team: ${res.status}`)
}

// Team Members API
export async function getTeamMembers(teamId?: string): Promise<TeamMember[]> {
  const url = teamId
    ? `${API_BASE}/api/team-members?team_id=${encodeURIComponent(teamId)}`
    : `${API_BASE}/api/team-members`
  const res = await apiFetch(url)
  if (!res.ok) throw new Error(`Failed to fetch team members: ${res.status}`)
  const data = await res.json()
  const rows = Array.isArray(data.data) ? data.data : []
  return rows.map((row: Record<string, unknown>) => normalizeTeamMember(row))
}

export async function addTeamMember(payload: CreateTeamMemberPayload): Promise<TeamMember> {
  const res = await apiFetch(`${API_BASE}/api/team-members`, { method: "POST", body: JSON.stringify(payload) }, { json: true })
  if (!res.ok) throw new Error(`Failed to add team member: ${res.status}`)
  const data = await res.json()
  return data.data
}

export async function updateTeamMember(
  id: string,
  payload: Partial<Pick<TeamMember, "is_lead">>,
): Promise<TeamMember> {
  const res = await apiFetch(`${API_BASE}/api/team-members/${id}`, { method: "PATCH", body: JSON.stringify(payload) }, { json: true })
  if (!res.ok) throw new Error(`Failed to update team member: ${res.status}`)
  const data = await res.json()
  return data.data
}

export async function removeTeamMember(id: string): Promise<void> {
  const res = await apiFetch(`${API_BASE}/api/team-members/${id}`, { method: "DELETE" })
  if (!res.ok) throw new Error(`Failed to remove team member: ${res.status}`)
}

// Team Projects API
export async function getTeamProjects(teamId?: string): Promise<TeamProject[]> {
  const url = teamId
    ? `${API_BASE}/api/team-projects?team_id=${encodeURIComponent(teamId)}`
    : `${API_BASE}/api/team-projects`
  const res = await apiFetch(url)
  if (!res.ok) throw new Error(`Failed to fetch team projects: ${res.status}`)
  const data = await res.json()
  return data.data || []
}

export async function addTeamProject(payload: CreateTeamProjectPayload): Promise<TeamProject> {
  const res = await apiFetch(`${API_BASE}/api/team-projects`, { method: "POST", body: JSON.stringify(payload) }, { json: true })
  if (!res.ok) throw new Error(`Failed to add team project: ${res.status}`)
  const data = await res.json()
  return data.data
}

export async function removeTeamProject(id: string): Promise<void> {
  const res = await apiFetch(`${API_BASE}/api/team-projects/${id}`, { method: "DELETE" })
  if (!res.ok) throw new Error(`Failed to remove team project: ${res.status}`)
}
