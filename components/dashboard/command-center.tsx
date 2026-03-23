"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { ExternalLink, MoreHorizontal } from "lucide-react"

// ─── Types ────────────────────────────────────────────────────────────────────

interface StatCard {
  icon: string          // emoji / symbol placeholder
  iconBg: string
  iconColor: string
  badge: string
  badgeColor: string
  label: string
  value: string
  barPercent?: number
  barColor?: string
  badgePrefix?: string
}

// ─── Data ─────────────────────────────────────────────────────────────────────

const statCards: StatCard[] = [
  {
    icon: "⏱",
    iconBg: "bg-emerald-50",
    iconColor: "text-emerald-600",
    badge: "+12%",
    badgePrefix: "↗",
    badgeColor: "text-emerald-500",
    label: "Total Time Worked",
    value: "482:15",
  },
  {
    icon: "👥",
    iconBg: "bg-blue-50",
    iconColor: "text-blue-600",
    badge: "24 active",
    badgeColor: "text-slate-400",
    label: "Active Members",
    value: "24 / 32",
  },
  {
    icon: "💳",
    iconBg: "bg-amber-50",
    iconColor: "text-amber-600",
    badge: "Monthly Cap",
    badgeColor: "text-slate-400",
    label: "Budget Spent",
    value: "64%",
    barPercent: 64,
    barColor: "bg-amber-500",
  },
  {
    icon: "⚡",
    iconBg: "bg-purple-50",
    iconColor: "text-purple-600",
    badge: "PEAK",
    badgeColor: "text-purple-600",
    label: "Avg Team Activity",
    value: "82%",
    barPercent: 82,
    barColor: "bg-purple-500",
  },
]

const projects = [
  { name: "Cloud Migration",  percent: 85, status: "ON TRACK", statusColor: "text-emerald-600", barColor: "bg-emerald-500" },
  { name: "UI Redesign",      percent: 42, status: "AT RISK",  statusColor: "text-amber-600",   barColor: "bg-amber-500"   },
  { name: "API Integration",  percent: 72, status: "ON TRACK", statusColor: "text-emerald-600", barColor: "bg-emerald-500" },
  { name: "Security Audit",   percent: 15, status: "STALLED",  statusColor: "text-slate-500",   barColor: "bg-slate-300"   },
]

const activityFeed = [
  {
    name: "Jordan Smith",
    action: "captured a screenshot",
    project: "Hubstaff OS",
    time: "4 minutes ago",
    activity: "92% Activity",
    activityColor: "text-emerald-600 bg-emerald-50",
    iconBg: "bg-green-600",
    icon: "📷",
  },
  {
    name: "Elena Vance",
    action: "completed task:",
    task: "Setup Auth Flow",
    time: "12 minutes ago",
    activity: "",
    activityColor: "",
    iconBg: "bg-indigo-600",
    icon: "✓",
  },
]

// ─── Sub-components ───────────────────────────────────────────────────────────

function SectionCard({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`bg-white rounded-3xl p-8 ${className}`}>
      {children}
    </div>
  )
}

// ─── Component ────────────────────────────────────────────────────────────────

