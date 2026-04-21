import { getApiBaseUrl } from "./url"
import { extractApiError, fetchJsonWithRetry, type RequestOptions } from "./http"

const API_BASE = getApiBaseUrl()
type Envelope<T> = { success?: boolean; error?: string; data?: T }

function toTask(input: any): Task {
  return {
    id: input.id,
    projectId: input.projectId ?? input.project_id ?? "",
    title: input.title ?? "",
    description: input.description ?? "",
    status: input.status ?? "todo",
    orderIndex: Number(input.orderIndex ?? input.order_index ?? 0),
    assignedTo: input.assignedTo ?? input.assigned_to ?? "",
    dueDate: input.dueDate ?? input.due_date ?? null,
    createdAt: input.createdAt ?? input.created_at ?? "",
    createdBy: input.createdBy ?? input.created_by ?? "",
    updatedBy: input.updatedBy ?? input.updated_by ?? "",
  }
}

function toTaskPayload(input: CreateTaskInput | UpdateTaskInput): Record<string, unknown> {
  return {
    ...input,
    project_id: input.projectId,
    order_index: input.orderIndex,
    assigned_to: input.assignedTo,
    due_date: input.dueDate,
    created_by: (input as CreateTaskInput).createdBy,
    updated_by: (input as UpdateTaskInput).updatedBy,
  }
}

// Types
export interface Task {
  id: string
  projectId: string
  title: string
  description: string
  status: "todo" | "in_progress" | "done" | "backlog"
  orderIndex: number
  assignedTo: string
  dueDate: string | null
  createdAt: string
  createdBy: string
  updatedBy: string
  comments?: TaskComment[]
  attachments?: TaskAttachment[]
}

export interface TaskComment {
  id: string
  taskId: string
  body: string
  createdAt: string
  createdBy: string
  updatedBy: string
}

export interface TaskAttachment {
  id: string
  taskId: string
  fileUrl: string
  fileName: string
  uploadedAt: string
  uploadedBy: string
}

export interface CreateTaskInput {
  projectId: string
  title: string
  description?: string
  status?: string
  orderIndex?: number
  assignedTo?: string
  dueDate?: string | null
  createdBy?: string
}

export interface UpdateTaskInput {
  projectId?: string
  title?: string
  description?: string
  status?: string
  orderIndex?: number
  assignedTo?: string
  dueDate?: string | null
  updatedBy?: string
}

// API Functions
export async function getTasks(filters?: { projectId?: string; status?: string; assignedTo?: string }, options: RequestOptions = {}): Promise<Task[]> {
  const params = new URLSearchParams()
  if (filters?.projectId) params.append("project_id", filters.projectId)
  if (filters?.status) params.append("status", filters.status)
  if (filters?.assignedTo) params.append("assigned_to", filters.assignedTo)
  
  const query = params.toString() ? `?${params.toString()}` : ""
  const { res, json } = await fetchJsonWithRetry<Envelope<any[]>>(`${API_BASE}/api/tasks${query}`, {}, { ...options, retries: 1 })
  if (!res.ok) throw extractApiError(res.status, "Failed to fetch tasks", json)
  if (!json) throw new Error("Failed to parse tasks response")
  if (!json.success) throw new Error(json.error || "Failed to fetch tasks")
  return (json.data ?? []).map(toTask)
}

export async function getTask(id: string): Promise<Task> {
  const res = await fetch(`${API_BASE}/api/tasks/${id}`)
  if (!res.ok) throw new Error(`Failed to fetch task: ${res.status}`)
  const json = (await res.json()) as Envelope<any>
  if (!json.success) throw new Error(json.error || "Failed to fetch task")
  return toTask(json.data)
}

