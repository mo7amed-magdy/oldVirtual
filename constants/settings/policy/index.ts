export const POLICY_MAIN_TABS = [
  { k: "timeoff" as const, l: "Time off" },
  { k: "breaks" as const, l: "Work breaks" },
  { k: "overtime" as const, l: "Overtime" },
] as const

export type PolicyMainTabKey = (typeof POLICY_MAIN_TABS)[number]["k"]

export const TIME_OFF_SIDEBAR = [
  { k: "policies" as const, l: "Time off policies" },
  { k: "holidays" as const, l: "Holidays" },
  { k: "balances" as const, l: "Time off balances" },
] as const

export type TimeOffSidebarKey = (typeof TIME_OFF_SIDEBAR)[number]["k"]

export const ASSIGN_MEMBER_METHODS = [
  "List of members",
  "Home country and Employment type",
  "Import CSV",
] as const

export type AssignMemberMethod = (typeof ASSIGN_MEMBER_METHODS)[number]

export const EMPLOYMENT_TYPE_OPTIONS = [
  "Contractor - hourly",
  "Contractor - fixed rate",
  "Contractor - project based",
  "FTE - hourly (full-time employee)",
  "FTE - salary (full-time employee)",
  "PTE - hourly (part-time employee)",
  "PTE - salary (part-time employee)",
] as const

export const SAMPLE_COUNTRY_OPTIONS = [
  "Afghanistan",
  "Albania",
  "Algeria",
  "American Samoa",
  "Andorra",
  "Argentina",
  "Australia",
  "Brazil",
  "Canada",
  "Egypt",
  "France",
  "Germany",
  "Japan",
  "United Kingdom",
  "United States",
] as const

/** Holiday type dropdown (Add holiday modal) */
export const HOLIDAY_TEMPLATE_OPTIONS = [
  "Custom",
  "Christian",
  "Christmas Eve (Dec 24th)",
  "Christmas Day (Dec 25th)",
  "New Year's Day",
  "Martin Luther King Jr. Day",
  "Memorial Day",
  "Independence Day",
  "Labor Day",
  "Thanksgiving Day",
] as const

/** Default display name when a template is picked (empty = user fills in) */
export const HOLIDAY_TEMPLATE_DEFAULT_NAMES: Record<string, string> = {
  "Christmas Eve (Dec 24th)": "Christmas Eve",
  "Christmas Day (Dec 25th)": "Christmas Day",
  "New Year's Day": "New Year's Day",
  Christian: "Christian holiday",
}

/** Step 2 assign method — rich list (title + description) */
export const HOLIDAY_ASSIGN_METHOD_OPTIONS = [
  {
    value: "List of members",
    title: "List of members",
    description: "List of all members belonging to the organization",
  },
  {
    value: "Home country and Employment type",
    title: "Home country and Employment type",
    description: "Group by location and/or employment type",
  },
  {
    value: "Import CSV",
    title: "Import CSV",
    description: "Upload CSV file",
  },
] as const

/** @deprecated Use HOLIDAY_TEMPLATE_OPTIONS */
export const HOLIDAY_PRESET_OPTIONS = HOLIDAY_TEMPLATE_OPTIONS

export const WORK_BREAK_SIDEBAR = [
  { k: "policies" as const, l: "Work break policies" },
  { k: "notifications" as const, l: "Work break notifications" },
] as const

export type WorkBreakSidebarKey = (typeof WORK_BREAK_SIDEBAR)[number]["k"]

export const OVERTIME_SIDEBAR = [
  { k: "policies" as const, l: "Overtime policies" },
  { k: "notifications" as const, l: "Overtime notifications" },
] as const

export type OvertimeSidebarKey = (typeof OVERTIME_SIDEBAR)[number]["k"]

export const WORK_BREAK_PAID_TYPES = ["Paid", "Unpaid"] as const

export const WORK_BREAK_RESTRICTIONS = [
  "No restrictions",
  "Once per work session",
  "Allow within every few hours",
  "Allow after every few hours",
] as const

export const WORK_BREAK_NOTIFICATION_MEMBERS = [
  { id: "1", name: "Bella Jeffery", hue: "bg-blue-500" },
  { id: "2", name: "Joe Abraham", hue: "bg-blue-600" },
  { id: "3", name: "Mahmoud Emad", hue: "bg-violet-500" },
  { id: "4", name: "mazen salah", hue: "bg-blue-500" },
] as const

/** Create weekly overtime policy modal — weekly threshold (i) */
export const OVERTIME_WEEKLY_THRESHOLD_TOOLTIP =
  "Overtime will begin after working this many hours per week in organization's time zone"

/** Create weekly overtime policy modal — Notifications (i) */
export const OVERTIME_NOTIFICATIONS_SECTION_TOOLTIP =
  "Individuals who do not wish to receive these can unsubscribe at the bottom of the email"

export const OVERTIME_POLICY_MEMBER_OPTIONS = [
  "All members",
  ...WORK_BREAK_NOTIFICATION_MEMBERS.map(m => m.name),
] as const
