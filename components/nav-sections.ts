import {
  Star,
  LayoutDashboard,
  Clock,
  Zap,
  Folder,
  BarChart3,
  Users,
  DollarSign,
  Settings,
  type LucideIcon,
} from "lucide-react"

export interface NavSubItem {
  label: string
  id: string
}

export interface NavSection {
  id: string
  label: string
  icon: LucideIcon
  /** Pages within this section. First item is the default. */
  pages: NavSubItem[]
}

export const NAV_SECTIONS: NavSection[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
    pages: [
      { label: "Command Center", id: "command-center" },
      { label: "General",        id: "general"        },
    ],
  },
  {
    id: "timesheets",
    label: "Timesheets",
    icon: Clock,
    pages: [
      { label: "View & edit", id: "timesheets-view"      },
      { label: "Approvals",   id: "timesheets-approvals" },
    ],
  },
  {
    id: "activity",
    label: "Activity",
    icon: Zap,
    pages: [
      { label: "Screenshots", id: "activity-screenshots" },
      { label: "Apps",        id: "activity-apps"        },
      { label: "URLs",        id: "activity-urls"        },
    ],
  },
  {
    id: "project-management",
    label: "Project Management",
    icon: Folder,
    pages: [
      { label: "Overview",          id: "pm-overview"      },
      { label: "Projects",          id: "pm-projects"      },
      { label: "Tasks",             id: "pm-tasks"         },
      { label: "Clients",           id: "pm-clients"       },
      { label: "Time off requests", id: "calendar-timeoff" },
    ],
  },
  {
    id: "reports",
    label: "Reports",
    icon: BarChart3,
    pages: [
      { label: "All reports",           id: "reports-all"      },
      { label: "Time & activity",       id: "reports-time"     },
      { label: "Daily totals (Weekly)", id: "reports-daily"    },
      { label: "Amounts owed",          id: "reports-amounts"  },
      { label: "Payments",              id: "reports-payments" },
      { label: "Customized reports",    id: "reports-custom"   },
    ],
  },
  {
    id: "people",
    label: "People",
    icon: Users,
    pages: [
      { label: "Members", id: "people-members" },
      { label: "Teams",   id: "people-teams"   },
    ],
  },
  {
    id: "financials",
    label: "Financials",
    icon: DollarSign,
    pages: [
      { label: "Overview",        id: "financials-overview" },
      { label: "Manage payroll",  id: "financials-payroll"  },
      { label: "Create payments", id: "financials-create"   },
      { label: "Payment records", id: "financials-records"  },
      { label: "Invoices",        id: "financials-invoices" },
      { label: "Expenses",        id: "financials-expenses" },
    ],
  },
  {
    id: "settings",
    label: "Settings",
    icon: Settings,
    pages: [
      { label: "All settings",        id: "settings-all"          },
      { label: "Organization",        id: "settings-organization" },
      { label: "Members",             id: "settings-members"      },
      { label: "Schedules",           id: "settings-schedules"    },
      { label: "Activity & tracking", id: "settings-activity"     },
      { label: "Integrations",        id: "settings-integrations" },
      { label: "Policies",            id: "settings-policies"     },
      { label: "Enterprise Security", id: "settings-enterprise-security" },
      { label: "Billing",             id: "settings-billing"      },
      // Sub-page: shown in breadcrumb as  Settings › Billing › Subscription Plans
      { label: "Subscription Plans",  id: "settings-billing-plans" },
    ],
  },
]

/** Hub-only report routes (not listed in the sidebar) — still under Reports in the top bar. */
const REPORT_HUB_ONLY_PAGE_IDS = new Set<string>([
  "reports-apps-urls",
  "reports-timesheet-approvals",
  "reports-expenses",
  "reports-audit",
  "reports-budgets",
  "reports-weekly-limits",
  "reports-daily-limits",
  "reports-project-budgets",
  "reports-client-budgets",
  "reports-time-off-balances",
  "reports-time-off-transactions",
  "reports-client-invoices",
  "reports-team-invoices",
  "reports-client-invoices-aging",
  "reports-team-invoices-aging",
  "reports-shift-attendance",
])

const REPORT_HUB_PAGE_LABELS: Record<string, string> = {
  "reports-apps-urls": "Apps & URLs report",
  "reports-timesheet-approvals": "Timesheet approvals",
  "reports-expenses": "Expenses",
  "reports-audit": "Audit log",
  "reports-budgets": "Budgets and limits",
  "reports-weekly-limits": "Weekly limits",
  "reports-daily-limits": "Daily limits",
  "reports-project-budgets": "Project budgets",
  "reports-client-budgets": "Client budgets",
  "reports-time-off-balances": "Time off balances",
  "reports-time-off-transactions": "Time off transactions",
  "reports-client-invoices": "Client invoices",
  "reports-team-invoices": "Team invoices",
  "reports-client-invoices-aging": "Client invoices aging",
  "reports-team-invoices-aging": "Team invoices aging",
  "reports-shift-attendance": "Shift attendance",
}

/** Returns the section that owns a given page id */
export function getSectionForPage(pageId: string): NavSection | undefined {
  if (REPORT_HUB_ONLY_PAGE_IDS.has(pageId)) {
    return NAV_SECTIONS.find((s) => s.id === "reports")
  }
  return NAV_SECTIONS.find(s =>
    s.id === pageId || s.pages.some(p => p.id === pageId)
  )
}

/** Returns the page label for a given page id */
export function getPageLabel(pageId: string): string {
  const hubLabel = REPORT_HUB_PAGE_LABELS[pageId]
  if (hubLabel) return hubLabel
  for (const section of NAV_SECTIONS) {
    if (section.id === pageId) return section.label
    const page = section.pages.find(p => p.id === pageId)
    if (page) return page.label
  }
  return pageId
}

/**
 * For pages that are "sub-pages" of another page, returns the parent page.
 * e.g. "settings-billing-plans" → parent is "settings-billing"
 */
export const PAGE_PARENTS: Record<string, string> = {
  "settings-billing-plans": "settings-billing",
}
