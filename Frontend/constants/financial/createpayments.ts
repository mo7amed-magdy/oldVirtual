export const PROJECTS = [
  "Frontend Architecture", "API Development", "UI/UX Design System",
  "Mobile App", "Backend Services", "Data Pipeline",
] as const

export const TABS = [
  { key: "pay_hours", label: "PAY FOR HOURS" },
  { key: "approved",  label: "APPROVED TIMESHEETS" },
  { key: "one_time",  label: "ONE-TIME AMOUNT" },
] as const
export type PayTab = "pay_hours" | "approved" | "one_time"
