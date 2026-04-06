export const LINE_ITEMS_OPTIONS = [
  "By user, project, and date",
  "By project and date",
  "By user and project",
  "By user, to-do, and date",
  "By to-do and date",
  "By user and to-do",
  "By user and date",
  "By user",
  "By project",
  "By to-do",
  "By date",
]

export const FREQUENCY_OPTIONS = ["Monthly", "Bi-weekly", "Weekly"]

export const BILLING_TABS = [
  { k: "info",          l: "Billing Information"   },
  { k: "invoices",      l: "Subscription Invoices" },
  { k: "settings",      l: "Subscription Settings" },
  { k: "clientinvoice", l: "Client Invoice"        },
] as const

export type BillingTab = "info" | "invoices" | "settings" | "clientinvoice"
