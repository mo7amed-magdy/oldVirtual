import type { MemberManageTab, MemberRole, OnboardingMember } from "@/types/people/members"

export const MEMBERS_SESSION_KEY = "vt-desktop-members-cache-v1"
export const INVITES_SESSION_KEY = "vt-desktop-invites-cache-v1"

export const ONBOARDING: OnboardingMember[] = [
  { email: "sarah@acme.com", createdAccount: true, downloadedApp: true, trackedTime: true },
  { email: "mike@acme.com", createdAccount: true, downloadedApp: true, trackedTime: true },
  { email: "emily@acme.com", createdAccount: true, downloadedApp: true, trackedTime: true },
  { email: "alex@acme.com", createdAccount: true, downloadedApp: true, trackedTime: true },
  { email: "lisa@acme.com", createdAccount: true, downloadedApp: true, trackedTime: true },
  { email: "jordan@acme.com", createdAccount: true, downloadedApp: false, trackedTime: false },
  { email: "newdev@startup.io", createdAccount: false, downloadedApp: false, trackedTime: false },
]

export const PROJECTS_LIST = [
  "Frontend Architecture",
  "API Development",
  "UI/UX Design System",
  "Mobile App",
  "Backend Services",
  "Data Pipeline",
]
export const ROLES: MemberRole[] = ["Super Admin", "Admin", "Super Manager", "Manager", "Employee L2", "Employee L1", "Employee L0", "Client", "Viewer"]
export const MAX_INVITES_PER_SUBMIT = 3
/** Member/invite modals use z-70; portaled menus must stack above them */
export const PORTAL_DROPDOWN_BACKDROP_Z = "z-71"
export const PORTAL_DROPDOWN_MENU_Z = "z-80"
/** Scroll area = exactly 3 rows (`h-11`); extra items scroll without clipping a partial row */
export const PROJECT_DROPDOWN_SCROLL_CLASS =
  "max-h-[calc(3*2.75rem)] overflow-y-auto overscroll-y-contain [&::-webkit-scrollbar]:hidden"
export const PROJECT_DROPDOWN_OPTION_CLASS =
  "h-11 shrink-0 box-border w-full flex items-center gap-2.5 px-3 text-sm text-slate-600 hover:bg-slate-50 transition-colors"

export const MODAL_INPUT =
  "w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-700 placeholder:text-slate-400 focus:border-blue-400 focus:outline-none focus:ring-1 focus:ring-blue-400"
export const MODAL_LABEL = "mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-slate-400"
/** Single focus ring around input + suffix (e.g. hrs/wk) */
export const MODAL_INPUT_GROUP =
  "flex w-full min-w-0 rounded-lg border border-slate-200 bg-white focus-within:border-blue-400 focus-within:ring-1 focus-within:ring-blue-400"
export const MODAL_INPUT_GROUP_FIELD =
  "min-w-0 flex-1 border-0 bg-transparent px-2.5 py-2 text-xs text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-0 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
export const MODAL_INPUT_GROUP_SUFFIX =
  "flex shrink-0 select-none items-center border-l border-slate-200 bg-slate-100 px-3 text-xs text-slate-500"

export const ALL_MEMBER_COLS = [
  { key: "status", label: "Status" },
  { key: "role", label: "Role" },
  { key: "projects", label: "Projects" },
  { key: "payment", label: "Payment" },
  { key: "limits", label: "Limits" },
  { key: "date_added", label: "Date added" },
  { key: "teams", label: "Teams" },
  { key: "phone", label: "Phone" },
  { key: "email", label: "Email" },
] as const

/** Column order in the table / picker (includes optional columns). */
export const DEFAULT_MEMBER_COL_ORDER = ALL_MEMBER_COLS.map((col) => col.key)

/** Visible columns on first load — email is under Member; phone/email stay optional. */
export const DEFAULT_ENABLED_MEMBER_COLS = DEFAULT_MEMBER_COL_ORDER.filter(
  (key) => key !== "phone" && key !== "email",
)

export const MANAGE_MODAL_TABS: { id: MemberManageTab; label: string }[] = [
  { id: "info", label: "INFO" },
  { id: "employment", label: "EMPLOYMENT" },
  { id: "roles", label: "ROLES" },
  { id: "payBill", label: "PAY / BILL" },
  { id: "workLimits", label: "WORK TIME & LIMITS" },
  { id: "settings", label: "SETTINGS" },
]

export const PAY_PERIODS = ["None", "Weekly", "Twice per month", "Bi-weekly", "Monthly"]
export const ALL_MEMBER_ROLES: MemberRole[] = ["Super Admin", "Admin", "Super Manager", "Manager", "Employee L2", "Employee L1", "Employee L0", "Client", "Viewer"]

export const STATIC_EMPLOYMENT_TYPES = [
  "Contractor - hourly",
  "Contractor - fixed rate",
  "Contractor - project based",
  "FTE - hourly (full-time employee)",
  "FTE - salary (full-time employee)",
]
export const STATIC_EMPLOYED_THROUGH = ["Direct - hired by us", "Vendor", "EOR", "Subsidiary"]
export const STATIC_WORKPLACE_MODELS = ["In-office", "Remote", "Hybrid"]
export const STATIC_TERMINATION_REASONS = ["Voluntary", "Involuntary", "Contract ended"]
