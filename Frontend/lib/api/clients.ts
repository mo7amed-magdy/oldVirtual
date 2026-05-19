import { getApiBaseUrl } from "./url"

const API_BASE = getApiBaseUrl()

interface ApiClientProject {
  id: string
  clientId: string
  projectId: string
}

// Types
export interface Client {
  id: string
  status: "active" | "archived"
  name: string
  address: string
  phone: string
  email: string
  clientMember: string
  projects: string[]
  budget: ClientBudget | null
  invoicing: ClientInvoicing
}

export interface ClientBudget {
  type: "hourly" | "fixed" | "retainer" | "none"
  basedOn: "per_person" | "per_project" | "total"
  cost: number
  notifyAt: number
  resets: "monthly" | "quarterly" | "yearly" | "never"
  startDate: string
}

export interface ClientInvoicing {
  custom: boolean
  notes: string
  netTerms: number
  taxRate: number
  autoInvoicing: boolean
  autoAmountBasis: "hourly" | "fixed"
  autoFixedAmount: number
  autoFrequency: "weekly" | "biweekly" | "monthly"
  autoDelaySending: number
  autoReminderDays: number
  autoLineItems: string
  autoIncludeNonBillable: boolean
  autoIncludeExpenses: boolean
}

export interface ApiClient {
  id: string
  memberId: string
  name: string
  streetAddress: string
  city: string
  state: string
  zip: string
  country: string
  phoneNumber: string
  emailAddresses: string
  createdAt: string
  updatedAt: string
  createdBy: string
  updatedBy: string
}

export interface ApiClientBudget {
  id: string
  clientId: string
  type: string
  basedOn: string
  cost: number
  notifyAtPct: number
  resets: string
  startDate: string
  createdAt: string
  updatedAt: string
}

export interface ApiClientInvoicing {
  id: string
  clientId: string
  customForClient: boolean
  notes: string
  netTermsDays: number
  taxRate: number
  autoInvoicing: boolean
  autoInvoiceAmountBasedOn: string
  autoFixedAmount: number
  autoInvoiceFrequency: string
  autoInvoiceDelayDays: number
  autoInvoiceReminderDays: number
  autoInvoiceLineItems: string
  includeNonBillableTime: boolean
  includeExpenses: boolean
}

async function getClientProjectLinks(): Promise<ApiClientProject[]> {
  const res = await fetch(`${API_BASE}/api/client-projects`)
  if (!res.ok) return []
  const json = await res.json()
  if (!json.success) return []
  return (json.data ?? []).map((row: Record<string, unknown>) => ({
    id: String(row.id ?? ""),
    clientId: String(row.clientId ?? row.client_id ?? ""),
    projectId: String(row.projectId ?? row.project_id ?? ""),
  }))
}

async function linkClientProjects(clientId: string, projectIds: string[], assignedBy?: string): Promise<void> {
  await Promise.all(
    projectIds.map((projectId) =>
      fetch(`${API_BASE}/api/client-projects`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          client_id: clientId,
          project_id: projectId,
          assigned_by: assignedBy ?? "",
        }),
      }),
    ),
  )
}

// API Functions
export async function getClients(): Promise<Client[]> {
  const res = await fetch(`${API_BASE}/api/clients`)
  if (!res.ok) throw new Error(`Failed to fetch clients: ${res.status}`)
  const json = await res.json()
  if (!json.success) throw new Error(json.error || "Failed to fetch clients")

  const clients = json.data
  const [budgets, projectLinks] = await Promise.all([getClientBudgets(), getClientProjectLinks()])
  const invoicingMap = new Map<string, ApiClientInvoicing>()

  for (const client of clients) {
    try {
      const invoicing = await getClientInvoicing(client.id)
      if (invoicing) invoicingMap.set(client.id, invoicing)
    } catch {
      // Ignore invoicing errors
    }
  }

  return clients.map((apiClient: ApiClient) => {
    const projectIds = projectLinks
      .filter((link) => link.clientId === apiClient.id)
      .map((link) => link.projectId)
    return mapApiClientToClient(
      apiClient,
      budgets,
      invoicingMap.get(apiClient.id),
      projectIds,
    )
  })
}

export async function getClient(id: string): Promise<Client> {
  const res = await fetch(`${API_BASE}/api/clients/${id}`)
  if (!res.ok) throw new Error(`Failed to fetch client: ${res.status}`)
  const json = await res.json()
  if (!json.success) throw new Error(json.error || "Failed to fetch client")
  
  const budgets = await getClientBudgets(id)
  const invoicing = await getClientInvoicing(id)
  
  const projectLinks = await getClientProjectLinks()
  const projectIds = projectLinks.filter((l) => l.clientId === id).map((l) => l.projectId)
  return mapApiClientToClient(json.data, budgets, invoicing, projectIds)
}

