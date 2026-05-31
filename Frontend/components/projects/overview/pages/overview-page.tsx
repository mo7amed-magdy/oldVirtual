"use client"

import { useState, useMemo } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  Folder,
  CheckCircle2,
  Clock,
  AlertCircle,
  Circle,
  Users,
  DollarSign,
  Activity,
  ExternalLink,
  ArrowUpRight,
  ArrowDownRight,
  Ban,
  Loader2,
  X,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useTheme } from "@/components/providers/theme-context"
import { dark, light } from "@/constants/ui/people"
import type { ProjectOverviewCore } from "@/lib/api/project-overview"
import { OverviewSkeleton } from "../skeletons"
import {
  MAX_TASKS_BREAKDOWN,
  MAX_TASKS_PER_PROJECT,
  TASK_PANEL_HEIGHT_CLASS,
} from "../lib/constants"
import { sortProjectsForOverview } from "../lib/overview-sort"
import {
  mapCoreProjects,
  mapPanelActivity,
  mapPanelClient,
  mapPanelTask,
  type OverviewProject,
  type OverviewTaskCard,
  type ProjectActivityRow,
  type OverviewClientRow,
} from "../lib/mappers"
import { useProjectOverview } from "../hooks/use-project-overview"

type TaskStatus = OverviewTaskCard["status"]

// ─── Helpers ──────────────────────────────────────────────────────────────────

const HEALTH_CONFIG = {
  on_track: { label: "On Track", color: "text-emerald-600", bg: "bg-emerald-50",  dot: "bg-emerald-500" },
  at_risk:  { label: "At Risk",  color: "text-amber-600",   bg: "bg-amber-50",    dot: "bg-amber-500"   },
  stalled:  { label: "Stalled",  color: "text-slate-400",   bg: "bg-slate-100",   dot: "bg-slate-300"   },
}

const STATUS_CONFIG = {
  todo:        { label: "To do",       color: "text-slate-500",  bg: "bg-slate-100",   icon: <Circle className="w-3 h-3" />       },
  in_progress: { label: "In Progress", color: "text-blue-600",   bg: "bg-blue-50",     icon: <Clock className="w-3 h-3" />        },
  in_review:   { label: "In Review",   color: "text-amber-600",  bg: "bg-amber-50",    icon: <AlertCircle className="w-3 h-3" />  },
  blocked:     { label: "Blocked",     color: "text-red-600",     bg: "bg-red-50",      icon: <Ban className="w-3 h-3" />          },
  done:        { label: "Done",        color: "text-emerald-600", bg: "bg-emerald-50", icon: <CheckCircle2 className="w-3 h-3" /> },
}

const PRIORITY_COLORS = {
  low: "text-slate-400", medium: "text-blue-500", high: "text-amber-600", urgent: "text-red-500",
}

const CLIENT_STATUS = {
  active:    { label: "Active",     color: "text-emerald-600", bg: "bg-emerald-50"  },
  archived:  { label: "Archived",   color: "text-slate-400",   bg: "bg-slate-100"  },
}

function fmt$(n: number) {
  return n >= 1000 ? `$${(n / 1000).toFixed(1)}k` : `$${n}`
}

function BudgetBar({ used, total, mini = false }: { used: number; total: number; mini?: boolean }) {
  const pct = Math.min(Math.round((used / total) * 100), 100)
  const color = pct >= 100 ? "bg-red-500" : pct >= 85 ? "bg-amber-500" : "bg-emerald-500"
  return (
    <div className={cn("flex items-center gap-2", mini && "gap-1.5")}>
      <div className={cn("bg-slate-100 rounded-full overflow-hidden", mini ? "w-16 h-1" : "w-24 h-1.5")}>
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.6 }}
          className={cn("h-full rounded-full", color)}
        />
      </div>
      {!mini && <span className="text-xs text-slate-500">{fmt$(used)}<span className="text-slate-300">/{fmt$(total)}</span></span>}
    </div>
  )
}

// ─── Section: Summary Stats ───────────────────────────────────────────────────

