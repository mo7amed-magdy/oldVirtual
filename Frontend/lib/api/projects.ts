import { getApiBaseUrl } from "./url"
import { extractApiError, fetchJsonWithRetry, type RequestOptions } from "./http"

const API_BASE = getApiBaseUrl()
type Envelope<T> = { success?: boolean; error?: string; data?: T }

function toProject(input: any): Project {
  return {
    id: input.id,
    name: input.name ?? "",
    description: input.description ?? "",
    clientId: input.clientId ?? input.client_id ?? "",
    status: input.status ?? "active",
    billable: Boolean(input.billable),
    billableType: input.billableType ?? input.billable_type ?? "hourly",
    billableRate: Number(input.billableRate ?? input.billable_rate ?? 0),
    access: input.access ?? "everyone",
    managerId: input.managerId ?? input.manager_id ?? "",
    code: input.code ?? "",
    startDate: input.startDate ?? input.start_date ?? "",
    endDate: input.endDate ?? input.end_date ?? null,
    createdAt: input.createdAt ?? input.created_at ?? "",
    createdBy: input.createdBy ?? input.created_by ?? "",
    updatedBy: input.updatedBy ?? input.updated_by ?? "",
  }
}

function toProjectPayload(input: CreateProjectInput | UpdateProjectInput): Record<string, unknown> {
  return {
    ...input,
    client_id: input.clientId,
    billable_type: input.billableType,
    billable_rate: input.billableRate,
    manager_id: input.managerId,
    start_date: input.startDate,
    end_date: input.endDate,
    created_by: (input as CreateProjectInput).createdBy,
    updated_by: (input as UpdateProjectInput).updatedBy,
  }
}

// Types
export interface Project {
  id: string
  name: string
  description: string
  clientId: string
  status: "active" | "archived" | "completed"
  billable: boolean
  billableType: "hourly" | "fixed"
  billableRate: number
  access: "everyone" | "specific"
  managerId: string
  code: string
  startDate: string
  endDate: string | null
  createdAt: string
  createdBy: string
  updatedBy: string
}

export interface ProjectMember {
  id: string
  projectId: string
  memberId: string
  addedAt: string
  addedBy: string
}

export interface CreateProjectInput {
  name: string
  description?: string
  clientId?: string
  status?: string
  billable?: boolean
  billableType?: string
  billableRate?: number
  access?: string
  managerId?: string
  code?: string
  startDate?: string
  endDate?: string | null
  createdBy?: string
}

export interface UpdateProjectInput {
  name?: string
  description?: string
  clientId?: string
  status?: string
  billable?: boolean
  billableType?: string
  billableRate?: number
  access?: string
  managerId?: string
  code?: string
  startDate?: string
  endDate?: string | null
  updatedBy?: string
}

// API Functions
export async function getProjects(options: RequestOptions = {}): Promise<Project[]> {
  const { res, json } = await fetchJsonWithRetry<Envelope<any[]>>(`${API_BASE}/api/projects`, {}, { ...options, retries: 1 })
  if (!res.ok) throw extractApiError(res.status, "Failed to fetch projects", json)
  if (!json) throw new Error("Failed to parse projects response")
  if (!json.success) throw new Error(json.error || "Failed to fetch projects")
  return (json.data ?? []).map(toProject)
}

export async function getProject(id: string): Promise<Project> {
  const res = await fetch(`${API_BASE}/api/projects/${id}`)
  if (!res.ok) throw new Error(`Failed to fetch project: ${res.status}`)
  const json = (await res.json()) as Envelope<any>
  if (!json.success) throw new Error(json.error || "Failed to fetch project")
  return toProject(json.data)
}

export async function createProject(data: CreateProjectInput): Promise<Project> {
  const res = await fetch(`${API_BASE}/api/projects`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(toProjectPayload(data)),
  })
  if (!res.ok) throw new Error(`Failed to create project: ${res.status}`)
  const json = (await res.json()) as Envelope<any>
  if (!json.success) throw new Error(json.error || "Failed to create project")
  return toProject(json.data)
}

export async function updateProject(id: string, data: UpdateProjectInput): Promise<Project> {
  const res = await fetch(`${API_BASE}/api/projects/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(toProjectPayload(data)),
  })
  if (!res.ok) throw new Error(`Failed to update project: ${res.status}`)
  const json = (await res.json()) as Envelope<any>
  if (!json.success) throw new Error(json.error || "Failed to update project")
  return toProject(json.data)
}

export async function deleteProject(id: string): Promise<void> {
  const res = await fetch(`${API_BASE}/api/projects/${id}`, { method: "DELETE" })
  if (!res.ok) throw new Error(`Failed to delete project: ${res.status}`)
}

// Project Members
export async function getProjectMembers(projectId?: string): Promise<ProjectMember[]> {
  const query = projectId ? `?project_id=${encodeURIComponent(projectId)}` : ""
  const res = await fetch(`${API_BASE}/api/project-members${query}`)
  if (!res.ok) throw new Error(`Failed to fetch project members: ${res.status}`)
  const json = await res.json()
  if (!json.success) throw new Error(json.error || "Failed to fetch project members")
  return json.data
}

export async function addProjectMember(projectId: string, memberId: string, addedBy?: string): Promise<ProjectMember> {
  const res = await fetch(`${API_BASE}/api/project-members`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ projectId, memberId, addedBy }),
  })
  if (!res.ok) throw new Error(`Failed to add project member: ${res.status}`)
  const json = await res.json()
  if (!json.success) throw new Error(json.error || "Failed to add project member")
  return json.data
}

export async function removeProjectMember(id: string): Promise<void> {
  const res = await fetch(`${API_BASE}/api/project-members/${id}`, { method: "DELETE" })
  if (!res.ok) throw new Error(`Failed to remove project member: ${res.status}`)
}
