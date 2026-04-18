import type { ProjectBudgetSection } from "@/types/reports/project-budgets"

/** Demo rows aligned with the project budgets report reference layout. */
export const PROJECT_BUDGETS_DEMO_SECTIONS: ProjectBudgetSection[] = [
  {
    label: "Fixed",
    rows: [
      {
        projectName: "Amina with Amplified",
        initial: "A",
        avatarClassName: "bg-pink-400 text-white",
        spentSeconds: 202 * 3600 + 9 * 60 + 4,
        budgetSeconds: 400 * 3600,
      },
      {
        projectName: "Bana Properties",
        initial: "B",
        avatarClassName: "bg-orange-400 text-white",
        spentSeconds: 96 * 3600 + 22 * 60 + 18,
        budgetSeconds: 200 * 3600,
      },
      {
        projectName: "Cedar Lane Co-op",
        initial: "C",
        avatarClassName: "bg-lime-500 text-white",
        spentSeconds: 44 * 3600 + 15 * 60 + 33,
        budgetSeconds: 120 * 3600,
      },
      {
        projectName: "Downtown Retail Refresh",
        initial: "D",
        avatarClassName: "bg-emerald-600 text-white",
        spentSeconds: 312 * 3600 + 0 * 60 + 0,
        budgetSeconds: 500 * 3600,
      },
      {
        projectName: "Eastside Analytics",
        initial: "E",
        avatarClassName: "bg-teal-500 text-white",
        spentSeconds: 18 * 3600 + 40 * 60 + 12,
        budgetSeconds: 80 * 3600,
      },
      {
        projectName: "Franklin Media Group",
        initial: "F",
        avatarClassName: "bg-blue-500 text-white",
        spentSeconds: 128 * 3600 + 5 * 60 + 44,
        budgetSeconds: 240 * 3600,
      },
      {
        projectName: "Grove Street Studios",
        initial: "G",
        avatarClassName: "bg-fuchsia-500 text-white",
        spentSeconds: 67 * 3600 + 59 * 60 + 1,
        budgetSeconds: 160 * 3600,
      },
    ],
  },
]

export const PROJECT_BUDGETS_GROUP_BY_OPTIONS: { value: string; label: string }[] = [
  { value: "month", label: "Month" },
  { value: "date", label: "Date" },
  { value: "member", label: "Member" },
  { value: "project", label: "Project" },
  { value: "client", label: "Client" },
]