function SummaryStats({ summary, isDark = false }: { summary: ProjectOverviewCore["summary"]; isDark?: boolean }) {
  const { activeProjects, onTrack, tasksDone, tasksTotal, budgetSpent, budgetTotal, teamMembers } = summary

  const stats = [
    { icon: <Folder className="w-5 h-5" />, bg: "bg-indigo-500", label: "Active Projects", value: String(activeProjects), sub: `${onTrack} on track`, trend: "up" as const },
    { icon: <CheckCircle2 className="w-5 h-5" />, bg: "bg-emerald-500", label: "Tasks Completed", value: `${tasksDone}/${tasksTotal}`, sub: tasksTotal > 0 ? `${Math.round((tasksDone / tasksTotal) * 100)}% completion` : "0% completion", trend: "up" as const },
    { icon: <DollarSign className="w-5 h-5" />, bg: "bg-amber-500", label: "Budget Used", value: fmt$(budgetSpent), sub: `of ${fmt$(budgetTotal)} total`, trend: "up" as const },
    { icon: <Users className="w-5 h-5" />, bg: "bg-cyan-500", label: "Team Members", value: String(teamMembers), sub: `across ${activeProjects} projects`, trend: "up" as const },
  ]

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((s, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.06 }}
          className={cn("rounded-2xl p-5 border shadow-sm", isDark ? "bg-[#0c1324] border-[#3d4a3d]/40" : "bg-white border-slate-100")}
        >
          <div className="flex items-start justify-between mb-3">
            <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center text-white", s.bg)}>
              {s.icon}
            </div>
            {s.trend === "up"
              ? <ArrowUpRight className="w-4 h-4 text-emerald-500" />
              : <ArrowDownRight className="w-4 h-4 text-red-400" />
            }
          </div>
          <p className="text-2xl font-bold text-slate-800">{s.value}</p>
          <p className="text-sm text-slate-500 mt-0.5">{s.label}</p>
          <p className="text-xs text-slate-400 mt-1">{s.sub}</p>
        </motion.div>
      ))}
    </div>
  )
}

// ─── Section: Project Health Grid ────────────────────────────────────────────

