export interface ProjectData {
  id: string
  name: string
  color: string          // dot colour class
  stats: {
    timeWorked: string
    activeMembers: string
    totalMembers: string
    budgetPercent: number
    budgetLabel: string
    activityPercent: number
    activityBadge: string
  }
  chartPath: string      // SVG line path
  chartFill: string      // SVG fill path
  health: {
    name: string
    percent: number
    status: string
    statusColor: string
    barColor: string
  }[]
  utilizationPercent: number
  utilizationOffset: number  // strokeDashoffset for green arc
  utilizationMembers: { optimal: number; over: number; under: number }
  feed: {
    person: string
    avatar: string
    action: string
    task?: string
    project: string
    time: string
    activityBadge?: string
    type: "screenshot" | "task"
  }[]
}

export const ALL_PROJECTS: ProjectData[] = [
  {
    id: "all",
    name: "All Projects",
    color: "bg-slate-400",
    stats: {
      timeWorked: "482:15",
      activeMembers: "24",
      totalMembers: "32",
      budgetPercent: 64,
      budgetLabel: "Monthly Cap",
      activityPercent: 82,
      activityBadge: "PEAK",
    },
    chartPath: "M0,150 Q100,80 200,120 T400,60 T600,100 T800,40",
    chartFill: "M0,150 Q100,80 200,120 T400,60 T600,100 T800,40 V200 H0 Z",
    health: [
      { name: "Cloud Migration", percent: 85, status: "ON TRACK", statusColor: "text-emerald-600", barColor: "bg-emerald-500" },
      { name: "UI Redesign",     percent: 42, status: "AT RISK",  statusColor: "text-amber-600",   barColor: "bg-amber-500"   },
      { name: "API Integration", percent: 72, status: "ON TRACK", statusColor: "text-emerald-600", barColor: "bg-emerald-500" },
      { name: "Security Audit",  percent: 15, status: "STALLED",  statusColor: "text-slate-400",   barColor: "bg-slate-300"   },
    ],
    utilizationPercent: 74,
    utilizationOffset: 100,
    utilizationMembers: { optimal: 18, over: 4, under: 10 },
    feed: [
      { person: "Jordan Smith", avatar: "🧑‍💻", action: "captured a screenshot", project: "Hubstaff OS",     time: "4 minutes ago",  activityBadge: "92% Activity", type: "screenshot" },
      { person: "Elena Vance",  avatar: "👩‍💼", action: "completed task:",       project: "Auth Flow",      time: "12 minutes ago", task: "Setup Auth Flow",       type: "task"       },
    ],
  },
  {
    id: "cloud-migration",
    name: "Cloud Migration",
    color: "bg-emerald-500",
    stats: {
      timeWorked: "184:30",
      activeMembers: "8",
      totalMembers: "10",
      budgetPercent: 85,
      budgetLabel: "On Budget",
      activityPercent: 91,
      activityBadge: "HIGH",
    },
    chartPath: "M0,160 Q100,100 200,130 T400,80 T600,110 T800,50",
    chartFill: "M0,160 Q100,100 200,130 T400,80 T600,110 T800,50 V200 H0 Z",
    health: [
      { name: "Infrastructure",   percent: 90, status: "ON TRACK", statusColor: "text-emerald-600", barColor: "bg-emerald-500" },
      { name: "Data Migration",   percent: 78, status: "ON TRACK", statusColor: "text-emerald-600", barColor: "bg-emerald-500" },
      { name: "Testing",          percent: 65, status: "ON TRACK", statusColor: "text-emerald-600", barColor: "bg-emerald-500" },
      { name: "Documentation",    percent: 40, status: "AT RISK",  statusColor: "text-amber-600",   barColor: "bg-amber-500"   },
    ],
    utilizationPercent: 88,
    utilizationOffset: 80,
    utilizationMembers: { optimal: 6, over: 2, under: 2 },
    feed: [
      { person: "Alex Chen",    avatar: "👨‍💻", action: "pushed infrastructure changes", project: "Cloud Migration", time: "2 minutes ago",  activityBadge: "95% Activity", type: "screenshot" },
      { person: "Sara Kim",     avatar: "👩‍🔬", action: "completed task:",               project: "Cloud Migration", time: "20 minutes ago", task: "DB Schema Export",      type: "task"       },
    ],
  },
  {
    id: "ui-redesign",
    name: "UI Redesign",
    color: "bg-amber-500",
    stats: {
      timeWorked: "96:45",
      activeMembers: "5",
      totalMembers: "6",
      budgetPercent: 42,
      budgetLabel: "Under Budget",
      activityPercent: 68,
      activityBadge: "LOW",
    },
    chartPath: "M0,140 Q100,110 200,130 T400,100 T600,120 T800,90",
    chartFill: "M0,140 Q100,110 200,130 T400,100 T600,120 T800,90 V200 H0 Z",
    health: [
      { name: "Wireframes",    percent: 100, status: "DONE",     statusColor: "text-emerald-600", barColor: "bg-emerald-500" },
      { name: "Design System", percent: 55,  status: "AT RISK",  statusColor: "text-amber-600",   barColor: "bg-amber-500"   },
      { name: "Prototyping",   percent: 30,  status: "AT RISK",  statusColor: "text-amber-600",   barColor: "bg-amber-500"   },
      { name: "Handoff",       percent: 5,   status: "STALLED",  statusColor: "text-slate-400",   barColor: "bg-slate-300"   },
    ],
    utilizationPercent: 58,
    utilizationOffset: 130,
    utilizationMembers: { optimal: 3, over: 0, under: 3 },
    feed: [
      { person: "Mia Torres",  avatar: "👩‍🎨", action: "uploaded design assets", project: "UI Redesign", time: "10 minutes ago", activityBadge: "72% Activity", type: "screenshot" },
      { person: "Lucas Park",  avatar: "🧑‍🎨", action: "completed task:",        project: "UI Redesign", time: "35 minutes ago", task: "Colour Token Audit",     type: "task"       },
    ],
  },
  {
    id: "api-integration",
    name: "API Integration",
    color: "bg-blue-500",
    stats: {
      timeWorked: "122:00",
      activeMembers: "6",
      totalMembers: "8",
      budgetPercent: 72,
      budgetLabel: "On Track",
      activityPercent: 79,
      activityBadge: "GOOD",
    },
    chartPath: "M0,155 Q100,90 200,115 T400,70 T600,95 T800,55",
    chartFill: "M0,155 Q100,90 200,115 T400,70 T600,95 T800,55 V200 H0 Z",
    health: [
      { name: "Auth Endpoints",  percent: 95, status: "ON TRACK", statusColor: "text-emerald-600", barColor: "bg-emerald-500" },
      { name: "Data Layer",      percent: 80, status: "ON TRACK", statusColor: "text-emerald-600", barColor: "bg-emerald-500" },
      { name: "Rate Limiting",   percent: 50, status: "AT RISK",  statusColor: "text-amber-600",   barColor: "bg-amber-500"   },
      { name: "Docs & Tests",    percent: 30, status: "AT RISK",  statusColor: "text-amber-600",   barColor: "bg-amber-500"   },
    ],
    utilizationPercent: 70,
    utilizationOffset: 110,
    utilizationMembers: { optimal: 5, over: 1, under: 2 },
    feed: [
      { person: "Dev Singh",    avatar: "👨‍💻", action: "merged PR #118",   project: "API Integration", time: "5 minutes ago",  activityBadge: "88% Activity", type: "screenshot" },
      { person: "Nina Patel",   avatar: "👩‍💻", action: "completed task:", project: "API Integration", time: "40 minutes ago", task: "JWT Middleware",          type: "task"       },
    ],
  },
  {
    id: "security-audit",
    name: "Security Audit",
    color: "bg-red-500",
    stats: {
      timeWorked: "28:10",
      activeMembers: "3",
      totalMembers: "4",
      budgetPercent: 15,
      budgetLabel: "Behind",
      activityPercent: 44,
      activityBadge: "LOW",
    },
    chartPath: "M0,170 Q100,160 200,165 T400,150 T600,155 T800,140",
    chartFill: "M0,170 Q100,160 200,165 T400,150 T600,155 T800,140 V200 H0 Z",
    health: [
      { name: "Threat Modelling", percent: 60, status: "AT RISK",  statusColor: "text-amber-600",   barColor: "bg-amber-500"   },
      { name: "Pen Testing",      percent: 20, status: "STALLED",  statusColor: "text-slate-400",   barColor: "bg-slate-300"   },
      { name: "Code Review",      percent: 10, status: "STALLED",  statusColor: "text-slate-400",   barColor: "bg-slate-300"   },
      { name: "Compliance",       percent: 5,  status: "STALLED",  statusColor: "text-slate-400",   barColor: "bg-slate-300"   },
    ],
    utilizationPercent: 35,
    utilizationOffset: 165,
    utilizationMembers: { optimal: 2, over: 0, under: 2 },
    feed: [
      { person: "Omar Farouk",  avatar: "👨‍🔒", action: "filed a risk report",  project: "Security Audit", time: "1 hour ago",     activityBadge: "48% Activity", type: "screenshot" },
      { person: "Lily Zhang",   avatar: "👩‍💻", action: "completed task:",      project: "Security Audit", time: "2 hours ago",    task: "OWASP Checklist Review", type: "task"       },
    ],
  },
]


