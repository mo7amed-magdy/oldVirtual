import { getApiBaseUrl } from "./url"
import { extractApiError, fetchJsonWithRetry } from "./http"
import { getClients } from "./clients"
import {
  createProject,
  getProjects,
  type CreateProjectInput,
  type Project as ApiProject,
} from "./projects"

const API_BASE = getApiBaseUrl()
type Envelope<T> = { success?: boolean; error?: string; data?: T }

/** Payload mirroring the Desktop add-project form (all tabs). */
export interface CreateProjectFormPayload {
  name: string
  billable: boolean
  disableActivity: boolean
  allowProjectTracking: boolean
  disableIdleTime: boolean
  clientName: string
  teamIds: string[]
  managersNotes: string
  usersNotes: string
  viewersNotes: string
  hasBudget: boolean
  budgetType: string
  budgetBasedOn: string
  budgetTotal: string
  budgetResets: string
  budgetNotifyAt: string
  budgetWhoToNotify: string
  budgetStopTimersAt: string
  budgetStartDate: string
  budgetIncludeNonBillable: boolean
  budgetNotifyMembers: boolean
  memberLimitType: string
  memberLimitBasedOn: string
  memberLimitResets: string
  memberLimitStartDate: string
  memberLimitNotifyAt: string
  memberLimitNotifyMembers: boolean
  memberLimitMembers: string
  budgetSpent: number
}

export interface ProjectBudgetRow {
  id: string
  projectId: string
  type: string
  basedOn: string
  cost: number
  notifyProjectMembers: boolean
  notifyAtPct: number | null
  whoToNotify: string
  stopTimersWhenReached: boolean
  stopTimersAtPct: number | null
  resets: string
  startDate: string
  includeNonBillableTime: boolean
}

export interface ProjectMemberLimitRow {
  id: string
  projectId: string
  memberId: string | null
  type: string
  basedOn: string
  cost: number
  resets: string
  startDate: string
  notifyAtPct: number | null
  notifyProjectMembers: boolean
}

export interface TeamProjectLink {
  id: string
  teamId: string
  projectId: string
}

export interface ProjectMemberRow {
  id: string
  projectId: string
  memberId: string
  projectRole: string
}

function parseOptionalNumber(value: string): number | null {
  const trimmed = value.trim()
  if (!trimmed) return null
  const n = Number(trimmed)
  return Number.isFinite(n) ? n : null
}

async function resolveClientIdByName(name: string): Promise<string | undefined> {
  const trimmed = name.trim()
  if (!trimmed) return undefined
  const clients = await getClients()
  const match = clients.find((c) => c.name.toLowerCase() === trimmed.toLowerCase())
  return match?.id
}

async function linkClientToProject(clientId: string, projectId: string, assignedBy?: string): Promise<void> {
  const res = await fetch(`${API_BASE}/api/client-projects`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      client_id: clientId,
      project_id: projectId,
      assigned_by: assignedBy ?? "",
    }),
  })
  if (!res.ok) {
    const json = await res.json().catch(() => null)
    throw extractApiError(res.status, "Failed to link client to project", json)
  }
}

export async function getProjectBudgets(projectId?: string): Promise<ProjectBudgetRow[]> {
  const query = projectId ? `?project_id=${encodeURIComponent(projectId)}` : ""
  const { res, json } = await fetchJsonWithRetry<Envelope<Record<string, unknown>[]>>(
    `${API_BASE}/api/project-budgets${query}`,
    {},
    { retries: 1 },
  )
  if (!res.ok) throw extractApiError(res.status, "Failed to fetch project budgets", json)
  return (json?.data ?? []).map((row) => ({
    id: String(row.id ?? ""),
    projectId: String(row.project_id ?? row.projectId ?? ""),
    type: String(row.type ?? ""),
    basedOn: String(row.based_on ?? row.basedOn ?? ""),
    cost: Number(row.cost ?? 0),
    notifyProjectMembers: Boolean(row.notify_project_members ?? row.notifyProjectMembers),
    notifyAtPct:
      row.notify_at_pct != null
        ? Number(row.notify_at_pct)
        : row.notifyAtPct != null
          ? Number(row.notifyAtPct)
          : null,
    whoToNotify: String(row.who_to_notify ?? row.whoToNotify ?? ""),
    stopTimersWhenReached: Boolean(row.stop_timers_when_reached ?? row.stopTimersWhenReached),
    stopTimersAtPct:
      row.stop_timers_at_pct != null
        ? Number(row.stop_timers_at_pct)
        : row.stopTimersAtPct != null
          ? Number(row.stopTimersAtPct)
          : null,
    resets: String(row.resets ?? "Never"),
    startDate: String(row.start_date ?? row.startDate ?? ""),
    includeNonBillableTime: Boolean(
      row.include_non_billable_time ?? row.includeNonBillableTime ?? true,
    ),
  }))
}

