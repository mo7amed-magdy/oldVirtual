export const PROJECTS = [
  "Frontend Architecture", "API Development", "UI/UX Design System",
  "Mobile App", "Backend Services", "Data Pipeline",
] as const

export const BUDGET_TYPES = [
  { value: "hourly", label: "Hourly rate" },
  { value: "fixed", label: "Fixed price" },
  { value: "retainer", label: "Retainer" },
  { value: "none", label: "No budget" },
] as const

export const BUDGET_BASES = [
  { value: "per_person", label: "Per person" },
  { value: "per_project", label: "Per project" },
  { value: "total", label: "Total" },
] as const

export const BUDGET_RESETS = [
  { value: "monthly", label: "Monthly" },
  { value: "quarterly", label: "Quarterly" },
  { value: "yearly", label: "Yearly" },
  { value: "never", label: "Never" },
] as const

export const MODAL_TABS = ["General", "Contact info", "Projects", "Budget", "Invoicing"] as const
export type ModalTab = typeof MODAL_TABS[number]
