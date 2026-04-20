import { PayPeriod } from "@/types/timesheets"

export const APPROVAL_STATUSES = ["Pending", "Approved", "Rejected"] as const
export const TIME_PERIODS = ["Today", "This week", "This month", "This quarter", "This year"] as const

export const PAY_PERIOD_OPTIONS: { value: PayPeriod; label: string }[] = [
  { value: "weekly", label: "Weekly" },
  { value: "none", label: "None" },
  { value: "twice-per-month", label: "Twice per month" },
  { value: "bi-weekly", label: "Bi-weekly" },
  { value: "monthly", label: "Monthly" },
]

export const MOCK_MEMBERS = [
  { id: "1", name: "Allie Jenkins", email: "allie@company.com", avatar: "AJ", color: "#f59e0b" },
  { id: "2", name: "Mike Chen", email: "mike@company.com", avatar: "MC", color: "#22c55e" },
  { id: "3", name: "Sarah Johnson", email: "sarah@company.com", avatar: "SJ", color: "#6366f1" },
  { id: "4", name: "Emily Davis", email: "emily@company.com", avatar: "ED", color: "#ec4899" },
]