export async function createProjectBudget(
  data: Omit<ProjectBudgetRow, "id"> & { createdBy?: string },
): Promise<ProjectBudgetRow> {
  const res = await fetch(`${API_BASE}/api/project-budgets`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      project_id: data.projectId,
      type: data.type,
      based_on: data.basedOn,
      cost: data.cost,
      notify_project_members: data.notifyProjectMembers,
      notify_at_pct: data.notifyAtPct,
      who_to_notify: data.whoToNotify,
      stop_timers_when_reached: data.stopTimersWhenReached,
      stop_timers_at_pct: data.stopTimersAtPct,
      resets: data.resets,
      start_date: data.startDate || undefined,
      include_non_billable_time: data.includeNonBillableTime,
      created_by: data.createdBy,
    }),
  })
  const json = (await res.json()) as Envelope<Record<string, unknown>>
  if (!res.ok) throw extractApiError(res.status, "Failed to create project budget", json)
  if (!json.success) throw new Error(json.error || "Failed to create project budget")
  const rows = await getProjectBudgets(data.projectId)
  return rows.find((r) => r.projectId === data.projectId) ?? rows[0]!
}

export async function getProjectMemberLimits(projectId?: string): Promise<ProjectMemberLimitRow[]> {
  const query = projectId ? `?project_id=${encodeURIComponent(projectId)}` : ""
  const { res, json } = await fetchJsonWithRetry<Envelope<Record<string, unknown>[]>>(
    `${API_BASE}/api/project-member-limits${query}`,
    {},
    { retries: 1 },
  )
  if (!res.ok) throw extractApiError(res.status, "Failed to fetch project member limits", json)
  return (json?.data ?? []).map((row) => ({
    id: String(row.id ?? ""),
    projectId: String(row.project_id ?? row.projectId ?? ""),
    memberId: row.member_id != null ? String(row.member_id) : row.memberId != null ? String(row.memberId) : null,
    type: String(row.type ?? ""),
    basedOn: String(row.based_on ?? row.basedOn ?? ""),
    cost: Number(row.cost ?? 0),
    resets: String(row.resets ?? "Never"),
    startDate: String(row.start_date ?? row.startDate ?? ""),
    notifyAtPct:
      row.notify_at_pct != null
        ? Number(row.notify_at_pct)
        : row.notifyAtPct != null
          ? Number(row.notifyAtPct)
          : null,
    notifyProjectMembers: Boolean(row.notify_project_members ?? row.notifyProjectMembers),
  }))
}

export async function createProjectMemberLimit(
  data: Omit<ProjectMemberLimitRow, "id"> & { createdBy?: string },
): Promise<void> {
  const res = await fetch(`${API_BASE}/api/project-member-limits`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      project_id: data.projectId,
      member_id: data.memberId || undefined,
      type: data.type,
      based_on: data.basedOn,
      cost: data.cost,
      resets: data.resets,
      start_date: data.startDate || undefined,
      notify_at_pct: data.notifyAtPct,
      notify_project_members: data.notifyProjectMembers,
      created_by: data.createdBy,
    }),
  })
  const json = (await res.json()) as Envelope<unknown>
  if (!res.ok) throw extractApiError(res.status, "Failed to create project member limit", json)
  if (!json.success) throw new Error(json.error || "Failed to create project member limit")
}

export async function getTeamProjectLinks(): Promise<TeamProjectLink[]> {
  const { res, json } = await fetchJsonWithRetry<Envelope<Record<string, unknown>[]>>(
    `${API_BASE}/api/team-projects`,
    {},
    { retries: 1 },
  )
  if (!res.ok) return []
  return (json?.data ?? []).map((row) => ({
    id: String(row.id ?? ""),
    teamId: String(row.team_id ?? row.teamId ?? ""),
    projectId: String(row.project_id ?? row.projectId ?? ""),
  }))
}

export async function getProjectMemberRows(): Promise<ProjectMemberRow[]> {
  const { res, json } = await fetchJsonWithRetry<Envelope<Record<string, unknown>[]>>(
    `${API_BASE}/api/project-members`,
    {},
    { retries: 1 },
  )
  if (!res.ok) return []
  return (json?.data ?? []).map((row) => ({
    id: String(row.id ?? ""),
    projectId: String(row.project_id ?? row.projectId ?? ""),
    memberId: String(row.member_id ?? row.memberId ?? ""),
    projectRole: String(row.project_role ?? row.projectRole ?? ""),
  }))
}