export async function createTask(data: CreateTaskInput): Promise<Task> {
  const payload = {
    projectId: data.projectId,
    title: data.title,
    description: data.description || "",
    status: data.status || "todo",
    orderIndex: data.orderIndex || 0,
    assignedTo: data.assignedTo || "",
    dueDate: data.dueDate,
    createdBy: data.createdBy || "",
  }
  
  const res = await fetch(`${API_BASE}/api/tasks`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(toTaskPayload(payload)),
  })
  if (!res.ok) throw new Error(`Failed to create task: ${res.status}`)
  const json = (await res.json()) as Envelope<any>
  if (!json.success) throw new Error(json.error || "Failed to create task")
  return toTask(json.data)
}

export async function updateTask(id: string, data: UpdateTaskInput): Promise<Task> {
  const res = await fetch(`${API_BASE}/api/tasks/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(toTaskPayload(data)),
  })
  if (!res.ok) throw new Error(`Failed to update task: ${res.status}`)
  const json = (await res.json()) as Envelope<any>
  if (!json.success) throw new Error(json.error || "Failed to update task")
  return toTask(json.data)
}

export async function deleteTask(id: string): Promise<void> {
  const res = await fetch(`${API_BASE}/api/tasks/${id}`, { method: "DELETE" })
  if (!res.ok) throw new Error(`Failed to delete task: ${res.status}`)
}

// Task Comments
export async function getTaskComments(taskId?: string): Promise<TaskComment[]> {
  const query = taskId ? `?task_id=${encodeURIComponent(taskId)}` : ""
  const res = await fetch(`${API_BASE}/api/task-comments${query}`)
  if (!res.ok) throw new Error(`Failed to fetch comments: ${res.status}`)
  const json = await res.json()
  if (!json.success) throw new Error(json.error || "Failed to fetch comments")
  return json.data
}

export async function createTaskComment(taskId: string, body: string, createdBy?: string): Promise<TaskComment> {
  const res = await fetch(`${API_BASE}/api/task-comments`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ taskId, body, createdBy }),
  })
  if (!res.ok) throw new Error(`Failed to create comment: ${res.status}`)
  const json = await res.json()
  if (!json.success) throw new Error(json.error || "Failed to create comment")
  return json.data
}

export async function updateTaskComment(id: string, body: string, updatedBy?: string): Promise<TaskComment> {
  const res = await fetch(`${API_BASE}/api/task-comments/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ body, updatedBy }),
  })
  if (!res.ok) throw new Error(`Failed to update comment: ${res.status}`)
  const json = await res.json()
  if (!json.success) throw new Error(json.error || "Failed to update comment")
  return json.data
}

export async function deleteTaskComment(id: string): Promise<void> {
  const res = await fetch(`${API_BASE}/api/task-comments/${id}`, { method: "DELETE" })
  if (!res.ok) throw new Error(`Failed to delete comment: ${res.status}`)
}

// Task Attachments
export async function getTaskAttachments(taskId?: string): Promise<TaskAttachment[]> {
  const query = taskId ? `?task_id=${encodeURIComponent(taskId)}` : ""
  const res = await fetch(`${API_BASE}/api/task-attachments${query}`)
  if (!res.ok) throw new Error(`Failed to fetch attachments: ${res.status}`)
  const json = await res.json()
  if (!json.success) throw new Error(json.error || "Failed to fetch attachments")
  return json.data
}

export async function createTaskAttachment(taskId: string, fileUrl: string, fileName: string, uploadedBy?: string): Promise<TaskAttachment> {
  const res = await fetch(`${API_BASE}/api/task-attachments`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ taskId, fileUrl, fileName, uploadedBy }),
  })
  if (!res.ok) throw new Error(`Failed to create attachment: ${res.status}`)
  const json = await res.json()
  if (!json.success) throw new Error(json.error || "Failed to create attachment")
  return json.data
}

export async function deleteTaskAttachment(id: string): Promise<void> {
  const res = await fetch(`${API_BASE}/api/task-attachments/${id}`, { method: "DELETE" })
  if (!res.ok) throw new Error(`Failed to delete attachment: ${res.status}`)
}
