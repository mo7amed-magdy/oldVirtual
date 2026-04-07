//constants/settings/billing/plans-data.ts
import React from "react"

export const PLANS = [
  {
    name: "Starter",
    description: "Perfect for small teams getting started with time tracking.",
    icon: React.createElement("svg", { viewBox: "0 0 24 24", className: "w-5 h-5", fill: "none" },
      React.createElement("polyline", { points: "13 2 13 9 20 9", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round" }),
      React.createElement("path", { d: "M13 2L3 14h9l-1 8 10-12h-9l1-8z", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round" })
    ),
    monthlyPrice: 4.99,
    quarterlyPrice: 4.24,
    yearlyPrice: 3.49,
    note: "2 seat minimum",
    highlight: [
      "Time tracking",
      "Timesheets",
      "Activity levels",
      "Clients & Invoices",
    ],
    support: ["Two-day email support SLA"],
    cta: "Choose Starter plan",
    borderColor: "border-slate-200",
    badgeColor: "bg-slate-100 text-slate-500",
    checkColor: "text-slate-300",
    highlightCheck: "text-emerald-500",
  },
  {
    name: "Grow",
    description: "For growing teams that need more visibility and control.",
    icon: React.createElement("svg", { viewBox: "0 0 24 24", className: "w-5 h-5", fill: "none" },
      React.createElement("polyline", { points: "22 7 13.5 15.5 8.5 10.5 2 17", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round" }),
      React.createElement("polyline", { points: "16 7 22 7 22 13", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round" })
    ),
    monthlyPrice: 7.99,
    quarterlyPrice: 6.99,
    yearlyPrice: 5.99,
    note: "2 seat minimum",
    highlight: [
      "Everything in Starter",
      "Unlimited screenshots",
      "Unlimited app & URL tracking",
      "Custom reports",
    ],
    support: ["One-day email support SLA"],
    cta: "Choose Grow plan",
    borderColor: "border-slate-200",
    badgeColor: "bg-slate-100 text-slate-500",
    checkColor: "text-slate-300",
    highlightCheck: "text-emerald-500",
  },
  {
    name: "Team",
    description: "For teams that need advanced features and flexibility.",
    icon: React.createElement("svg", { viewBox: "0 0 24 24", className: "w-5 h-5", fill: "none" },
      React.createElement("path", { d: "M12 2L2 7v10c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-10-5z", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round" })
    ),
    monthlyPrice: 11.99,
    quarterlyPrice: 10.49,
    yearlyPrice: 8.99,
    note: "2 seat minimum",
    highlight: [
      "Everything in Grow",
      "Payments & invoicing",
      "Scheduling & attendance",
      "Project budgets",
      "Priority support",
    ],
    support: ["Same-day email support SLA"],
    isPopular: true,
    cta: "Choose Team plan",
    borderColor: "border-blue-400",
    badgeColor: "bg-blue-500 text-white",
    checkColor: "text-slate-300",
    highlightCheck: "text-emerald-500",
  },
  {
    name: "Enterprise",
    description: "Advanced features for large organizations with complex needs.",
    icon: React.createElement("svg", { viewBox: "0 0 24 24", className: "w-5 h-5", fill: "none" },
      React.createElement("rect", { x: "4", y: "4", width: "16", height: "16", rx: "2", fill: "none", stroke: "currentColor", strokeWidth: "2" }),
      React.createElement("rect", { x: "9", y: "9", width: "6", height: "6", fill: "none", stroke: "currentColor", strokeWidth: "2" })
    ),
    monthlyPrice: 14.99,
    quarterlyPrice: 13.49,
    yearlyPrice: 11.99,
    note: "5 seat minimum",
    highlight: [
      "Everything in Team",
      "Advanced security",
      "Custom integrations",
      "Dedicated support",
      "SLA guarantees",
    ],
    support: ["Concierge setup", "Assigned account rep", "Two-hour email support SLA"],
    cta: "Let's talk",
    borderColor: "border-slate-200",
    badgeColor: "bg-slate-800 text-white",
    checkColor: "text-slate-300",
    highlightCheck: "text-emerald-500",
  },
]

export const ADDONS = [
  {
    id: 1,
    name: "Insights",
    icon: React.createElement("svg", { viewBox: "0 0 32 32", className: "w-8 h-8", fill: "none" },
      React.createElement("path", { d: "M8 24l6-8 4 4 6-10", stroke: "#3b82f6", strokeWidth: "2.5", strokeLinecap: "round", strokeLinejoin: "round" }),
      React.createElement("circle", { cx: "8", cy: "24", r: "2", fill: "#3b82f6" }),
      React.createElement("circle", { cx: "14", cy: "16", r: "2", fill: "#3b82f6" }),
      React.createElement("circle", { cx: "18", cy: "20", r: "2", fill: "#3b82f6" }),
      React.createElement("circle", { cx: "24", cy: "10", r: "2", fill: "#3b82f6" })
    ),
    pricePerSeat: 2.5,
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
    icon: React.createElement("svg", { viewBox: "0 0 32 32", className: "w-8 h-8", fill: "none" },
      React.createElement("rect", { x: "6", y: "10", width: "20", height: "14", rx: "3", stroke: "#3b82f6", strokeWidth: "2" }),
      React.createElement("path", { d: "M11 10V8a5 5 0 0110 0v2", stroke: "#3b82f6", strokeWidth: "2", strokeLinecap: "round" }),
      React.createElement("circle", { cx: "16", cy: "17", r: "2", fill: "#3b82f6" })
    ),
    pricePerSeat: 2.5,
    features: [
      "Track time and activity in the background on company-owned devices",
      "Auto start/stop time tracking policies",
    ],
  },
  {
    id: 3,
    name: "Tasks",
    icon: React.createElement("svg", { viewBox: "0 0 32 32", className: "w-8 h-8", fill: "none" },
      React.createElement("path", { d: "M8 10h16M8 16h10M8 22h12", stroke: "#10b981", strokeWidth: "2.5", strokeLinecap: "round" }),
      React.createElement("circle", { cx: "24", cy: "22", r: "4", fill: "#10b981" }),
      React.createElement("path", { d: "M22 22l1.5 1.5L26 20", stroke: "white", strokeWidth: "1.5", strokeLinecap: "round", strokeLinejoin: "round" })
    ),
    pricePerSeat: 2.5,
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
    icon: React.createElement("svg", { viewBox: "0 0 32 32", className: "w-8 h-8", fill: "none" },
      React.createElement("rect", { x: "4", y: "8", width: "24", height: "18", rx: "3", stroke: "#3b82f6", strokeWidth: "2" }),
      React.createElement("circle", { cx: "16", cy: "17", r: "4", stroke: "#3b82f6", strokeWidth: "2" }),
      React.createElement("path", { d: "M12 8l2-3h4l2 3", stroke: "#3b82f6", strokeWidth: "2", strokeLinejoin: "round" })
    ),
    pricePerSeat: 2.5,
    features: [
      "Allow up to 10 screenshots every 10 minutes for team members",
      "Includes all secondary monitors in use",
    ],
  },
  {
    id: 5,
    name: "Data retention",
    icon: React.createElement("svg", { viewBox: "0 0 32 32", className: "w-8 h-8", fill: "none" },
      React.createElement("ellipse", { cx: "16", cy: "10", rx: "10", ry: "4", stroke: "#3b82f6", strokeWidth: "2" }),
      React.createElement("path", { d: "M6 10v12c0 2.2 4.5 4 10 4s10-1.8 10-4V10", stroke: "#3b82f6", strokeWidth: "2" }),
      React.createElement("path", { d: "M6 16c0 2.2 4.5 4 10 4s10-1.8 10-4", stroke: "#3b82f6", strokeWidth: "2" })
    ),
    pricePerSeat: 1.67,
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
    icon: React.createElement("svg", { viewBox: "0 0 32 32", className: "w-8 h-8", fill: "none" },
      React.createElement("path", { d: "M16 4C11.6 4 8 7.6 8 12c0 6 8 16 8 16s8-10 8-16c0-4.4-3.6-8-8-8z", stroke: "#3b82f6", strokeWidth: "2" }),
      React.createElement("circle", { cx: "16", cy: "12", r: "3", stroke: "#3b82f6", strokeWidth: "2" })
    ),
    pricePerSeat: 3.33,
    features: [
      "Location tracking on mobile",
      "Job sites with geofences",
      "Work orders",
      "Jobs",
    ],
  },
]

export const ADDON_SMALL_ICONS: Record<string, React.ReactNode> = {
  Insights: React.createElement("svg", { viewBox: "0 0 32 32", className: "w-4 h-4 shrink-0", fill: "none" },
    React.createElement("path", { d: "M8 24l6-8 4 4 6-10", stroke: "#3b82f6", strokeWidth: "2.5", strokeLinecap: "round", strokeLinejoin: "round" }),
    React.createElement("circle", { cx: "8", cy: "24", r: "2", fill: "#3b82f6" }),
    React.createElement("circle", { cx: "14", cy: "16", r: "2", fill: "#3b82f6" }),
    React.createElement("circle", { cx: "18", cy: "20", r: "2", fill: "#3b82f6" }),
    React.createElement("circle", { cx: "24", cy: "10", r: "2", fill: "#3b82f6" })
  ),
  "Silent app": React.createElement("svg", { viewBox: "0 0 32 32", className: "w-4 h-4 shrink-0", fill: "none" },
    React.createElement("rect", { x: "6", y: "10", width: "20", height: "14", rx: "3", stroke: "#3b82f6", strokeWidth: "2" }),
    React.createElement("path", { d: "M11 10V8a5 5 0 0110 0v2", stroke: "#3b82f6", strokeWidth: "2", strokeLinecap: "round" }),
    React.createElement("circle", { cx: "16", cy: "17", r: "2", fill: "#3b82f6" })
  ),
  Tasks: React.createElement("svg", { viewBox: "0 0 32 32", className: "w-4 h-4 shrink-0", fill: "none" },
    React.createElement("path", { d: "M8 10h16M8 16h10M8 22h12", stroke: "#10b981", strokeWidth: "2.5", strokeLinecap: "round" }),
    React.createElement("circle", { cx: "24", cy: "22", r: "4", fill: "#10b981" }),
    React.createElement("path", { d: "M22 22l1.5 1.5L26 20", stroke: "white", strokeWidth: "1.5", strokeLinecap: "round", strokeLinejoin: "round" })
  ),
  Locations: React.createElement("svg", { viewBox: "0 0 32 32", className: "w-4 h-4 shrink-0", fill: "none" },
    React.createElement("path", { d: "M16 4C11.6 4 8 7.6 8 12c0 6 8 16 8 16s8-10 8-16c0-4.4-3.6-8-8-8z", stroke: "#3b82f6", strokeWidth: "2" }),
    React.createElement("circle", { cx: "16", cy: "12", r: "3", stroke: "#3b82f6", strokeWidth: "2" })
  ),
}
