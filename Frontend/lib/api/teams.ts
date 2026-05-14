import { getApiBaseUrl } from "./url"
import { getFirebaseAuth } from "@/lib/firebase/config"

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
  // Joined fields from members
  member_name?: string
  member_avatar?: string
  member_color?: string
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

async function getAuthToken(): Promise<string | null> {
  const auth = getFirebaseAuth()
  const user = auth.currentUser
  if (!user) return null
  return user.getIdToken()
}

// Teams API
export async function getTeams(): Promise<Team[]> {
  const token = await getAuthToken()
  if (!token) throw new Error("Not authenticated")

  const res = await fetch(`${API_BASE}/api/teams`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  if (!res.ok) throw new Error(`Failed to fetch teams: ${res.status}`)
  const data = await res.json()
  return data.data || []
}

export async function createTeam(payload: CreateTeamPayload): Promise<Team> {
  const token = await getAuthToken()
  if (!token) throw new Error("Not authenticated")

  const res = await fetch(`${API_BASE}/api/teams`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  })
  if (!res.ok) throw new Error(`Failed to create team: ${res.status}`)
  const data = await res.json()
  return data.data
}

export async function updateTeam(id: string, payload: Partial<CreateTeamPayload>): Promise<Team> {
  const token = await getAuthToken()
  if (!token) throw new Error("Not authenticated")

  const res = await fetch(`${API_BASE}/api/teams/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  })
  if (!res.ok) throw new Error(`Failed to update team: ${res.status}`)
  const data = await res.json()
  return data.data
}

export async function deleteTeam(id: string): Promise<void> {
  const token = await getAuthToken()
  if (!token) throw new Error("Not authenticated")

  const res = await fetch(`${API_BASE}/api/teams/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  })
  if (!res.ok) throw new Error(`Failed to delete team: ${res.status}`)
}

// Team Members API
export async function getTeamMembers(teamId?: string): Promise<TeamMember[]> {
  const token = await getAuthToken()
  if (!token) throw new Error("Not authenticated")

  const url = teamId ? `${API_BASE}/api/team-members?teamId=${teamId}` : `${API_BASE}/api/team-members`
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
  })
  if (!res.ok) throw new Error(`Failed to fetch team members: ${res.status}`)
  const data = await res.json()
  return data.data || []
}

export async function addTeamMember(payload: CreateTeamMemberPayload): Promise<TeamMember> {
  const token = await getAuthToken()
  if (!token) throw new Error("Not authenticated")

  const res = await fetch(`${API_BASE}/api/team-members`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  })
  if (!res.ok) throw new Error(`Failed to add team member: ${res.status}`)
  const data = await res.json()
  return data.data
}

export async function removeTeamMember(id: string): Promise<void> {
  const token = await getAuthToken()
  if (!token) throw new Error("Not authenticated")

  const res = await fetch(`${API_BASE}/api/team-members/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  })
  if (!res.ok) throw new Error(`Failed to remove team member: ${res.status}`)
}

// Team Projects API
export async function getTeamProjects(teamId?: string): Promise<TeamProject[]> {
  const token = await getAuthToken()
  if (!token) throw new Error("Not authenticated")

  const url = teamId ? `${API_BASE}/api/team-projects?teamId=${teamId}` : `${API_BASE}/api/team-projects`
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
  })
  if (!res.ok) throw new Error(`Failed to fetch team projects: ${res.status}`)
  const data = await res.json()
  return data.data || []
}

export async function addTeamProject(payload: CreateTeamProjectPayload): Promise<TeamProject> {
  const token = await getAuthToken()
  if (!token) throw new Error("Not authenticated")

  const res = await fetch(`${API_BASE}/api/team-projects`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  })
  if (!res.ok) throw new Error(`Failed to add team project: ${res.status}`)
  const data = await res.json()
  return data.data
}

export async function removeTeamProject(id: string): Promise<void> {
  const token = await getAuthToken()
  if (!token) throw new Error("Not authenticated")

  const res = await fetch(`${API_BASE}/api/team-projects/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  })
  if (!res.ok) throw new Error(`Failed to remove team project: ${res.status}`)
}
