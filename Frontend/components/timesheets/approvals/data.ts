// Re-export shared constants
export { PAY_PERIOD_OPTIONS, MOCK_MEMBERS } from "@/constants/timesheets/approvals"

export const MOCK_TIMESHEET: { week: { day: string; hours: string }[]; total: string } = {
  week: [
    { day: "Mon", hours: "6.45" },
    { day: "Tue", hours: "4.32" },
    { day: "Wed", hours: "5.21" },
    { day: "Thur", hours: "7.10" },
    { day: "Fri", hours: "6.08" },
  ],
  total: "29:56",
}
