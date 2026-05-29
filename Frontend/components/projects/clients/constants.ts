import type { BudgetBase, BudgetReset, BudgetType } from "./types"

export const BUDGET_TYPES: { value: BudgetType; label: string }[] = [
  { value: "hourly", label: "Hourly rate" },
  { value: "fixed", label: "Fixed price" },
  { value: "retainer", label: "Retainer" },
  { value: "none", label: "No budget" },
]

export const BUDGET_BASES: { value: BudgetBase; label: string }[] = [
  { value: "per_person", label: "Per person" },
  { value: "per_project", label: "Per project" },
  { value: "total", label: "Total" },
]

export const BUDGET_RESETS: { value: BudgetReset; label: string }[] = [
  { value: "monthly", label: "Monthly" },
  { value: "quarterly", label: "Quarterly" },
  { value: "yearly", label: "Yearly" },
  { value: "never", label: "Never" },
]

export const LINE_ITEM_GROUPS = [
  {
    group: "Detailed by project",
    items: [
      { value: "detailed_project_user_date", label: "By user, project, and date", example: "Jon Doe · Development (Thu, Jan 1, 2026)" },
      { value: "detailed_project_date", label: "By project and date", example: "Development (Thu, Jan 1, 2026)" },
      { value: "detailed_project_user", label: "By user and project", example: "Jon Doe · Development (Jan 1 – Jan 8, 2026)" },
    ],
  },
  {
    group: "Detailed by to-do",
    items: [
      { value: "detailed_todo_user_date", label: "By user, to-do, and date", example: "Jon Doe · Upgrade database (Thu, Jan 1, 2026)" },
      { value: "detailed_todo_date", label: "By to-do and date", example: "Upgrade database (Thu, Jan 1, 2026)" },
      { value: "detailed_todo_user", label: "By user and to-do", example: "Jon Doe · Upgrade database (Jan 1 – Jan 8, 2026)" },
    ],
  },
  {
    group: "Summary",
    items: [
      { value: "summary_user_date", label: "By user and date", example: "Jon Doe (Thu, Jan 1, 2026)" },
      { value: "summary_user", label: "By user", example: "Jon Doe (Jan 1 – Jan 8, 2026)" },
      { value: "summary_project", label: "By project", example: "Development (Jan 1 – Jan 8, 2026)" },
      { value: "summary_todo", label: "By to-do", example: "Upgrade database (Jan 1 – Jan 8, 2026)" },
      { value: "summary_date", label: "By date", example: "Thu, Jan 1, 2026" },
    ],
  },
]