function ProjectHealthGrid({
  projects,
  isDark = false,
  onNavigate,
  className,
}: {
  projects: OverviewProject[]
  isDark?: boolean
  onNavigate?: (id: string) => void
  className?: string
}) {
  const activeProjects = projects.slice(0, 7)

  function getRowClass(health: string) {
    const hCfg = HEALTH_CONFIG[health as keyof typeof HEALTH_CONFIG]
    return hCfg ? `border-l-4 ${health === 'on_track' ? 'border-l-emerald-400' : health === 'at_risk' ? 'border-l-amber-400' : 'border-l-slate-300'}` : ''
  }

  return (
    <div
      className={cn(
        "flex min-h-0 flex-col overflow-hidden rounded-2xl border shadow-sm",
        isDark ? "bg-[#0c1324] border-[#3d4a3d]/40" : "bg-white border-slate-100",
        className,
      )}
    >
      <div className={cn("flex shrink-0 items-center justify-between border-b px-6 py-4", isDark ? "border-[#3d4a3d]/40" : "border-slate-50")}>
        <div className="flex items-center gap-2">
          <Folder className="w-4 h-4 text-slate-400" />
          <h3 className="text-sm font-bold text-slate-800">Projects Overview</h3>
          <span className="text-[10px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full font-semibold">{activeProjects.length}</span>
        </div>
        <button 
          onClick={() => onNavigate?.("pm-projects")}
          className="text-xs text-green-700 font-semibold hover:underline flex items-center gap-1"
        >
          All projects <ExternalLink className="w-3 h-3" />
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-auto scrollbar-hide">
      <table className="w-full h-full">
        <colgroup>
          <col className="w-[34%]" />
          <col className="w-[16%]" />
          <col className="w-[18%]" />
          <col className="w-[18%]" />
          <col className="w-[14%]" />
        </colgroup>
        <thead className="sticky top-0 z-10">
          <tr className={cn("border-b bg-slate-50/50", isDark ? "border-[#3d4a3d]/40 bg-[#191f31]/80" : "border-slate-50")}>
            <th className="text-left text-[10px] font-semibold text-slate-400 uppercase tracking-wider px-6 py-2.5">Project</th>
            <th className="text-left text-[10px] font-semibold text-slate-400 uppercase tracking-wider px-4 py-2.5">Health</th>
            <th className="text-left text-[10px] font-semibold text-slate-400 uppercase tracking-wider px-4 py-2.5">Progress</th>
            <th className="text-left text-[10px] font-semibold text-slate-400 uppercase tracking-wider px-4 py-2.5">Budget</th>
            <th className="text-left text-[10px] font-semibold text-slate-400 uppercase tracking-wider px-4 py-2.5">Members</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-50">
          {activeProjects.map((p, i) => {
            const hCfg = HEALTH_CONFIG[p.health as keyof typeof HEALTH_CONFIG]
            const todoPct = p.todos.total > 0 ? Math.round((p.todos.done / p.todos.total) * 100) : 0
            return (
              <motion.tr
                key={p.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.05 + i * 0.05 }}
                onClick={() => onNavigate?.("pm-projects")}
                className="hover:bg-slate-50/60 transition-colors group cursor-pointer"
              >
                <td className="px-6 py-3.5">
                  <div className="flex items-center gap-2.5">
                    <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: p.color }} />
                    <span className="text-sm font-medium text-slate-700">{p.name}</span>
                  </div>
                </td>
                <td className="px-4 py-3.5">
                  <span className={cn("text-[10px] font-bold px-2 py-1 rounded-full", hCfg.color, hCfg.bg)}>
                    {hCfg.label}
                  </span>
                </td>
                <td className="px-4 py-3.5">
                  <div className="flex items-center gap-2">
                    <div className="w-20 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${todoPct}%` }}
                        transition={{ duration: 0.6, delay: 0.1 + i * 0.05 }}
                        className="h-full rounded-full"
                        style={{ backgroundColor: p.color }}
                      />
                    </div>
                    <span className="text-xs text-slate-500">{todoPct}%</span>
                  </div>
                </td>
                <td className="px-4 py-3.5">
                  {p.budget?.total
                    ? <BudgetBar used={p.budget.spent} total={p.budget.total} mini />
                    : <span className="text-xs text-slate-300">—</span>
                  }
                </td>
                <td className="px-4 py-3.5">
                  <span className="text-sm text-slate-600">
                    {p.members}
                    {p.memberLimit && <span className="text-slate-300">/{p.memberLimit}</span>}
                  </span>
                </td>
              </motion.tr>
            )
          })}
        </tbody>
      </table>
      </div>
    </div>
  )
}

// ─── Section: Tasks by Status ─────────────────────────────────────────────────

