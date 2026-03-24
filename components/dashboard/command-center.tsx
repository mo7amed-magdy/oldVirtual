"use client"

import { useState, useRef, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { ExternalLink, MoreHorizontal, ChevronDown, Check } from "lucide-react"

// ─── Project data ─────────────────────────────────────────────────────────────

interface ProjectData {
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

const ALL_PROJECTS: ProjectData[] = [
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

// ─── Helpers ──────────────────────────────────────────────────────────────────

function SectionCard({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`bg-white rounded-3xl p-8 ${className}`}>{children}</div>
}

// ─── Project Selector ─────────────────────────────────────────────────────────

function ProjectSelector({
  selected,
  onSelect,
}: {
  selected: ProjectData
  onSelect: (p: ProjectData) => void
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function onDown(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener("mousedown", onDown)
    return () => document.removeEventListener("mousedown", onDown)
  }, [])

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(v => !v)}
        className="flex items-center gap-2.5 px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-semibold text-slate-700 hover:border-slate-300 hover:bg-slate-50 transition-all shadow-sm"
      >
        <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${selected.color}`} />
        <span>{selected.name}</span>
        <motion.div animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.18 }}>
          <ChevronDown className="w-4 h-4 text-slate-400" />
        </motion.div>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
            className="absolute right-0 top-full mt-2 w-52 bg-white rounded-2xl shadow-xl border border-slate-100 py-1.5 z-50 overflow-hidden"
          >
            {ALL_PROJECTS.map(p => (
              <button
                key={p.id}
                onClick={() => { onSelect(p); setOpen(false) }}
                className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm transition-colors hover:bg-slate-50 text-left"
              >
                <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${p.color}`} />
                <span className={`flex-1 ${selected.id === p.id ? "font-semibold text-slate-900" : "text-slate-600"}`}>
                  {p.name}
                </span>
                {selected.id === p.id && <Check className="w-3.5 h-3.5 text-green-600 shrink-0" />}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────────

export function CommandCenter() {
  const [hoveredCard, setHoveredCard] = useState<number | null>(null)
  const [selectedProject, setSelectedProject] = useState<ProjectData>(ALL_PROJECTS[0])

  const d = selectedProject  // shorthand

  // Build stat cards from project data
  const statCards = [
    {
      icon: "⏱", iconBg: "bg-emerald-50", iconColor: "text-emerald-600",
      badge: "+12%", badgePrefix: "↗", badgeColor: "text-emerald-500",
      label: "Total Time Worked", value: d.stats.timeWorked,
    },
    {
      icon: "👥", iconBg: "bg-blue-50", iconColor: "text-blue-600",
      badge: `${d.stats.activeMembers} active`, badgeColor: "text-slate-400",
      label: "Active Members", value: `${d.stats.activeMembers} / ${d.stats.totalMembers}`,
    },
    {
      icon: "💳", iconBg: "bg-amber-50", iconColor: "text-amber-600",
      badge: d.stats.budgetLabel, badgeColor: "text-slate-400",
      label: "Budget Spent", value: `${d.stats.budgetPercent}%`,
      barPercent: d.stats.budgetPercent, barColor: "bg-amber-500",
    },
    {
      icon: "⚡", iconBg: "bg-purple-50", iconColor: "text-purple-600",
      badge: d.stats.activityBadge, badgeColor: "text-purple-600",
      label: "Avg Team Activity", value: `${d.stats.activityPercent}%`,
      barPercent: d.stats.activityPercent, barColor: "bg-purple-500",
    },
  ] as const

  return (
    <div className="p-8 min-h-full bg-[#faf8ff]">
      <div className="max-w-7xl mx-auto space-y-8">

        {/* ── Controls row — project selector + period badge ─────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="flex items-center justify-between"
        >
          <span className="px-4 py-2 bg-slate-100 text-slate-600 text-xs font-bold rounded-full uppercase tracking-wide">
            Last 7 Days
          </span>
          <ProjectSelector selected={selectedProject} onSelect={setSelectedProject} />
        </motion.div>

        {/* ── Stat Cards ────────────────────────────────────────────────────── */}
        <AnimatePresence mode="wait">
          <motion.div
            key={d.id + "-stats"}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {statCards.map((card, i) => {
              const isHovered = hoveredCard === i
              return (
                <motion.div
                  key={i}
                  onHoverStart={() => setHoveredCard(i)}
                  onHoverEnd={() => setHoveredCard(null)}
                  animate={{ backgroundColor: isHovered ? "#006e2f" : "#ffffff" }}
                  transition={{ duration: 0.25 }}
                  className="rounded-3xl p-6 cursor-default"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div className={`p-2 ${isHovered ? "bg-white/15" : card.iconBg} ${isHovered ? "text-white" : card.iconColor} rounded-xl text-xl transition-colors duration-250`}>
                      {card.icon}
                    </div>
                    <span className={`text-xs font-bold flex items-center gap-0.5 ${isHovered ? "text-emerald-200" : card.badgeColor}`}>
                      {"badgePrefix" in card && card.badgePrefix}
                      {card.badge}
                    </span>
                  </div>
                  <p className={`text-sm font-semibold ${isHovered ? "text-white/80" : "text-slate-500"} transition-colors duration-250`}>
                    {card.label}
                  </p>
                  <p className={`text-3xl font-black mt-1 ${isHovered ? "text-white" : "text-slate-900"} transition-colors duration-250`}>
                    {card.value}
                  </p>
                  {"barPercent" in card && card.barPercent !== undefined && (
                    <div className={`w-full h-1.5 ${isHovered ? "bg-white/20" : "bg-slate-100"} rounded-full mt-4 overflow-hidden transition-colors duration-250`}>
                      <motion.div
                        key={d.id + "-bar-" + i}
                        initial={{ width: 0 }}
                        animate={{ width: `${card.barPercent}%` }}
                        transition={{ duration: 0.7, delay: 0.1 }}
                        className={`h-full ${isHovered ? "bg-white" : card.barColor} rounded-full`}
                      />
                    </div>
                  )}
                </motion.div>
              )
            })}
          </motion.div>
        </AnimatePresence>

        {/* ── Mid Section: Line Chart + Project Health ───────────────────────── */}
        <AnimatePresence mode="wait">
          <motion.div
            key={d.id + "-mid"}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3, delay: 0.05 }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-8"
          >
            {/* Weekly Productivity Trends */}
            <SectionCard className="lg:col-span-2">
              <div className="flex justify-between items-center mb-10">
                <h3 className="text-xl font-bold tracking-tight text-slate-900">Weekly Productivity Trends</h3>
                <div className="flex gap-4">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-green-700" />
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Active</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-slate-200" />
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Idle</span>
                  </div>
                </div>
              </div>

              <div className="relative h-64 w-full">
                <div className="absolute inset-0 flex flex-col justify-between py-2 pointer-events-none">
                  {[0,1,2,3].map(i => <div key={i} className="w-full h-px bg-slate-50" />)}
                </div>
                <svg className="w-full h-full" viewBox="0 0 800 200" preserveAspectRatio="none">
                  <defs>
                    <linearGradient id="ccGrad" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="0%"   stopColor="#22c55e" stopOpacity="0.3" />
                      <stop offset="100%" stopColor="#22c55e" stopOpacity="0"   />
                    </linearGradient>
                  </defs>
                  <path d={d.chartFill} fill="url(#ccGrad)" />
                  <path d={d.chartPath} fill="none" stroke="#006e2f" strokeWidth="4" strokeLinecap="round" />
                </svg>
              </div>

              <div className="flex justify-between mt-6 px-2">
                {["MON","TUE","WED","THU","FRI","SAT","SUN"].map(day => (
                  <span key={day} className={day === "WED" ? "text-xs font-bold text-green-700 underline underline-offset-8" : "text-xs font-bold text-slate-400"}>
                    {day}
                  </span>
                ))}
              </div>
            </SectionCard>

            {/* Project Health */}
            <SectionCard>
              <h3 className="text-xl font-bold tracking-tight text-slate-900 mb-8">
                {d.id === "all" ? "Project Health" : `${d.name} — Milestones`}
              </h3>
              <div className="space-y-7">
                {d.health.map((p, i) => (
                  <motion.div
                    key={d.id + p.name}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.07 }}
                  >
                    <div className="flex justify-between items-center mb-2.5">
                      <span className="text-sm font-bold text-slate-900">{p.name}</span>
                      <span className={`text-xs font-black ${p.statusColor}`}>{p.status}</span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <motion.div
                        key={d.id + p.name + "-bar"}
                        initial={{ width: 0 }}
                        animate={{ width: `${p.percent}%` }}
                        transition={{ duration: 0.7, delay: 0.1 + i * 0.07 }}
                        className={`h-full ${p.barColor} rounded-full`}
                      />
                    </div>
                  </motion.div>
                ))}
              </div>
              <button className="w-full mt-8 py-3 text-sm font-bold text-green-700 border border-green-700/20 rounded-xl hover:bg-green-50 transition-colors flex items-center justify-center gap-2">
                View Detailed Metrics
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            </SectionCard>
          </motion.div>
        </AnimatePresence>

        {/* ── Bottom: Activity Feed + Team Utilization ───────────────────────── */}
        <AnimatePresence mode="wait">
          <motion.div
            key={d.id + "-bottom"}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3, delay: 0.1 }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-8"
          >
            {/* Activity Feed */}
            <SectionCard className="lg:col-span-2">
              <div className="flex justify-between items-center mb-8">
                <h3 className="text-xl font-bold tracking-tight text-slate-900">Recent Activity Feed</h3>
                <button className="text-green-700 text-xs font-bold hover:underline uppercase tracking-wide">
                  View All Feed
                </button>
              </div>

              <div className="space-y-6">
                {d.feed.map((item, i) => (
                  <div key={i}>
                    {i > 0 && <div className="h-px bg-slate-50 mb-6" />}
                    <div className="flex gap-6 items-start group">
                      <div className="flex-shrink-0 relative">
                        <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center text-xl">
                          {item.avatar}
                        </div>
                        <div className={`absolute -bottom-1 -right-1 w-5 h-5 ${item.type === "screenshot" ? "bg-green-700" : "bg-indigo-600"} border-2 border-white rounded-full flex items-center justify-center`}>
                          <span className="text-white text-[8px] font-bold">
                            {item.type === "screenshot" ? "📷" : "✓"}
                          </span>
                        </div>
                      </div>

                      <div className="flex-1">
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="text-sm font-bold text-slate-900">
                              {item.person}{" "}
                              <span className="text-slate-500 font-normal">{item.action}</span>
                              {item.task && <span className="text-slate-900 font-semibold"> {item.task}</span>}
                            </p>
                            <p className="text-xs text-slate-400 mt-0.5">
                              Project: {item.project} • {item.time}
                            </p>
                          </div>
                          {item.activityBadge
                            ? <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md self-start shrink-0">{item.activityBadge}</span>
                            : <button className="text-slate-400 hover:text-green-700 transition-colors shrink-0"><MoreHorizontal className="w-5 h-5" /></button>
                          }
                        </div>

                        {/* Screenshot placeholder for first item */}
                        {item.type === "screenshot" && (
                          <div className="mt-3 rounded-2xl overflow-hidden bg-slate-100 aspect-video w-64 border border-slate-200 group-hover:border-green-700/20 transition-colors flex items-center justify-center">
                            <div className="text-center text-slate-300 space-y-1">
                              <div className="text-3xl">🖥</div>
                              <p className="text-[10px] font-medium">Screenshot preview</p>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </SectionCard>

            {/* Team Utilization */}
            <SectionCard className="flex flex-col items-center">
              <h3 className="text-xl font-bold tracking-tight text-slate-900 mb-8 self-start w-full">
                Team Utilization
              </h3>

              <div className="relative w-48 h-48 mb-8">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="40" fill="transparent" stroke="#f2f3ff" strokeWidth="12" />
                  <circle cx="50" cy="50" r="40" fill="transparent" stroke="#ba1a1a"
                    strokeWidth="12" strokeDasharray="251.2"
                    strokeDashoffset={Math.max(d.utilizationOffset + 80, 200)}
                    strokeLinecap="round"
                  />
                  <motion.circle
                    cx="50" cy="50" r="40" fill="transparent" stroke="#006e2f"
                    strokeWidth="12" strokeDasharray="251.2"
                    strokeLinecap="round"
                    initial={{ strokeDashoffset: 251.2 }}
                    animate={{ strokeDashoffset: d.utilizationOffset }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <motion.span
                    key={d.id + "-util"}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.4 }}
                    className="text-3xl font-black text-slate-900"
                  >
                    {d.utilizationPercent}%
                  </motion.span>
                  <span className="text-[10px] font-bold text-slate-400 tracking-widest uppercase">Utilized</span>
                </div>
              </div>

              <div className="w-full space-y-4">
                {[
                  { dot: "bg-green-700", label: "Optimal Load",  value: `${d.utilizationMembers.optimal} Members` },
                  { dot: "bg-red-700",   label: "Over Capacity", value: `${d.utilizationMembers.over} Members`    },
                  { dot: "bg-slate-200", label: "Underutilized", value: `${d.utilizationMembers.under} Members`   },
                ].map((row, i) => (
                  <div key={i} className="flex justify-between items-center text-sm font-medium">
                    <div className="flex items-center gap-2">
                      <div className={`w-2.5 h-2.5 rounded-full ${row.dot}`} />
                      <span className="text-slate-500">{row.label}</span>
                    </div>
                    <motion.span
                      key={d.id + "-util-" + i}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.08 }}
                      className="font-bold text-slate-900"
                    >
                      {row.value}
                    </motion.span>
                  </div>
                ))}
              </div>

              <button className="w-full mt-auto pt-6 py-4 bg-slate-50 text-slate-900 text-sm font-bold rounded-2xl hover:bg-slate-100 transition-all">
                Adjust Workload
              </button>
            </SectionCard>
          </motion.div>
        </AnimatePresence>

      </div>
    </div>
  )
}
