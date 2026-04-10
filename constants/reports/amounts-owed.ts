/** Demo data for Amounts owed report (replace with API mapping). */

export const AMOUNTS_OWED_PROJECT_OPTIONS = [
  "All projects",
  "Amina with Amplified",
  "Bana Properties",
  "Frontend Architecture",
  "API Development",
  "Mobile App",
]

export const AMOUNTS_OWED_MEMBER_OPTIONS: { id: string; name: string; initials: string }[] = [
  { id: "1", name: "Bella Jeffery", initials: "BJ" },
  { id: "2", name: "Joe Abraham", initials: "JA" },
  { id: "3", name: "Mahmoud Emad", initials: "ME" },
  { id: "4", name: "mazen salah", initials: "MS" },
  { id: "5", name: "Amina Moner", initials: "AM" },
]

export interface AmountsOwedMemberLine {
  name: string
  initials: string
  rateLabel: string
  hours: string
  amount: string
}

export interface AmountsOwedDayGroup {
  date: string
  dateLabel: string
  members: AmountsOwedMemberLine[]
}

/** Demo groups + chart points (amounts $0 for flat line). */
export const AMOUNTS_OWED_DEMO_GROUPS: AmountsOwedDayGroup[] = [
  {
    date: "2026-03-10",
    dateLabel: "Tue, Mar 10, 2026",
    members: [
      { name: "Amina Moner", initials: "AM", rateLabel: "No rate set", hours: "5:06:24", amount: "$0.00" },
      { name: "Mahmoud Emad", initials: "ME", rateLabel: "No rate set", hours: "9:44:10", amount: "$0.00" },
      { name: "mazen salah", initials: "MS", rateLabel: "No rate set", hours: "11:53:49", amount: "$0.00" },
    ],
  },
  {
    date: "2026-03-11",
    dateLabel: "Wed, Mar 11, 2026",
    members: [
      { name: "Bella Jeffery", initials: "BJ", rateLabel: "No rate set", hours: "5:03:59", amount: "$0.00" },
      { name: "Joe Abraham", initials: "JA", rateLabel: "No rate set", hours: "10:01:51", amount: "$0.00" },
      { name: "Mahmoud Emad", initials: "ME", rateLabel: "No rate set", hours: "9:44:10", amount: "$0.00" },
      { name: "mazen salah", initials: "MS", rateLabel: "No rate set", hours: "5:26:24", amount: "$0.00" },
    ],
  },
]

/** “About member” submenu in Table columns (matches product reference). */
export const AMOUNTS_OWED_ABOUT_MEMBER_FIELDS: { key: string; label: string; defaultVisible: boolean }[] = [
  { key: "email", label: "Email", defaultVisible: true },
  { key: "job_title", label: "Job title", defaultVisible: true },
  { key: "job_type", label: "Job type", defaultVisible: true },
  { key: "employee_id", label: "Employee ID", defaultVisible: true },
  { key: "tax_info", label: "Tax info", defaultVisible: true },
  { key: "location", label: "Location", defaultVisible: true },
  { key: "member_timezone", label: "Member's timezone", defaultVisible: true },
  { key: "date_added", label: "Date added", defaultVisible: true },
  { key: "date_removed", label: "Date removed", defaultVisible: false },
]

export const AMOUNTS_OWED_CHART_LABELS = [
  "Mar 10",
  "Mar 11",
  "Mar 12",
  "Mar 13",
  "Mar 14",
  "Mar 15",
  "Mar 16",
  "Mar 17",
  "Mar 18",
  "Mar 19",
  "Mar 20",
  "Mar 21",
  "Mar 22",
  "Mar 23",
  "Mar 24",
  "Mar 25",
  "Mar 26",
  "Mar 27",
  "Mar 28",
  "Mar 29",
  "Mar 30",
  "Mar 31",
  "Apr 01",
  "Apr 02",
  "Apr 03",
  "Apr 04",
  "Apr 05",
  "Apr 06",
  "Apr 07",
]
