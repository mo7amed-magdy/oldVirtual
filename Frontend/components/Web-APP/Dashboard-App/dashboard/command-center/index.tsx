"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { ExternalLink, MoreHorizontal, Clock, Users, CreditCard, Zap } from "lucide-react"
import { ALL_PROJECTS, type ProjectData } from "./data"
import { SectionCard } from "./components/section-card"
import { ProjectSelector } from "./components/project-selector"

export function CommandCenter({ onNavigate }: { onNavigate?: (id: string, state?: Record<string, unknown>) => void }) {
  const [selectedProject, setSelectedProject] = useState<ProjectData>(ALL_PROJECTS[0])
  const d = selectedProject

  const statCards = [
    {
      Icon: Clock,      iconBg: "bg-emerald-50", iconColor: "text-emerald-600",
      badge: "+12%",    badgeColor: "text-emerald-500",
      label: "Total Time Worked", value: d.stats.timeWorked,
    },
    {
      Icon: Users,      iconBg: "bg-blue-50",   iconColor: "text-blue-600",
      badge: `${d.stats.activeMembers} active`, badgeColor: "text-slate-400",
      label: "Active Members",    value: `${d.stats.activeMembers} / ${d.stats.totalMembers}`,
    },
    {
      Icon: CreditCard, iconBg: "bg-amber-50",  iconColor: "text-amber-600",
      badge: d.stats.budgetLabel, badgeColor: "text-slate-400",
      label: "Budget Spent",      value: `${d.stats.budgetPercent}%`,
      barPercent: d.stats.budgetPercent, barColor: "bg-amber-500",
    },
    {
      Icon: Zap,        iconBg: "bg-purple-50", iconColor: "text-purple-600",
      badge: d.stats.activityBadge, badgeColor: "text-purple-600",
      label: "Avg Team Activity", value: `${d.stats.activityPercent}%`,
      barPercent: d.stats.activityPercent, barColor: "bg-purple-500",
    },
  ] as const

  return (
    <div className="w-full h-full min-h-[800px]">
      <div className="w-full space-y-8 pb-8">

        {/* Controls row */}
        <div className="sticky top-0 z-30 bg-inherit pt-2 pb-4">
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
        </div>

        {/* Stat Cards */}
        <AnimatePresence mode="wait">
          <motion.div
            key={d.id + "-stats"}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.3 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {statCards.map((card, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: i * 0.1 }}
                className="rounded-3xl p-6 cursor-default bg-white shadow-sm border border-slate-100"
              >
                <div className="flex justify-between items-start mb-4">
                  <div className={`p-2 ${card.iconBg} ${card.iconColor} rounded-xl`}>
                    <card.Icon className="w-5 h-5" />
                  </div>
                  <span className={`text-xs font-bold ${card.badgeColor}`}>{card.badge}</span>
                </div>
                <p className="text-sm font-semibold text-slate-500">{card.label}</p>
                <p className="text-3xl font-black mt-1 text-slate-900">{card.value}</p>
                {"barPercent" in card && card.barPercent !== undefined && (
                  <div className="w-full h-1.5 bg-slate-100 rounded-full mt-4 overflow-hidden">
                    <motion.div
                      key={d.id + "-bar-" + i}
                      initial={{ width: 0 }}
                      animate={{ width: `${card.barPercent}%` }}
                      transition={{ duration: 0.7, delay: 0.1 }}
                      className={`h-full ${card.barColor} rounded-full`}
                    />
                  </div>
                )}
              </motion.div>
            ))}
          </motion.div>
        </AnimatePresence>

        {/* Mid: Chart + Project Health */}
        <AnimatePresence mode="wait">
          <motion.div
            key={d.id + "-mid"}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.3, delay: 0.05 }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-8"
          >
            <SectionCard className="lg:col-span-2">
              <div className="flex justify-between items-center mb-10">
                <h3 className="text-xl font-bold tracking-tight text-slate-900">Weekly Productivity Trends</h3>
                <div className="flex gap-4">
                  {[{ color: "bg-green-700", label: "Active" }, { color: "bg-slate-200", label: "Idle" }].map(({ color, label }) => (
                    <div key={label} className="flex items-center gap-2">
                      <div className={`w-3 h-3 rounded-full ${color}`} />
                      <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">{label}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="relative h-64 w-full">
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
              <button
                onClick={() => onNavigate?.("pm-overview")}
                className="w-full mt-8 py-3 text-sm font-bold text-green-700 border border-green-700/20 rounded-xl hover:bg-green-50 transition-colors flex items-center justify-center gap-2"
              >
                View Detailed Metrics
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            </SectionCard>
          </motion.div>
        </AnimatePresence>

        {/* Bottom: Activity Feed + Team Utilization */}
        <AnimatePresence mode="wait">
          <motion.div
            key={d.id + "-bottom"}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.3, delay: 0.1 }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-8"
          >
            {/* Activity Feed */}
            <SectionCard className="lg:col-span-2">
              <div className="flex justify-between items-center mb-8">
                <h3 className="text-xl font-bold tracking-tight text-slate-900">Recent Activity Feed</h3>
                <button
                  onClick={() => onNavigate?.("activity-screenshots")}
                  className="text-green-700 text-xs font-bold hover:underline uppercase tracking-wide"
                >
                  View All Feed
                </button>
              </div>
              <div className="space-y-6">
                {d.feed.map((item, i) => (
                  <div key={i}>
                    {i > 0 && <div className="h-px bg-slate-50 mb-6" />}
                    <div className="flex gap-6 items-start group">
                      <div className="flex-shrink-0 relative">
                        <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center text-xl">{item.avatar}</div>
                        <div className={`absolute -bottom-1 -right-1 w-5 h-5 ${item.type === "screenshot" ? "bg-green-700" : "bg-indigo-600"} border-2 border-white rounded-full flex items-center justify-center`}>
                          <span className="text-white text-[8px] font-bold">{item.type === "screenshot" ? "📷" : "✓"}</span>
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
                            <p className="text-xs text-slate-400 mt-0.5">Project: {item.project} • {item.time}</p>
                          </div>
                          {item.activityBadge
                            ? <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md self-start shrink-0">{item.activityBadge}</span>
                            : <button className="text-slate-400 hover:text-green-700 transition-colors shrink-0"><MoreHorizontal className="w-5 h-5" /></button>
                          }
                        </div>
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
            <SectionCard className="flex flex-col">
              <h3 className="text-xl font-bold tracking-tight text-slate-900 mb-6 w-full">
                Team Utilization
              </h3>

              {/* Donut */}
              <div className="relative w-44 h-44 mb-6 self-center">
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

              {/* Legend */}
              <div className="w-full space-y-3 mb-6">
                {[
                  { dot: "bg-green-700", label: "Optimal Load",  value: `${d.utilizationMembers.optimal} Members` },
                  { dot: "bg-red-700",   label: "Over Capacity", value: `${d.utilizationMembers.over} Members`    },
                  { dot: "bg-slate-200", label: "Underutilized", value: `${d.utilizationMembers.under} Members`   },
                ].map((row, i) => (
                  <div key={i} className="flex justify-between items-center text-sm font-medium">
                    <div className="flex items-center gap-2.5">
                      <div className={`w-2.5 h-2.5 rounded-full shrink-0 ${row.dot}`} />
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

              <button
                onClick={() => onNavigate?.("pm-tasks", { view: "board" })}
                className="w-full py-3 bg-slate-50 text-slate-900 text-sm font-bold rounded-2xl hover:bg-slate-100 transition-all"
              >
                Adjust Workload
              </button>
            </SectionCard>
          </motion.div>
        </AnimatePresence>

      </div>
    </div>
  )
}

