export type UserStatus = "Working" | "Idle" | "Offline"

export type RecentActivityItem = {
  id: string
  summary: string
  meta: string
  time: string
}

export type OnlineMember = {
  id: string
  name: string
  status: UserStatus
  lastActive: string
  project: string
  time: string
  recentActivity: RecentActivityItem[]
}

export const membersMe: OnlineMember[] = [
  {
    id: "me",
    name: "You",
    status: "Working",
    lastActive: "Now",
    project: "Frontend Architecture",
    time: "2h 15m",
    recentActivity: [
      {
        id: "a1",
        summary: "Focused on dashboard widgets",
        meta: "Frontend Architecture",
        time: "Today · 10:42 AM",
      },
      {
        id: "a2",
        summary: "Reviewed PR: sparkline layout",
        meta: "GitHub",
        time: "Today · 9:15 AM",
      },
      {
        id: "a3",
        summary: "Stand-up notes",
        meta: "Team · 15 min",
        time: "Today · 9:00 AM",
      },
    ],
  },
]

export const membersAll: OnlineMember[] = [
  {
    id: "alex-m",
    name: "Alex M.",
    status: "Working",
    lastActive: "Now",
    project: "API Development",
    time: "3h 45m",
    recentActivity: [
      {
        id: "a1",
        summary: "Deployed staging API",
        meta: "API Development",
        time: "Today · 11:02 AM",
      },
      {
        id: "a2",
        summary: "Fixed auth token refresh",
        meta: "Backend · PR #412",
        time: "Today · 9:48 AM",
      },
    ],
  },
  {
    id: "sarah-k",
    name: "Sarah K.",
    status: "Idle",
    lastActive: "5m ago",
    project: "UI/UX Design",
    time: "1h 30m",
    recentActivity: [
      {
        id: "a1",
        summary: "Design review — onboarding",
        meta: "UI/UX Design",
        time: "Today · 8:30 AM",
      },
      {
        id: "a2",
        summary: "Exported Figma handoff",
        meta: "Mobile App",
        time: "Yesterday · 4:12 PM",
      },
    ],
  },
  {
    id: "john-d",
    name: "John D.",
    status: "Offline",
    lastActive: "2h ago",
    project: "Backend",
    time: "",
    recentActivity: [
      {
        id: "a1",
        summary: "Merged database migration",
        meta: "Backend",
        time: "Yesterday · 3:00 PM",
      },
    ],
  },
  {
    id: "emily-r",
    name: "Emily R.",
    status: "Working",
    lastActive: "Now",
    project: "Mobile App",
    time: "4h 12m",
    recentActivity: [
      {
        id: "a1",
        summary: "Push notifications QA",
        meta: "Mobile App",
        time: "Today · 10:20 AM",
      },
      {
        id: "a2",
        summary: "Build #88 succeeded",
        meta: "CI",
        time: "Today · 9:55 AM",
      },
    ],
  },
  {
    id: "mike-w",
    name: "Mike W.",
    status: "Working",
    lastActive: "Now",
    project: "Testing",
    time: "2h 05m",
    recentActivity: [
      {
        id: "a1",
        summary: "Regression suite — billing",
        meta: "Testing",
        time: "Today · 10:05 AM",
      },
    ],
  },
]

export function memberInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
}