/** Creates project + budget, member limit, team links, and optional client link. */
export async function createProjectWithDetails(
  payload: CreateProjectFormPayload,
  userId?: string,
): Promise<ApiProject> {
  const clientId = await resolveClientIdByName(payload.clientName)

  const projectInput: CreateProjectInput = {
    name: payload.name,
    status: "active",
    billable: payload.billable,
    disableActivity: payload.disableActivity,
    allowProjectTracking: payload.allowProjectTracking,
    disableIdleTime: payload.disableIdleTime,
    clientId,
    managersNotes: payload.managersNotes.trim() || undefined,
    usersNotes: payload.usersNotes.trim() || undefined,
    viewersNotes: payload.viewersNotes.trim() || undefined,
    createdBy: userId,
  }

  const created = await createProject(projectInput)

  if (clientId) {
    await linkClientToProject(clientId, created.id, userId)
  }

  if (payload.hasBudget && payload.budgetType.trim() && payload.budgetBasedOn.trim()) {
    const total = parseOptionalNumber(payload.budgetTotal) ?? 0
    await createProjectBudget({
      projectId: created.id,
      type: payload.budgetType,
      basedOn: payload.budgetBasedOn,
      cost: total,
      notifyProjectMembers: payload.budgetNotifyMembers,
      notifyAtPct: parseOptionalNumber(payload.budgetNotifyAt),
      whoToNotify: payload.budgetWhoToNotify,
      stopTimersWhenReached: payload.hasBudget,
      stopTimersAtPct: parseOptionalNumber(payload.budgetStopTimersAt),
      resets: payload.budgetResets || "Never",
      startDate: payload.budgetStartDate,
      includeNonBillableTime: payload.budgetIncludeNonBillable,
      createdBy: userId,
    })
  }

  for (const teamId of payload.teamIds) {
    const res = await fetch(`${API_BASE}/api/team-projects`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        team_id: teamId,
        project_id: created.id,
        assigned_by: userId ?? "",
      }),
    })
    if (!res.ok) {
      const json = await res.json().catch(() => null)
      console.warn("team-projects link failed", extractApiError(res.status, "link failed", json))
    }
  }

  return created
}

export interface EnrichedProjectListContext {
  budgetsByProject: Map<string, ProjectBudgetRow>
  memberCountByProject: Map<string, number>
  memberLimitByProject: Map<string, number>
  teamNamesByProject: Map<string, string[]>
}

export async function loadProjectListContext(): Promise<EnrichedProjectListContext> {
  const [budgets, members, teamLinks, limits] = await Promise.all([
    getProjectBudgets().catch(() => [] as ProjectBudgetRow[]),
    getProjectMemberRows().catch(() => [] as ProjectMemberRow[]),
    getTeamProjectLinks().catch(() => [] as TeamProjectLink[]),
    getProjectMemberLimits().catch(() => [] as ProjectMemberLimitRow[]),
  ])

  const budgetsByProject = new Map<string, ProjectBudgetRow>()
  for (const b of budgets) {
    if (!budgetsByProject.has(b.projectId)) budgetsByProject.set(b.projectId, b)
  }

  const memberCountByProject = new Map<string, number>()
  for (const m of members) {
    memberCountByProject.set(m.projectId, (memberCountByProject.get(m.projectId) ?? 0) + 1)
  }

  let teamNameById = new Map<string, string>()
  try {
    const { getTeams } = await import("./teams")
    const teams = await getTeams()
    teamNameById = new Map(teams.map((t) => [t.id, t.name]))
  } catch {
    // teams may require auth
  }

  const teamNamesByProject = new Map<string, string[]>()
  for (const link of teamLinks) {
    const name = teamNameById.get(link.teamId) ?? link.teamId
    const list = teamNamesByProject.get(link.projectId) ?? []
    if (!list.includes(name)) list.push(name)
    teamNamesByProject.set(link.projectId, list)
  }

  const memberLimitByProject = new Map<string, number>()
  for (const limit of limits) {
    if (limit.cost > 0) memberLimitByProject.set(limit.projectId, limit.cost)
  }

  return { budgetsByProject, memberCountByProject, memberLimitByProject, teamNamesByProject }
}

export async function fetchEnrichedProjects(): Promise<{
  projects: ApiProject[]
  context: EnrichedProjectListContext
}> {
  const [projects, context] = await Promise.all([getProjects(), loadProjectListContext()])
  return { projects, context }
}
