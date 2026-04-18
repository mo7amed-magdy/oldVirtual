import { getApiBaseUrl } from "@/lib/api/url"

export interface FirebaseProject {
  id: string
  name: string
  color: string
  status: "active" | "archived"
  teams: string[]
  members: number
  memberLimit: number | null
  todos: { done: number; total: number }
  budget: { spent: number; total: number | null; currency: string } | null
  createdAt: number
}

async function parseJsonOrThrow(res: Response): Promise<unknown> {
  const text = await res.text()
  let body: unknown
  try {
    body = text ? JSON.parse(text) : {}
  } catch {
    body = { raw: text }
  }
  if (!res.ok) {
    const message =
      typeof body === "object" && body !== null && "error" in body
        ? String((body as { error: unknown }).error)
        : res.statusText
    throw new Error(message || `Request failed (${res.status})`)
  }
  return body
}

export async function getProjects(): Promise<FirebaseProject[]> {
  const res = await fetch(`${getApiBaseUrl()}/api/projects`)
  const body = (await parseJsonOrThrow(res)) as { projects?: FirebaseProject[] }
  return body.projects ?? []
}

export async function addProject(
  project: Omit<FirebaseProject, "id" | "createdAt">,
): Promise<string> {
  const res = await fetch(`${getApiBaseUrl()}/api/projects`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(project),
  })
  const body = (await parseJsonOrThrow(res)) as { id?: string }
  if (!body.id) {
    throw new Error("Invalid response: missing project id")
  }
  return body.id
}

export async function updateProject(id: string, data: Partial<FirebaseProject>): Promise<void> {
  const res = await fetch(`${getApiBaseUrl()}/api/projects/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  })
  await parseJsonOrThrow(res)
}

export async function deleteProject(id: string): Promise<void> {
  const res = await fetch(`${getApiBaseUrl()}/api/projects/${encodeURIComponent(id)}`, {
    method: "DELETE",
  })
  await parseJsonOrThrow(res)
}