export async function createClient(data: Partial<Client>, userId?: string): Promise<Client> {
  const payload = {
    name: data.name || "",
    memberId: data.clientMember || "",
    streetAddress: data.address?.split(",")[0] || "",
    city: "",
    state: "",
    zip: "",
    country: "",
    phoneNumber: data.phone || "",
    emailAddresses: data.email || "",
    createdBy: userId || "",
  }
  const res = await fetch(`${API_BASE}/api/clients`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  })
  if (!res.ok) throw new Error(`Failed to create client: ${res.status}`)
  const json = await res.json()
  if (!json.success) throw new Error(json.error || "Failed to create client")
  return mapApiClientToClient(json.data, [], null, data.projects ?? [])
}

/** Creates client row plus optional budget, invoicing, and project links. */
export async function createClientWithDetails(
  data: Omit<Client, "id" | "status">,
  userId?: string,
): Promise<Client> {
  const created = await createClient(data, userId)

  if (data.budget && data.budget.type !== "none") {
    await createClientBudget({
      clientId: created.id,
      type: data.budget.type,
      basedOn: data.budget.basedOn,
      cost: data.budget.cost,
      notifyAtPct: data.budget.notifyAt,
      resets: data.budget.resets,
      startDate: data.budget.startDate || undefined,
    } as Partial<ApiClientBudget>, userId)
  }

  if (data.invoicing.custom || data.invoicing.autoInvoicing) {
    await createClientInvoicing({
      clientId: created.id,
      customForClient: data.invoicing.custom,
      notes: data.invoicing.notes,
      netTermsDays: data.invoicing.netTerms,
      taxRate: data.invoicing.taxRate,
      autoInvoicing: data.invoicing.autoInvoicing,
      autoInvoiceAmountBasedOn: data.invoicing.autoAmountBasis,
      autoFixedAmount: data.invoicing.autoFixedAmount,
      autoInvoiceFrequency: data.invoicing.autoFrequency,
      autoInvoiceDelayDays: data.invoicing.autoDelaySending,
      autoInvoiceReminderDays: data.invoicing.autoReminderDays,
      autoInvoiceLineItems: data.invoicing.autoLineItems,
      includeNonBillableTime: data.invoicing.autoIncludeNonBillable,
      includeExpenses: data.invoicing.autoIncludeExpenses,
    } as Partial<ApiClientInvoicing>, userId)
  }

  if (data.projects.length > 0) {
    await linkClientProjects(created.id, data.projects, userId)
  }

  return getClient(created.id)
}

export async function updateClient(id: string, data: Partial<Client>, userId?: string): Promise<Client> {
  const payload: Record<string, unknown> = { updatedBy: userId || "" }
  if (data.name !== undefined) payload.name = data.name
  if (data.clientMember !== undefined) payload.memberId = data.clientMember
  if (data.phone !== undefined) payload.phoneNumber = data.phone
  if (data.email !== undefined) payload.emailAddresses = data.email
  if (data.address !== undefined) payload.streetAddress = data.address.split(",")[0]
  if (data.status !== undefined) payload.status = data.status
  
  const res = await fetch(`${API_BASE}/api/clients/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  })
  if (!res.ok) throw new Error(`Failed to update client: ${res.status}`)
  const json = await res.json()
  if (!json.success) throw new Error(json.error || "Failed to update client")
  
  const budgets = await getClientBudgets(id)
  const invoicing = await getClientInvoicing(id)
  
  return mapApiClientToClient(json.data, budgets, invoicing)
}

export async function deleteClient(id: string): Promise<void> {
  const res = await fetch(`${API_BASE}/api/clients/${id}`, { method: "DELETE" })
  if (!res.ok) throw new Error(`Failed to delete client: ${res.status}`)
}

export async function getClientBudgets(clientId?: string): Promise<ApiClientBudget[]> {
  const query = clientId ? `?client_id=${encodeURIComponent(clientId)}` : ""
  const res = await fetch(`${API_BASE}/api/client-budgets${query}`)
  if (!res.ok) throw new Error(`Failed to fetch budgets: ${res.status}`)
  const json = await res.json()
  if (!json.success) throw new Error(json.error || "Failed to fetch budgets")
  return json.data
}

export async function createClientBudget(data: Partial<ApiClientBudget>, userId?: string): Promise<ApiClientBudget> {
  const res = await fetch(`${API_BASE}/api/client-budgets`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...data, createdBy: userId }),
  })
  if (!res.ok) throw new Error(`Failed to create budget: ${res.status}`)
  const json = await res.json()
  if (!json.success) throw new Error(json.error || "Failed to create budget")
  return json.data
}

export async function updateClientBudget(id: string, data: Partial<ApiClientBudget>, userId?: string): Promise<ApiClientBudget> {
  const res = await fetch(`${API_BASE}/api/client-budgets/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...data, updatedBy: userId }),
  })
  if (!res.ok) throw new Error(`Failed to update budget: ${res.status}`)
  const json = await res.json()
  if (!json.success) throw new Error(json.error || "Failed to update budget")
  return json.data
}

