export const ALL_CLIENT_COLS = [
  { key: "budget", label: "Budget" },
  { key: "auto_invoicing", label: "Auto-invoicing" },
  { key: "projects", label: "Projects" },
] as const

export const DEFAULT_CLIENT_COL_ORDER = ALL_CLIENT_COLS.map((c) => c.key)

export const DEFAULT_ENABLED_CLIENT_COLS = new Set<string>(DEFAULT_CLIENT_COL_ORDER)

export const CLIENT_COL_AUTO_HIDE_PRIORITY = [
  "projects",
  "auto_invoicing",
  "budget",
] as const

export const CLIENT_COL_MIN_WIDTH: Record<string, number> = {
  budget: 120,
  auto_invoicing: 140,
  projects: 160,
}
