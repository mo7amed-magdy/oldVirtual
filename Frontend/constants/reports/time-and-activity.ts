import type { TimeActivityColumnPickerSection, TimeActivityMetric } from "@/types/reports/time-and-activity"

export const TIME_PERIODS = [
  { k: "today", l: "Today" },
  { k: "week", l: "This week" },
  { k: "month", l: "This month" },
  { k: "quarter", l: "This quarter" },
  { k: "year", l: "This year" },
] as const

export const ALL_MEMBERS_VALUE = "all"

export const GROUP_BY_OPTIONS: { value: string; label: string }[] = [
  { value: "date_per_day", label: "Date per day" },
  { value: "date_per_week", label: "Date per week" },
  { value: "member", label: "Member" },
  { value: "project", label: "Project" },
  { value: "client", label: "Client" },
  { value: "team", label: "Team" },
]

export const METRIC_OPTIONS: { value: string; label: string }[] = [
  { value: "total_hours", label: "Total hours" },
  { value: "activity", label: "Activity %" },
  { value: "total_spent", label: "Total spent" },
]

export const MEMBER_ROSTER: { name: string; avatar: string }[] = [
  { name: "Sarah Johnson", avatar: "SJ" },
  { name: "Mike Chen", avatar: "MC" },
  { name: "Emily Davis", avatar: "ED" },
  { name: "Alex Thompson", avatar: "AT" },
  { name: "Lisa Wang", avatar: "LW" },
  { name: "Jordan Lee", avatar: "JL" },
]

export const DEMO_TRACKED_HOURS = [
  19.2, 21.5, 24.1, 22.8, 20.3, 27.4, 31.2, 29.0, 24.6, 23.1, 18.9, 12.4, 16.7, 25.3, 26.1, 28.4,
]

export const DEMO_ACTIVITY_PCT = [38, 42, 35, 40, 44, 32, 28, 30, 36, 39, 41, 45, 37, 33, 34, 36]

export const DEMO_MEMBER_COUNTS = [5, 6, 5, 6, 5, 5, 5, 6, 5, 6, 4, 3, 5, 6, 5, 5]

export const AVATAR_COLORS: Record<string, string> = {
  SJ: "#6366f1",
  MC: "#22c55e",
  ED: "#f59e0b",
  AT: "#ec4899",
  LW: "#14b8a6",
  JL: "#8b5cf6",
}

export const CALENDAR_MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
]

export const CALENDAR_DAY_NAMES = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"]

export const DATE_RANGE_PRESETS = [
  "Today",
  "Yesterday",
  "Last 7 days",
  "Last week",
  "Last 2 weeks",
  "This month",
  "Last month",
] as const

export const TRACKED_TIME_OPTIONS = ["Members with tracked time", "Members without tracked time"]

export const CUSTOM_FILTER_FIELDS = [
  "Activity %",
  "Total hours",
  "Bill rate",
  "Project",
  "Member",
  "Client",
  "Tags",
  "Notes",
]

export const CUSTOM_FILTER_OPERATORS = [
  "is",
  "is not",
  "is greater than",
  "is less than",
  "contains",
  "does not contain",
]

export const CHART_METRIC_ORDER: TimeActivityMetric[] = ["total_hours", "activity", "total_spent"]

export const CHART_SERIES_STYLES: Record<TimeActivityMetric, { stroke: string; gradientId: string }> = {
  total_hours: { stroke: "rgb(37 99 235)", gradientId: "ta-area-blue" },
  activity: { stroke: "rgb(22 163 74)", gradientId: "ta-area-green" },
  total_spent: { stroke: "rgb(217 119 6)", gradientId: "ta-area-amber" },
}

export const CHART_METRIC_PILL_ON: Record<TimeActivityMetric, string> = {
  total_hours: "border-blue-500 bg-blue-50 text-blue-900",
  activity: "border-emerald-500 bg-emerald-50 text-emerald-900",
  total_spent: "border-amber-500 bg-amber-50 text-amber-900",
}