export async function deleteClientBudget(id: string): Promise<void> {
  const res = await fetch(`${API_BASE}/api/client-budgets/${id}`, { method: "DELETE" })
  if (!res.ok) throw new Error(`Failed to delete budget: ${res.status}`)
}

export async function getClientInvoicing(clientId?: string): Promise<ApiClientInvoicing | null> {
  const query = clientId ? `?client_id=${encodeURIComponent(clientId)}` : ""
  const res = await fetch(`${API_BASE}/api/client-invoicing${query}`)
  if (res.status === 404) return null
  if (!res.ok) throw new Error(`Failed to fetch invoicing: ${res.status}`)
  const json = await res.json()
  if (!json.success) throw new Error(json.error || "Failed to fetch invoicing")
  return json.data
}

export async function createClientInvoicing(data: Partial<ApiClientInvoicing>, userId?: string): Promise<ApiClientInvoicing> {
  const res = await fetch(`${API_BASE}/api/client-invoicing`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...data, createdBy: userId }),
  })
  if (!res.ok) throw new Error(`Failed to create invoicing: ${res.status}`)
  const json = await res.json()
  if (!json.success) throw new Error(json.error || "Failed to create invoicing")
  return json.data
}

export async function updateClientInvoicing(id: string, data: Partial<ApiClientInvoicing>, userId?: string): Promise<ApiClientInvoicing> {
  const res = await fetch(`${API_BASE}/api/client-invoicing/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...data, updatedBy: userId }),
  })
  if (!res.ok) throw new Error(`Failed to update invoicing: ${res.status}`)
  const json = await res.json()
  if (!json.success) throw new Error(json.error || "Failed to update invoicing")
  return json.data
}

// Mappers
function mapApiClientToClient(
  apiClient: ApiClient,
  budgets: ApiClientBudget[] = [],
  invoicing: ApiClientInvoicing | null = null,
  projectIds: string[] = [],
): Client {
  const clientBudget = budgets.find(b => b.clientId === apiClient.id)
  
  return {
    id: apiClient.id,
    status: (apiClient as any).status === "archived" ? "archived" : "active",
    name: apiClient.name,
    address: [apiClient.streetAddress, apiClient.city, apiClient.state, apiClient.zip, apiClient.country]
      .filter(Boolean)
      .join(", ") || "",
    phone: apiClient.phoneNumber,
    email: apiClient.emailAddresses,
    clientMember: apiClient.memberId,
    projects: projectIds,
    budget: clientBudget ? {
      type: clientBudget.type as "hourly" | "fixed" | "retainer" | "none",
      basedOn: clientBudget.basedOn as "per_person" | "per_project" | "total",
      cost: clientBudget.cost,
      notifyAt: clientBudget.notifyAtPct,
      resets: clientBudget.resets as "monthly" | "quarterly" | "yearly" | "never",
      startDate: clientBudget.startDate,
    } : null,
    invoicing: invoicing ? {
      custom: invoicing.customForClient,
      notes: invoicing.notes,
      netTerms: invoicing.netTermsDays,
      taxRate: invoicing.taxRate,
      autoInvoicing: invoicing.autoInvoicing,
      autoAmountBasis: invoicing.autoInvoiceAmountBasedOn as "hourly" | "fixed",
      autoFixedAmount: 0,
      autoFrequency: invoicing.autoInvoiceFrequency as "weekly" | "biweekly" | "monthly",
      autoDelaySending: invoicing.autoInvoiceDelayDays,
      autoReminderDays: invoicing.autoInvoiceReminderDays,
      autoLineItems: invoicing.autoInvoiceLineItems,
      autoIncludeNonBillable: invoicing.includeNonBillableTime,
      autoIncludeExpenses: invoicing.includeExpenses,
    } : {
      custom: false,
      notes: "",
      netTerms: 30,
      taxRate: 0,
      autoInvoicing: false,
      autoAmountBasis: "hourly",
      autoFixedAmount: 0,
      autoFrequency: "monthly",
      autoDelaySending: 0,
      autoReminderDays: 7,
      autoLineItems: "detailed_project_user_date",
      autoIncludeNonBillable: false,
      autoIncludeExpenses: false,
    },
  }
}