function TasksBreakdown({
  tasks,
  projectNames,
  assigneeNames,
  isDark = false,
  onNavigate,
  className,
}: {
  tasks: OverviewTaskCard[]
  projectNames: Record<string, string>
  assigneeNames: Record<string, string>
  isDark?: boolean
  onNavigate?: (id: string) => void
  className?: string
}) {
  const [activeStatus, setActiveStatus] = useState<string | null>(null)
  const [selectedTask, setSelectedTask] = useState<OverviewTaskCard | null>(null)

  const grouped = useMemo(() => {
    const g: Record<string, OverviewTaskCard[]> = { todo: [], in_progress: [], in_review: [], blocked: [], done: [] }
    tasks.forEach(t => g[t.status]?.push(t))
    return g
  }, [tasks])

  const statusKeys: TaskStatus[] = ["todo", "in_progress", "in_review", "blocked", "done"]

  const filteredTasks = useMemo(
    () => tasks.filter(t => !activeStatus || t.status === activeStatus),
    [tasks, activeStatus],
  )

  const visibleTasks = useMemo(
    () => filteredTasks.slice(0, MAX_TASKS_BREAKDOWN),
    [filteredTasks],
  )

  return (
    <div className={cn("flex flex-col overflow-hidden rounded-2xl border shadow-sm", TASK_PANEL_HEIGHT_CLASS, isDark ? "bg-[#0c1324] border-[#3d4a3d]/40" : "bg-white border-slate-100", className)}>
      <div className={cn("flex items-center justify-between px-6 py-4 border-b", isDark ? "border-[#3d4a3d]/40" : "border-slate-50")}>
        <div className="flex items-center gap-2">
          <CheckCircle2 className={cn("w-4 h-4", isDark ? "text-[#dce1fb]/50" : "text-slate-400")} />
          <h3 className={cn("text-sm font-bold", isDark ? "text-[#dce1fb]" : "text-slate-800")}>Tasks Breakdown</h3>
          <span className={cn("text-[10px] px-2 py-0.5 rounded-full font-semibold", isDark ? "bg-[#2e3447] text-[#dce1fb]/70" : "bg-slate-100 text-slate-500")}>{tasks.length}</span>
        </div>
        <div className="flex items-center gap-3">
          {/* Status filter pills */}
          <div className="flex items-center gap-1.5">
            {statusKeys.map(s => {
              const cfg = STATUS_CONFIG[s]
              const isActive = activeStatus === s
              return (
                <button
                  key={s}
                  onClick={() => setActiveStatus(isActive ? null : s)}
                  className={cn(
                    "flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold transition-all",
                    isActive ? `${cfg.bg} ${cfg.color}` : (isDark ? "bg-[#2e3447] text-[#dce1fb]/50 hover:bg-[#3d4a3d]/40" : "bg-slate-100 text-slate-400 hover:bg-slate-200")
                  )}
                >
                  {cfg.icon}
                  {grouped[s]?.length || 0}
                </button>
              )
            })}
          </div>
          <button
            onClick={() => onNavigate?.("pm-tasks")}
            className="text-xs text-green-700 font-semibold hover:underline flex items-center gap-1"
          >
            View all <ExternalLink className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Task grid — 2 cols, max 6 visible */}
      <div className="grid min-h-0 flex-1 grid-cols-1 gap-2 overflow-hidden p-4 md:grid-cols-2">
        <AnimatePresence>
          {filteredTasks.length === 0 ? (
            <div className="col-span-1 md:col-span-2 flex flex-1 flex-col items-center justify-center px-6 py-12">
              <div className={cn("w-12 h-12 rounded-full flex items-center justify-center mb-3", isDark ? "bg-[#191f31]" : "bg-slate-100")}>
                <CheckCircle2 className={cn("w-6 h-6", isDark ? "text-[#3d4a3d]" : "text-slate-300")} />
              </div>
              <p className={cn("text-sm font-medium", isDark ? "text-[#dce1fb]" : "text-slate-700")}>
                {activeStatus ? `No ${activeStatus.replace('_', ' ')} tasks` : "No tasks found"}
              </p>
              <p className={cn("text-xs text-slate-400 mt-1")}>
                {activeStatus ? "Try selecting a different status" : "Create tasks to track project progress"}
              </p>
            </div>
          ) : (
            visibleTasks
              .map((task, i) => {
                const sCfg = STATUS_CONFIG[task.status]
                const pColor = PRIORITY_COLORS[task.priority]
                const projectName = projectNames[task.projectId] || "Unknown"
                const assigneeName = task.assignedTo ? (assigneeNames[task.assignedTo] || "Unknown") : "Unassigned"
                return (
                  <motion.div
                    key={task.id}
                    layout
                    initial={{ opacity: 0, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ delay: i * 0.03 }}
                    onClick={() => setSelectedTask(task)}
                    className={cn("flex items-start gap-3 p-3 rounded-xl transition-colors group border border-transparent cursor-pointer", isDark ? "hover:bg-[#2e3447] hover:border-[#3d4a3d]/40" : "hover:bg-slate-50 hover:border-slate-100")}
                  >
                    <span className={cn("mt-0.5", sCfg.color)}>{sCfg.icon}</span>
                    <div className="flex-1 min-w-0">
                      <p className={cn("text-sm font-medium truncate", task.status === "done" ? "line-through text-slate-400" : (isDark ? "text-[#dce1fb]" : "text-slate-700"))}>
                        {task.title}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-[10px] text-slate-400 truncate">{projectName}</span>
                        <span className="text-slate-200">·</span>
                        <span className={cn("text-[10px] font-semibold", pColor)}>{task.priority}</span>
                      </div>
                    </div>
                    <span className="text-[10px] text-slate-400 shrink-0 mt-0.5">{assigneeName}</span>
                  </motion.div>
                )
              })
          )}
        </AnimatePresence>
      </div>

      {/* Task Detail Dialog */}
      <AnimatePresence>
        {selectedTask && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
            onClick={() => setSelectedTask(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.15 }}
              className={cn(
                "w-full max-w-lg rounded-2xl shadow-xl overflow-hidden",
                isDark ? "bg-[#0c1324] border border-[#3d4a3d]/40" : "bg-white border border-slate-200"
              )}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className={cn("flex items-center justify-between px-6 py-4 border-b", isDark ? "border-[#3d4a3d]/40" : "border-slate-100")}>
                <div className="flex items-center gap-2">
                  {STATUS_CONFIG[selectedTask.status]?.icon}
                  <h3 className={cn("text-lg font-bold", isDark ? "text-[#dce1fb]" : "text-slate-800")}>
                    Task Details
                  </h3>
                </div>
                <button
                  onClick={() => setSelectedTask(null)}
                  className={cn("p-1 rounded-lg transition-colors", isDark ? "hover:bg-[#2e3447]" : "hover:bg-slate-100")}
                >
                  <X className="w-5 h-5 text-slate-400" />
                </button>
              </div>

              {/* Content */}
              <div className="p-6 space-y-4">
                {/* Title */}
                <div>
                  <label className={cn("text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1 block")}>
                    Title
                  </label>
                  <p className={cn("text-sm font-medium", isDark ? "text-[#dce1fb]" : "text-slate-700")}>
                    {selectedTask.title}
                  </p>
                </div>

                {/* Status */}
                <div className="flex items-center gap-4">
                  <div className="flex-1">
                    <label className={cn("text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1 block")}>
                      Status
                    </label>
                    <span className={cn("text-xs font-bold px-2 py-1 rounded-full", STATUS_CONFIG[selectedTask.status]?.color, STATUS_CONFIG[selectedTask.status]?.bg)}>
                      {STATUS_CONFIG[selectedTask.status]?.label}
                    </span>
                  </div>
                  <div className="flex-1">
                    <label className={cn("text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1 block")}>
                      Priority
                    </label>
                    <span className={cn("text-xs font-semibold", PRIORITY_COLORS[selectedTask.priority])}>
                      {selectedTask.priority}
                    </span>
                  </div>
                </div>

                {/* Project */}
                <div>
                  <label className={cn("text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1 block")}>
                    Project
                  </label>
                  <p className={cn("text-sm", isDark ? "text-[#dce1fb]/80" : "text-slate-600")}>
                    {projectNames[selectedTask.projectId] || "Unknown"}
                  </p>
                </div>

                {/* Assignee */}
                <div>
                  <label className={cn("text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1 block")}>
                    Assigned To
                  </label>
                  <p className={cn("text-sm", isDark ? "text-[#dce1fb]/80" : "text-slate-600")}>
                    {selectedTask.assignedTo ? (assigneeNames[selectedTask.assignedTo] || "Unknown") : "Unassigned"}
                  </p>
                </div>
              </div>

              {/* Footer */}
              <div className={cn("flex justify-end px-6 py-4 border-t", isDark ? "border-[#3d4a3d]/40" : "border-slate-100")}>
                <button
                  onClick={() => {
                    setSelectedTask(null)
                    onNavigate?.("pm-tasks")
                  }}
                  className={cn(
                    "px-4 py-2 rounded-lg text-sm font-semibold transition-colors",
                    isDark ? "bg-[#4be277] text-[#0c1324] hover:bg-[#4be277]/90" : "bg-green-600 text-white hover:bg-green-700"
                  )}
                >
                  View in Tasks
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// ─── Section: Client Budgets ──────────────────────────────────────────────────

function ClientBudgets({ clients, isDark = false, onNavigate }: { clients: OverviewClientRow[]; isDark?: boolean; onNavigate?: (id: string) => void }) {
  const activeClients = clients.filter(c => c.status === "active").slice(0, 6)

  return (
    <div className={cn("rounded-2xl border shadow-sm overflow-hidden min-h-[300px] flex flex-col", isDark ? "bg-[#0c1324] border-[#3d4a3d]/40" : "bg-white border-slate-100")}>
      <div className={cn("flex items-center justify-between px-6 py-4 border-b", isDark ? "border-[#3d4a3d]/40" : "border-slate-50")}>
        <div className="flex items-center gap-2">
          <DollarSign className="w-4 h-4 text-slate-400" />
          <h3 className="text-sm font-bold text-slate-800">Client Budgets</h3>
        </div>
        <button
          onClick={() => onNavigate?.("pm-clients")}
          className="text-xs text-green-700 font-semibold hover:underline flex items-center gap-1"
        >
          Manage <ExternalLink className="w-3 h-3" />
        </button>
      </div>
      <div className="divide-y divide-slate-50 flex-1">
        {activeClients.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-6 py-12">
            <div className={cn("w-12 h-12 rounded-full flex items-center justify-center mb-3", isDark ? "bg-[#191f31]" : "bg-slate-100")}>
              <DollarSign className={cn("w-6 h-6", isDark ? "text-[#3d4a3d]" : "text-slate-300")} />
            </div>
            <p className={cn("text-sm font-medium", isDark ? "text-[#dce1fb]" : "text-slate-700")}>No active clients</p>
            <p className={cn("text-xs text-slate-400 mt-1")}>Add clients to track their budgets</p>
          </div>
        ) : (
          activeClients.map((c, i) => {
            const projectCount = c.projectIds.length
            const used = c.budgetUsed
            const total = c.budgetTotal
            const pct = total > 0 ? Math.min(Math.round((used / total) * 100), 100) : 0
            const sCfg = CLIENT_STATUS[c.status]
            const barColor = pct >= 100 ? "bg-red-500" : pct >= 85 ? "bg-amber-500" : "bg-emerald-500"
            return (
              <motion.div
                key={c.id}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 + i * 0.07 }}
                className="px-6 py-4 hover:bg-slate-50/60 transition-colors"
              >
              <div className="flex items-start justify-between mb-2.5">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-slate-800">{c.name}</span>
                    <span className={cn("text-[10px] font-bold px-2 py-0.5 rounded-full", sCfg.color, sCfg.bg)}>
                      {sCfg.label}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">{projectCount} project{projectCount !== 1 ? "s" : ""} · {c.email || "—"}</p>
                </div>
                {total > 0 && (
                  <div className="text-right">
                    <p className={cn("text-sm font-bold", pct >= 100 ? "text-red-500" : "text-slate-700")}>{fmt$(used)}</p>
                    <p className="text-xs text-slate-400">of {fmt$(total)}</p>
                  </div>
                )}
              </div>
              {total > 0 && (
                <>
                  <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.7, delay: 0.15 + i * 0.07 }}
                      className={cn("h-full rounded-full", barColor)}
                    />
                  </div>
                  <div className="flex justify-between mt-1.5">
                    <span className="text-[10px] text-slate-400">{pct}% used</span>
                    <span className="text-[10px] text-slate-400">{fmt$(total - used < 0 ? 0 : total - used)} remaining</span>
                  </div>
                </>
              )}
            </motion.div>
          )
        })
        )}
      </div>
    </div>
  )
}