export const COLUMN_PICKER_SECTIONS: TimeActivityColumnPickerSection[] = [
  { group: null, items: [{ key: "member", label: "Member" }] },
  {
    group: "Info",
    expandable: true,
    subItems: [
      { sub: "Identity", items: ["Employee ID", "Birthday", "IP address"] },
      { sub: "Work contact", items: ["Work address", "Work email", "Work phone"] },
      { sub: "Personal contact", items: ["Personal address", "Personal email", "Personal phone"] },
    ],
  },
  {
    group: "Employment",
    expandable: true,
    subItems: [
      { sub: null, items: ["Client", "Project", "To-do", "Team"] },
      { sub: "Job details", items: ["Job title", "Job type", "Department"] },
      {
        sub: "Hiring details",
        items: ["Employment type", "In-office/Remote", "Employed through", "Name of Vendor/EOR/Subsidiary"],
      },
      { sub: "Accounting", items: ["Tax ID number", "Tax type", "Account code", "Currency"] },
      {
        sub: "Timeline",
        items: ["Start date", "End date", "Termination reason", "Employment comment"],
      },
    ],
  },
  {
    group: null,
    items: [
      { key: "regular_hours", label: "Regular hours" },
      { key: "break_time", label: "Break time" },
      { key: "activity_pct", label: "Activity %" },
      { key: "manual_hours", label: "Manual hours" },
      { key: "total_hours", label: "Total hours" },
      { key: "idle_pct", label: "Idle (%)" },
      { key: "idle_hr", label: "Idle (hr)" },
    ],
  },
  {
    group: "Spent",
    expandable: true,
    subItems: [
      { sub: null, items: ["Select all"] },
      { sub: "Spent details", items: ["Total spent", "Regular spent", "Pay rate"] },
      { sub: null, items: ["Billed amount", "Billable time", "Non-billable time", "Notes"] },
    ],
  },
]

export const COLUMN_LABEL_KEY_MAP: Record<string, string> = {
  Member: "member",
  Client: "client",
  Project: "project",
  "To-do": "todo",
  Team: "team",
  "Regular hours": "regular_hours",
  "Break time": "break_time",
  "Activity %": "activity_pct",
  "Manual hours": "manual_hours",
  "Total hours": "total_hours",
  "Idle (%)": "idle_pct",
  "Idle (hr)": "idle_hr",
  "Total spent": "total_spent",
  "Regular spent": "regular_spent",
}

export const TABLE_METRIC_COLUMNS: { key: string; label: string; sortable: boolean }[] = [
  { key: "client", label: "Client", sortable: true },
  { key: "team", label: "Team", sortable: true },
  { key: "todo", label: "To-do", sortable: true },
  { key: "project", label: "Project", sortable: true },
  { key: "regular_hours", label: "Regular hours", sortable: true },
  { key: "break_time", label: "Break time", sortable: true },
  { key: "manual_hours", label: "Manual hours", sortable: true },
  { key: "total_hours", label: "Total hours", sortable: true },
  { key: "activity_pct", label: "Activity %", sortable: true },
  { key: "idle_pct", label: "Idle (%)", sortable: true },
  { key: "idle_hr", label: "Idle (hr)", sortable: true },
  { key: "total_spent", label: "Total spent", sortable: true },
]

export const FILTERS_PANEL_SECTIONS: { label: string; options: string[] }[] = [
  {
    label: "MEMBERS",
    options: ["All members", "Sarah Johnson", "Mike Chen", "Emily Davis", "Alex Thompson", "Lisa Wang", "Jordan Lee"],
  },
  {
    label: "PROJECTS",
    options: [
      "All projects",
      "Frontend Architecture",
      "API Development",
      "UI/UX Design System",
      "Mobile App",
      "Backend Services",
      "Data Pipeline",
    ],
  },
  {
    label: "TEAMS",
    options: ["All teams", "Engineering", "Design", "Backend", "Mobile", "DevOps", "Data"],
  },
  { label: "CLIENTS", options: ["All clients", "Acme Corporation", "TechStart Inc.", "Global Retail Co."] },
  {
    label: "TO-DOS",
    options: [
      "All to-dos",
      "Set up component library",
      "Design token system",
      "Responsive grid layout",
      "Auth middleware",
      "Rate limiting setup",
    ],
  },
]
