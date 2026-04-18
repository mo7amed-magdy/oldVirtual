// constants/settings/billing/plans-data.ts
import type { ReactNode } from "react"
import { createElement as h } from "react"

export interface Plan {
  name: string
  monthlyPrice: number
  quarterlyPrice: number
  yearlyPrice: number
  note: string
  includesLabel: string
  highlight: string[]
  addons: string[]
  support: string[]
  cta: string
  borderColor: string
  isPopular: boolean
}

export interface Addon {
  id: number
  name: string
  icon: ReactNode
  smallIcon: ReactNode
  pricePerSeat: number
  features: string[]
  tooltip: string
}

export const PLANS: Plan[] = [
  {
    name: "Starter",
    monthlyPrice: 7,
    quarterlyPrice: 6,
    yearlyPrice: 5,
    note: "2 seat minimum",
    includesLabel: "Includes:",
    highlight: [
      "Time tracking",
      "Timesheets",
      "Activity levels",
      "Limited screenshots",
      "Limited app & URL tracking",
      "Limited reports",
      "Limited payments",
      "Clients & Invoices",
    ],
    addons: [],
    support: ["Two-day email support SLA"],
    cta: "Choose Starter plan",
    borderColor: "border-slate-200",
    isPopular: false,
  },
  {
    name: "Grow",
    monthlyPrice: 9,
    quarterlyPrice: 7.65,
    yearlyPrice: 6.3,
    note: "2 seat minimum",
    includesLabel: "All Starter features, plus:",
    highlight: [
      "Reports",
      "1 integration",
      "Idle timeout",
      "Project budgets",
      "Payments & invoicing",
    ],
    addons: ["Tasks"],
    support: ["One-day email support SLA"],
    cta: "Choose Grow plan",
    borderColor: "border-slate-200",
    isPopular: false,
  },
  {
    name: "Team",
    monthlyPrice: 12,
    quarterlyPrice: 10.2,
    yearlyPrice: 8.4,
    note: "2 seat minimum",
    includesLabel: "All Grow features, plus:",
    highlight: [
      "Unlimited screenshots",
      "Unlimited app & URL tracking",
      "Unlimited integrations",
      "Scheduling & attendance",
      "Custom reports",
    ],
    addons: ["Insights", "Tasks"],
    support: ["Same-day email support SLA"],
    cta: "Choose Team plan",
    borderColor: "border-blue-400",
    isPopular: true,
  },
  {
    name: "Enterprise",
    monthlyPrice: 25,
    quarterlyPrice: 21.25,
    yearlyPrice: 17.5,
    note: "Billed annually",
    includesLabel: "All Team features, plus:",
    highlight: [
      "HIPAA compliance",
      "SOC-2 Type II compliance",
      "Single sign-on",
      "Enterprise deployment",
      "Dedicated support",
      "SLA guarantees",
    ],
    addons: ["Locations", "Insights", "Tasks", "Silent app"],
    support: ["Concierge setup", "Assigned account rep", "Two-hour email support SLA"],
    cta: "Let's talk",
    borderColor: "border-slate-200",
    isPopular: false,
  },
]

const svg = (size: "sm" | "lg", children: ReactNode) =>
  h("svg", { viewBox: "0 0 32 32", className: size === "sm" ? "w-4 h-4 shrink-0" : "w-8 h-8", fill: "none" }, children)

const insightsPaths = [
  h("path",   { key: "p",  d: "M8 24l6-8 4 4 6-10", stroke: "#3b82f6", strokeWidth: "2.5", strokeLinecap: "round", strokeLinejoin: "round" }),
  h("circle", { key: "c1", cx: "8",  cy: "24", r: "2", fill: "#3b82f6" }),
  h("circle", { key: "c2", cx: "14", cy: "16", r: "2", fill: "#3b82f6" }),
  h("circle", { key: "c3", cx: "18", cy: "20", r: "2", fill: "#3b82f6" }),
  h("circle", { key: "c4", cx: "24", cy: "10", r: "2", fill: "#3b82f6" }),
]

const silentPaths = [
  h("rect",   { key: "r", x: "6", y: "10", width: "20", height: "14", rx: "3", stroke: "#3b82f6", strokeWidth: "2" }),
  h("path",   { key: "p", d: "M11 10V8a5 5 0 0110 0v2", stroke: "#3b82f6", strokeWidth: "2", strokeLinecap: "round" }),
  h("circle", { key: "c", cx: "16", cy: "17", r: "2", fill: "#3b82f6" }),
]

const tasksPaths = [
  h("path",   { key: "p",  d: "M8 10h16M8 16h10M8 22h12", stroke: "#10b981", strokeWidth: "2.5", strokeLinecap: "round" }),
  h("circle", { key: "c",  cx: "24", cy: "22", r: "4", fill: "#10b981" }),
  h("path",   { key: "p2", d: "M22 22l1.5 1.5L26 20", stroke: "white", strokeWidth: "1.5", strokeLinecap: "round", strokeLinejoin: "round" }),
]