export function CommandCenter() {
  const [hoveredCard, setHoveredCard] = useState<number | null>(null)

  return (
    <div className="p-8 min-h-full bg-[#faf8ff]">
      <div className="max-w-7xl mx-auto space-y-8">

        {/* ── Page Header ───────────────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="flex justify-between items-end"
        >
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">Command Center</h2>
            <p className="text-slate-500 font-medium mt-1">Real-time productivity insights for Hubstaff OS</p>
          </div>
          <span className="px-4 py-2 bg-slate-100 text-slate-600 text-xs font-bold rounded-full uppercase tracking-wide">
            Last 7 Days
          </span>
        </motion.div>

        {/* ── Stat Cards ────────────────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.05 }}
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
                transition={{ duration: 0.3 }}
                className="rounded-3xl p-6 cursor-default"
              >
                {/* Top row */}
                <div className="flex justify-between items-start mb-4">
                  <motion.div
                    animate={{
                      backgroundColor: isHovered ? "rgba(255,255,255,0.15)" : undefined,
                    }}
                    className={`p-2 ${!isHovered ? card.iconBg : ""} ${!isHovered ? card.iconColor : "text-white"} rounded-xl text-xl transition-colors duration-300`}
                  >
                    {card.icon}
                  </motion.div>
                  <span className={`text-xs font-bold ${isHovered ? "text-emerald-200" : card.badgeColor} flex items-center gap-0.5`}>
                    {card.badgePrefix && <span>{card.badgePrefix}</span>}
                    {card.badge}
                  </span>
                </div>

                {/* Label */}
                <p className={`text-sm font-semibold ${isHovered ? "text-white/80" : "text-slate-500"} transition-colors duration-300`}>
                  {card.label}
                </p>

                {/* Value */}
                <p className={`text-3xl font-black mt-1 ${isHovered ? "text-white" : "text-slate-900"} transition-colors duration-300`}>
                  {card.value}
                </p>

                {/* Progress bar */}
                {card.barPercent !== undefined && (
                  <div className={`w-full h-1.5 ${isHovered ? "bg-white/20" : "bg-slate-100"} rounded-full mt-4 overflow-hidden transition-colors duration-300`}>
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${card.barPercent}%` }}
                      transition={{ duration: 0.8, delay: 0.2 }}
                      className={`h-full ${isHovered ? "bg-white" : card.barColor} rounded-full transition-colors duration-300`}
                    />
                  </div>
                )}
              </motion.div>
            )
          })}
        </motion.div>

        {/* ── Mid Section: Line Chart + Project Health ───────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="grid grid-cols-1 lg:grid-cols-3 gap-8"
        >
          {/* Weekly Productivity Trends — lg:col-span-2 */}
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

            {/* SVG Line Chart */}
            <div className="relative h-64 w-full">
              {/* Grid lines */}
              <div className="absolute inset-0 flex flex-col justify-between py-2 pointer-events-none">
                {[0,1,2,3].map(i => (
                  <div key={i} className="w-full h-px bg-slate-50" />
                ))}
              </div>
              <svg className="w-full h-full" viewBox="0 0 800 200" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="ccGradient" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0%"   stopColor="#22c55e" stopOpacity="0.3" />
                    <stop offset="100%" stopColor="#22c55e" stopOpacity="0"   />
                  </linearGradient>
                </defs>
                {/* Gradient fill */}
                <path
                  d="M0,150 Q100,80 200,120 T400,60 T600,100 T800,40 V200 H0 Z"
                  fill="url(#ccGradient)"
                />
                {/* Line */}
                <path
                  d="M0,150 Q100,80 200,120 T400,60 T600,100 T800,40"
                  fill="none"
                  stroke="#006e2f"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              </svg>
            </div>

            {/* Day labels */}
            <div className="flex justify-between mt-6 px-2">
              {["MON","TUE","WED","THU","FRI","SAT","SUN"].map(day => (
                <span
                  key={day}
                  className={
                    day === "WED"
                      ? "text-xs font-bold text-green-700 underline underline-offset-8"
                      : "text-xs font-bold text-slate-400"
                  }
                >
                  {day}
                </span>
              ))}
            </div>
          </SectionCard>

          {/* Project Health */}
          <SectionCard>
            <h3 className="text-xl font-bold tracking-tight text-slate-900 mb-8">Project Health</h3>
            <div className="space-y-8">
              {projects.map((p, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.15 + i * 0.07 }}
                >
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-sm font-bold text-slate-900">{p.name}</span>
                    <span className={`text-xs font-black ${p.statusColor}`}>{p.status}</span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${p.percent}%` }}
                      transition={{ duration: 0.8, delay: 0.2 + i * 0.08 }}
                      className={`h-full ${p.barColor} rounded-full`}
                    />
                  </div>
                </motion.div>
              ))}
            </div>
            <button className="w-full mt-10 py-3 text-sm font-bold text-green-700 border border-green-700/20 rounded-xl hover:bg-green-50 transition-colors flex items-center justify-center gap-2">
              View Detailed Metrics
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
          </SectionCard>
        </motion.div>

        {/* ── Bottom Section: Activity Feed + Team Utilization ───────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.15 }}
          className="grid grid-cols-1 lg:grid-cols-3 gap-8"
        >
          {/* Recent Activity Feed — lg:col-span-2 */}
          <SectionCard className="lg:col-span-2">
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-xl font-bold tracking-tight text-slate-900">Recent Activity Feed</h3>
              <button className="text-green-700 text-xs font-bold hover:underline uppercase tracking-wide">
                View All Feed
              </button>
            </div>

            <div className="space-y-6">
              {/* Activity Item 1 — screenshot with image preview */}
              <div className="flex gap-6 items-start group">
                <div className="flex-shrink-0 relative">
                  <div className="w-12 h-12 rounded-2xl bg-slate-200 overflow-hidden flex items-center justify-center text-xl">
                    🧑‍💻
                  </div>
                  <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-700 border-2 border-white rounded-full flex items-center justify-center">
                    <span className="text-white text-[8px]">📷</span>
                  </div>
                </div>

                <div className="flex-1 space-y-3">
                  <div className="flex justify-between">
                    <div>
                      <p className="text-sm font-bold text-slate-900">
                        Jordan Smith{" "}
                        <span className="text-slate-500 font-normal">captured a screenshot</span>
                      </p>
                      <p className="text-xs text-slate-400 mt-0.5">Project: Hubstaff OS • 4 minutes ago</p>
                    </div>
                    <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md self-start">
                      92% Activity
                    </span>
                  </div>

                  {/* Screenshot preview placeholder */}
                  <div className="rounded-2xl overflow-hidden bg-slate-100 aspect-video w-64 border border-slate-200 group-hover:border-green-700/20 transition-colors flex items-center justify-center">
                    <div className="text-center text-slate-300 space-y-1">
                      <div className="text-3xl">🖥</div>
                      <p className="text-[10px] font-medium">Screenshot preview</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Divider */}
              <div className="h-px bg-slate-50" />

              {/* Activity Item 2 */}
              <div className="flex gap-6 items-start">
                <div className="flex-shrink-0 relative">
                  <div className="w-12 h-12 rounded-2xl bg-slate-200 overflow-hidden flex items-center justify-center text-xl">
                    👩‍💼
                  </div>
                  <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-indigo-600 border-2 border-white rounded-full flex items-center justify-center">
                    <span className="text-white text-[8px] font-bold">✓</span>
                  </div>
                </div>

                <div className="flex-1">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-sm font-bold text-slate-900">
                        Elena Vance{" "}
                        <span className="text-slate-500 font-normal">completed task:</span>{" "}
                        Setup Auth Flow
                      </p>
                      <p className="text-xs text-slate-400 mt-0.5">Timesheet updated • 12 minutes ago</p>
                    </div>
                    <button className="text-slate-400 hover:text-green-700 transition-colors">
                      <MoreHorizontal className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </SectionCard>

          {/* Team Utilization — donut chart */}
          <SectionCard className="flex flex-col items-center">
            <h3 className="text-xl font-bold tracking-tight text-slate-900 mb-8 self-start w-full">
              Team Utilization
            </h3>

            {/* SVG Donut Chart */}
            <div className="relative w-48 h-48 mb-8">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                {/* Track */}
                <circle cx="50" cy="50" r="40" fill="transparent" stroke="#f2f3ff" strokeWidth="12" />
                {/* Over Capacity - Red arc */}
                <circle cx="50" cy="50" r="40" fill="transparent"
                  stroke="#ba1a1a"
                  strokeWidth="12"
                  strokeDasharray="251.2"
                  strokeDashoffset="180"
                  strokeLinecap="round"
                />
                {/* Optimal - Green arc */}
                <circle cx="50" cy="50" r="40" fill="transparent"
                  stroke="#006e2f"
                  strokeWidth="12"
                  strokeDasharray="251.2"
                  strokeDashoffset="100"
                  strokeLinecap="round"
                />
              </svg>
              {/* Centre text */}
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-black text-slate-900">74%</span>
                <span className="text-[10px] font-bold text-slate-400 tracking-widest uppercase">Utilized</span>
              </div>
            </div>

            {/* Legend */}
            <div className="w-full space-y-4">
              {[
                { dot: "bg-green-700",  label: "Optimal Load",   value: "18 Members" },
                { dot: "bg-red-700",    label: "Over Capacity",  value: "4 Members"  },
                { dot: "bg-slate-200",  label: "Underutilized",  value: "10 Members" },
              ].map((row, i) => (
                <div key={i} className="flex justify-between items-center text-sm font-medium">
                  <div className="flex items-center gap-2">
                    <div className={`w-2.5 h-2.5 rounded-full ${row.dot}`} />
                    <span className="text-slate-500">{row.label}</span>
                  </div>
                  <span className="font-bold text-slate-900">{row.value}</span>
                </div>
              ))}
            </div>

            <button className="w-full mt-auto pt-6 py-4 bg-slate-50 text-slate-900 text-sm font-bold rounded-2xl hover:bg-slate-100 transition-all">
              Adjust Workload
            </button>
          </SectionCard>
        </motion.div>

      </div>
    </div>
  )
}
