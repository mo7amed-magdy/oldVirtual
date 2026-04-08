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

export const HOLIDAY_PRESET_OPTIONS = [
  "New Year's Day",
  "Martin Luther King Jr. Day",
  "Presidents' Day",
  "Memorial Day",
  "Independence Day",
  "Labor Day",
  "Thanksgiving Day",
  "Christmas Day",
  "Custom (enter manually)",
] as const
