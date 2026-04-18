//constants/settings/billing/plans.ts
export const FREE_FEATURES = [
  "Time tracking",
  "Timesheets",
  "Activity levels",
  "Clients & Invoices",
  "Limited screenshots",
  "Limited reports",
  "Limited payments",
  "Limited support SLA",
]

export const CYCLE_OPTIONS: { k: "monthly" | "quarterly" | "yearly"; label: string; badge?: string }[] = [
  { k: "monthly",   label: "Monthly" },
  { k: "quarterly", label: "Quarterly", badge: "Save 15%" },
  { k: "yearly",    label: "Yearly",    badge: "Save 30%" },
]