// ─── Section: Activity Heatmap (tasks per project) ───────────────────────────

function ActivitySummary({ activity, isDark = false, className }: { activity: ProjectActivityRow[]; isDark?: boolean; className?: string }) {
  const projectActivity = useMemo(
    () => activity.slice(0, MAX_TASKS_PER_PROJECT),
    [activity],
  )

  return (
    <div className={cn("flex flex-col overflow-hidden rounded-2xl border shadow-sm", TASK_PANEL_HEIGHT_CLASS, isDark ? "bg-[#0c1324] border-[#3d4a3d]/40" : "bg-white border-slate-100", className)}>
      <div className={cn("flex items-center gap-2 px-6 py-4 border-b", isDark ? "border-[#3d4a3d]/40" : "border-slate-50")}>
        <Activity className={cn("w-4 h-4", isDark ? "text-[#dce1fb]/50" : "text-slate-400")} />
        <h3 className={cn("text-sm font-bold", isDark ? "text-[#dce1fb]" : "text-slate-800")}>Tasks per Project</h3>
      </div>
      <div className="flex min-h-0 flex-1 flex-col justify-between p-4">
        <div className="flex flex-col gap-4">
        {projectActivity.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-6 py-12">
            <div className={cn("w-12 h-12 rounded-full flex items-center justify-center mb-3", isDark ? "bg-[#191f31]" : "bg-slate-100")}>
              <Activity className={cn("w-6 h-6", isDark ? "text-[#3d4a3d]" : "text-slate-300")} />
            </div>
            <p className={cn("text-sm font-medium", isDark ? "text-[#dce1fb]" : "text-slate-700")}>No tasks found</p>
            <p className={cn("text-xs text-slate-400 mt-1")}>Projects with tasks will appear here</p>
          </div>
        ) : (
          projectActivity.map((p, i) => {
            return (
          <motion.div
            key={p.id}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.06 }}
          >
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: p.color }} />
                <span className={cn("text-xs font-medium truncate max-w-[140px]", isDark ? "text-[#dce1fb]" : "text-slate-700")}>{p.name}</span>
              </div>
              <div className="flex items-center gap-2 text-[10px] text-slate-400">
                <span className="text-emerald-600 font-semibold">{p.done} done</span>
                <span>·</span>
                <span>{p.total} total</span>
              </div>
            </div>
            {/* Stacked bar */}
            <div className="flex h-2 rounded-full overflow-hidden gap-px">
              {p.done > 0        && <div className="bg-emerald-400" style={{ width: `${(p.done / p.total) * 100}%` }} />}
              {p.in_progress > 0 && <div className="bg-blue-400"    style={{ width: `${(p.in_progress / p.total) * 100}%` }} />}
              {p.in_review > 0   && <div className="bg-amber-400"   style={{ width: `${(p.in_review / p.total) * 100}%` }} />}
              {p.blocked > 0     && <div className="bg-red-400"     style={{ width: `${(p.blocked / p.total) * 100}%` }} />}
              {p.todo > 0        && <div className="bg-slate-200"   style={{ width: `${(p.todo / p.total) * 100}%` }} />}
            </div>
          </motion.div>
            )
          })
        )}
        </div>
        {/* Legend */}
        {projectActivity.length > 0 && (
          <div className="flex items-center gap-4 pt-3 mt-auto">
            {[
              { color: "bg-emerald-400", label: "Done" },
              { color: "bg-blue-400",    label: "In Progress" },
              { color: "bg-amber-400",   label: "In Review" },
              { color: "bg-red-400",     label: "Blocked" },
              { color: "bg-slate-200",   label: "To do" },
            ].map(l => (
              <div key={l.label} className="flex items-center gap-1.5">
                <div className={cn("w-2 h-2 rounded-full", l.color)} />
                <span className="text-[10px] text-slate-400">{l.label}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function BelowFoldPanels({
  isDark,
  onNavigate,
  belowFoldRef,
  isPanelsLoading,
  panelsError,
  onRetryPanels,
  tasks,
  projectNames,
  assigneeNames,
  activity,
  clients,
}: {
  isDark: boolean
  onNavigate?: (id: string) => void
  belowFoldRef: (node: HTMLElement | null) => void
  isPanelsLoading: boolean
  panelsError: Error | null
  onRetryPanels: () => void
  tasks: OverviewTaskCard[]
  projectNames: Record<string, string>
  assigneeNames: Record<string, string>
  activity: ProjectActivityRow[]
  clients: OverviewClientRow[]
}) {
  if (isPanelsLoading && tasks.length === 0) {
    return (
      <section ref={belowFoldRef} className="mt-6 flex flex-col items-center justify-center gap-3 py-16">
        <Loader2 className="h-8 w-8 animate-spin text-slate-400" />
        <p className={cn("text-sm", isDark ? "text-[#dce1fb]/70" : "text-slate-500")}>Loading details…</p>
      </section>
    )
  }

  if (panelsError && tasks.length === 0) {
    return (
      <section ref={belowFoldRef} className="mt-6 flex flex-col items-center gap-3 py-12">
        <p className="text-sm text-red-500">{panelsError.message}</p>
        <button
          type="button"
          onClick={onRetryPanels}
          className="text-xs font-semibold text-green-700 hover:underline"
        >
          Retry
        </button>
      </section>
    )
  }

  return (
    <section ref={belowFoldRef} className="mt-6 flex flex-col gap-6">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-2"
      >
        <TasksBreakdown
          tasks={tasks}
          projectNames={projectNames}
          assigneeNames={assigneeNames}
          isDark={isDark}
          onNavigate={onNavigate}
          className="h-full"
        />
        <ActivitySummary activity={activity} isDark={isDark} className="h-full" />
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <ClientBudgets clients={clients} isDark={isDark} onNavigate={onNavigate} />
      </motion.div>
    </section>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────────

export function ProjectManagementOverview({ onNavigate }: { onNavigate?: (id: string) => void }) {
  const { isDark } = useTheme()

  const {
    core,
    panels,
    isCoreLoading,
    isPanelsLoading,
    panelsError,
    loadPanels,
    belowFoldRef,
  } = useProjectOverview()

  const projects = useMemo(() => (core ? mapCoreProjects(core) : []), [core])

  const sortedActiveProjects = useMemo(
    () => sortProjectsForOverview(projects.filter(p => p.status === "active")),
    [projects],
  )

  const projectNames = useMemo(
    () => Object.fromEntries(projects.map(p => [p.id, p.name])),
    [projects],
  )

  const panelTasks = useMemo(
    () => (panels ? panels.tasks.map(mapPanelTask) : []),
    [panels],
  )

  const panelActivity = useMemo(
    () => (panels ? panels.projectActivity.map(mapPanelActivity) : []),
    [panels],
  )

  const panelClients = useMemo(
    () => (panels ? panels.clients.map(mapPanelClient) : []),
    [panels],
  )

  const assigneeNames = panels?.assignees ?? {}

  if (isCoreLoading || !core) {
    return <OverviewSkeleton isDark={isDark} />
  }

  return (
    <motion.div className="flex h-full min-h-0 flex-col overflow-hidden">
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-4 pt-2 pb-6 scrollbar-hide">
        {/* Above the fold: stats + projects table fill viewport */}
        <section className="flex min-h-full flex-col gap-4">
          <motion.div className="shrink-0" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <SummaryStats summary={core.summary} isDark={isDark} />
          </motion.div>

          <motion.div
            className="flex min-h-0 flex-1 flex-col"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 }}
          >
            <ProjectHealthGrid
              projects={sortedActiveProjects}
              isDark={isDark}
              onNavigate={onNavigate}
              className="h-full min-h-0 flex-1"
            />
          </motion.div>
        </section>

        <BelowFoldPanels
          isDark={isDark}
          onNavigate={onNavigate}
          belowFoldRef={belowFoldRef}
          isPanelsLoading={isPanelsLoading}
          panelsError={panelsError}
          onRetryPanels={() => void loadPanels()}
          tasks={panelTasks}
          projectNames={projectNames}
          assigneeNames={assigneeNames}
          activity={panelActivity}
          clients={panelClients}
        />
      </div>
    </motion.div>
  )
}