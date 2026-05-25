export const ALL_PROJECT_COLS = [
  { key: "teams", label: "Teams" },
  { key: "members", label: "Members" },
  { key: "todos", label: "To-dos" },
  { key: "budget", label: "Budget" },
  { key: "member_limits", label: "Member limits" },
] as const

export const DEFAULT_PROJECT_COL_ORDER = ALL_PROJECT_COLS.map((c) => c.key)

export const DEFAULT_ENABLED_PROJECT_COLS = new Set<string>(DEFAULT_PROJECT_COL_ORDER)

export const PROJECT_COL_AUTO_HIDE_PRIORITY = [
  "member_limits",
  "budget",
  "todos",
  "members",
  "teams",
] as const

export const PROJECT_COL_MIN_WIDTH: Record<string, number> = {
  teams: 120,
  members: 96,
  todos: 96,
  budget: 140,
  member_limits: 120,
}

/** Default rows per page on compact layouts; larger breakpoints allow more. */
export const PROJECTS_TABLE_ROWS_COMPACT_MAX = 5

/** Upper bound on visible project rows by viewport (also capped by available table height). */
export const PROJECTS_TABLE_ROW_CAP_BY_BREAKPOINT = [
  { minWidth: 1536, maxRows: 12 },
  { minWidth: 1280, maxRows: 10 },
  { minWidth: 1024, maxRows: 8 },
  { minWidth: 0, maxRows: PROJECTS_TABLE_ROWS_COMPACT_MAX },
] as const