const locationsPaths = [
  h("path",   { key: "p", d: "M16 4C11.6 4 8 7.6 8 12c0 6 8 16 8 16s8-10 8-16c0-4.4-3.6-8-8-8z", stroke: "#3b82f6", strokeWidth: "2" }),
  h("circle", { key: "c", cx: "16", cy: "12", r: "3", stroke: "#3b82f6", strokeWidth: "2" }),
]

const screenshotPaths = [
  h("rect",   { key: "r", x: "4", y: "8", width: "24", height: "18", rx: "3", stroke: "#3b82f6", strokeWidth: "2" }),
  h("circle", { key: "c", cx: "16", cy: "17", r: "4", stroke: "#3b82f6", strokeWidth: "2" }),
  h("path",   { key: "p", d: "M12 8l2-3h4l2 3", stroke: "#3b82f6", strokeWidth: "2", strokeLinejoin: "round" }),
]

const retentionPaths = [
  h("ellipse", { key: "e",  cx: "16", cy: "10", rx: "10", ry: "4", stroke: "#3b82f6", strokeWidth: "2" }),
  h("path",    { key: "p1", d: "M6 10v12c0 2.2 4.5 4 10 4s10-1.8 10-4V10", stroke: "#3b82f6", strokeWidth: "2" }),
  h("path",    { key: "p2", d: "M6 16c0 2.2 4.5 4 10 4s10-1.8 10-4", stroke: "#3b82f6", strokeWidth: "2" }),
]

export const ADDONS: Addon[] = [
  {
    id: 1,
    name: "Insights",
    icon: svg("lg", insightsPaths),
    smallIcon: svg("sm", insightsPaths),
    pricePerSeat: 2.5,
    tooltip: "Level up your team's productivity by using the included Hubstaff Insights add-on. You can view and compare activity, create automated notifications about your team's behavior and work patterns, and even know if any unusual activity is going on during work hours.\n\nThe Team plan includes a 3-month trial for orgs new to Insights.",
    features: [
      "Unusual activity detection",
      "Unproductive apps & URLs",
      "Team leaderboard",
      "Smart notifications",
      "Focus & meeting time",
      "Core, non-core and unproductive work",
    ],
  },
  {
    id: 2,
    name: "Silent app",
    icon: svg("lg", silentPaths),
    smallIcon: svg("sm", silentPaths),
    pricePerSeat: 2.5,
    tooltip: "Track time and activity in the background on company-owned devices. Auto start/stop time tracking policies.",
    features: [
      "Track time and activity in the background on company-owned devices",
      "Auto start/stop time tracking policies",
    ],
  },
  {
    id: 3,
    name: "Tasks",
    icon: svg("lg", tasksPaths),
    smallIcon: svg("sm", tasksPaths),
    pricePerSeat: 2.5,
    tooltip: "Finish big jobs faster, enhance team collaboration, and get things done more quickly with our included task management tool, Hubstaff Tasks. With Kanban boards, automated check-ins, and customizable templates, meeting deadlines and keeping work organized is easier than ever.",
    features: [
      "Kanban view",
      "Timeline view",
      "Task comments",
      "Start / Due dates",
      "Labels and attachments",
    ],
  },
  {
    id: 4,
    name: "More screenshots",
    icon: svg("lg", screenshotPaths),
    smallIcon: svg("sm", screenshotPaths),
    pricePerSeat: 2.5,
    tooltip: "Allow up to 10 screenshots every 10 minutes for team members, including all secondary monitors in use.",
    features: [
      "Allow up to 10 screenshots every 10 minutes for team members",
      "Includes all secondary monitors in use",
    ],
  },
  {
    id: 5,
    name: "Data retention",
    icon: svg("lg", retentionPaths),
    smallIcon: svg("sm", retentionPaths),
    pricePerSeat: 1.67,
    tooltip: "Extend your data retention to 6 years across time & activity data, calendar & limits, and finances.",
    features: [
      "Data retention extended to 6 years",
      "Time & activity data",
      "Calendar & limits",
      "Finances",
    ],
  },
  {
    id: 6,
    name: "Locations",
    icon: svg("lg", locationsPaths),
    smallIcon: svg("sm", locationsPaths),
    pricePerSeat: 3.33,
    tooltip: "Field-based teams everywhere will save time and money with our included Locations features. With GPS time and location tracking, work orders, and geofencing features, crews can spend more time at job sites and less time on paperwork.",
    features: [
      "Location tracking on mobile",
      "Job sites with geofences",
      "Work orders",
      "Jobs",
    ],
  },
]
