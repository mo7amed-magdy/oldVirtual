export const TABS = [
  { k: "custom" as const,       l: "Custom Fields"    },
  { k: "worklimits" as const,   l: "Work Time Limits" },
  { k: "payments" as const,     l: "Payments"         },
]

export type MembersTabKey = "custom" | "worklimits" | "payments"
