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

/** Returns the section that owns a given page id */
export function getSectionForPage(pageId: string): NavSection | undefined {
  return NAV_SECTIONS.find(s =>
    s.id === pageId || s.pages.some(p => p.id === pageId)
  )
}

/** Returns the page label for a given page id */
export function getPageLabel(pageId: string): string {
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
