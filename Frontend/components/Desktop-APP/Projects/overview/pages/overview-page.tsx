"use client"

import { useState, useMemo, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  Folder,
  CheckCircle2,
  Clock,
  AlertCircle,
  Circle,
  Users,
  DollarSign,
  TrendingUp,
  Activity,
  ChevronDown,
  ExternalLink,
  MoreHorizontal,
  ArrowUpRight,
  ArrowDownRight,
  Ban,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useTheme } from "@/components/Desktop-APP/theme-context"
import { dark, light } from "@/constants/ui/people"
import { useCachedMultiList } from "@/components/Desktop-APP/people/shared/hooks"
import { readCache } from "@/components/Desktop-APP/people/shared/hooks/list-cache-registry"
import { getProjects, getTasks, getClients, fetchEnrichedProjects, loadProjectListContext, type EnrichedProjectListContext } from "@/lib/api"
import { OverviewSkeleton } from "../skeletons"
import type { Project as ApiProject } from "@/lib/api/projects"
import type { Client, ClientStatus } from "../../clients/types"
import type { Member } from "@/types/people/members"
import { getMembers } from "@/lib/api/members"
import { rowTransition } from "../../tasks/lib"

// ─── Types ─────────────────────────────────────────────────────────────────────

type TaskStatus = "todo" | "in_progress" | "in_review" | "blocked" | "done"
type Priority = "low" | "medium" | "high" | "urgent"
type ProjectHealth = "on_track" | "at_risk" | "stalled"

interface Task {
  id: string
  title: string
  description: string
  status: TaskStatus
  priority: Priority
  assignedTo: string | null
  projectId: string
  dueDate: string | null
  completed: boolean
  orderIndex: number
  subtasks?: any[]
  createdAt: string
  createdBy: string
  updatedBy: string
}

interface Project {
  id: string
  name: string
  color: string
  status: "active" | "archived"
  teams: string[]
  members: number
  memberLimit: number | null
  todos: { done: number; total: number }
  budget: { spent: number; total: number | null; currency: string } | null
  health: ProjectHealth
}

const PROJECT_COLOR_POOL = ["#6366f1", "#22c55e", "#f59e0b", "#ec4899", "#14b8a6", "#8b5cf6", "#0ea5e9"]

// ─── Helpers ──────────────────────────────────────────────────────────────────

const HEALTH_CONFIG = {
  on_track: { label: "On Track", color: "text-emerald-600", bg: "bg-emerald-50",  dot: "bg-emerald-500" },
  at_risk:  { label: "At Risk",  color: "text-amber-600",   bg: "bg-amber-50",    dot: "bg-amber-500"   },
  stalled:  { label: "Stalled",  color: "text-slate-400",   bg: "bg-slate-100",   dot: "bg-slate-300"   },
}

function mapApiProject(
  p: ApiProject,
  idx: number,
  ctx: EnrichedProjectListContext,
  tasks: Task[],
): Project {
  const id = p.id || `project-${idx}`
  const budgetRow = ctx.budgetsByProject.get(id)
  const teams = ctx.teamNamesByProject.get(id) ?? []
  const members = ctx.memberCountByProject.get(id) ?? 0
  const memberLimit = ctx.memberLimitByProject.get(id) ?? null

  const projectTasks = tasks.filter(t => t.projectId === id)
  const doneTasks = projectTasks.filter(t => t.status === "done").length

  return {
    id,
    name: p.name || `Project ${idx + 1}`,
    color: PROJECT_COLOR_POOL[idx % PROJECT_COLOR_POOL.length]!,
    status: p.status === "archived" ? "archived" : "active",
    teams,
    members: members > 0 ? members : 1,
    memberLimit,
    todos: { done: doneTasks, total: projectTasks.length },
    budget: budgetRow
      ? {
          spent: 0,
          total: budgetRow.cost,
          currency: "$",
        }
      : null,
    health: calculateProjectHealth(p.status, projectTasks),
  }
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

function calculateProjectHealth(status: string, projectTasks: Task[]): ProjectHealth {
  if (status === "archived") return "stalled"
  
  if (projectTasks.length === 0) return "on_track"
  
  const completedTasks = projectTasks.filter(t => t.status === "done").length
  const progress = completedTasks / projectTasks.length
  
  if (progress >= 0.7) return "on_track"
  if (progress >= 0.3) return "at_risk"
  return "stalled"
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

function SummaryStats({ projects, tasks, isDark = false }: { projects: Project[]; tasks: Task[]; isDark?: boolean }) {
  const t = isDark ? dark : light
  const totalProjects = projects.filter(p => p.status === "active").length
  const onTrack = projects.filter(p => p.health === "on_track" && p.status === "active").length
  const totalTasks = tasks.length
  const doneTasks = tasks.filter(t => t.status === "done").length
  const totalBudget = projects.reduce((s, p) => s + (p.budget?.total ?? 0), 0)
  const spentBudget = projects.reduce((s, p) => s + (p.budget?.spent ?? 0), 0)
  const totalMembers = projects.reduce((s, p) => s + p.members, 0)

  const stats = [
    { icon: <Folder className="w-5 h-5" />, bg: "bg-indigo-500", label: "Active Projects", value: String(totalProjects), sub: `${onTrack} on track`, trend: "up" as const },
    { icon: <CheckCircle2 className="w-5 h-5" />, bg: "bg-emerald-500", label: "Tasks Completed", value: `${doneTasks}/${totalTasks}`, sub: totalTasks > 0 ? `${Math.round((doneTasks/totalTasks)*100)}% completion` : "0% completion", trend: "up" as const },
    { icon: <DollarSign className="w-5 h-5" />, bg: "bg-amber-500", label: "Budget Used", value: fmt$(spentBudget), sub: `of ${fmt$(totalBudget)} total`, trend: "up" as const },
    { icon: <Users className="w-5 h-5" />, bg: "bg-cyan-500", label: "Team Members", value: String(totalMembers), sub: `across ${totalProjects} projects`, trend: "up" as const },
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

function ProjectHealthGrid({ projects, isDark = false, onNavigate }: { projects: Project[]; isDark?: boolean; onNavigate?: (id: string) => void }) {
  const t = isDark ? dark : light
  const activeProjects = projects.filter(p => p.status === "active")

  return (
    <div className={cn("rounded-2xl border shadow-sm overflow-hidden", isDark ? "bg-[#0c1324] border-[#3d4a3d]/40" : "bg-white border-slate-100")}>
      <div className={cn("flex items-center justify-between px-6 py-4 border-b", isDark ? "border-[#3d4a3d]/40" : "border-slate-50")}>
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
      <table className="w-full">
        <thead>
          <tr className="border-b border-slate-50 bg-slate-50/50">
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
  )
}

// ─── Section: Tasks by Status ─────────────────────────────────────────────────

function TasksBreakdown({ tasks, projects, members, isDark = false, onNavigate }: { tasks: Task[]; projects: Project[]; members: Member[]; isDark?: boolean; onNavigate?: (id: string) => void }) {
  const t = isDark ? dark : light
  const [activeStatus, setActiveStatus] = useState<string | null>(null)

  const grouped = useMemo(() => {
    const g: Record<string, Task[]> = { todo: [], in_progress: [], in_review: [], blocked: [], done: [] }
    tasks.forEach(t => g[t.status]?.push(t))
    return g
  }, [tasks])

  const statusKeys: TaskStatus[] = ["todo", "in_progress", "in_review", "blocked", "done"]

  const projectNames = useMemo(() => 
    Object.fromEntries(projects.map(p => [p.id, p.name])),
    [projects]
  )

  const memberNames = useMemo(() => 
    Object.fromEntries(members.map(m => [m.id, m.name])),
    [members]
  )

  return (
    <div className={cn("rounded-2xl border shadow-sm overflow-hidden min-h-[300px] flex flex-col", isDark ? "bg-[#0c1324] border-[#3d4a3d]/40" : "bg-white border-slate-100")}>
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

      {/* Task grid — 2 cols */}
      <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-2 flex-1 overflow-auto scrollbar-hide">
        <AnimatePresence>
          {tasks.filter(t => !activeStatus || t.status === activeStatus).length === 0 ? (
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
            tasks
              .filter(t => !activeStatus || t.status === activeStatus)
              .map((task, i) => {
                const sCfg = STATUS_CONFIG[task.status]
                const pColor = PRIORITY_COLORS[task.priority]
                const projectName = projectNames[task.projectId] || "Unknown"
                const assigneeName = task.assignedTo ? (memberNames[task.assignedTo] || "Unknown") : "Unassigned"
                return (
                  <motion.div
                    key={task.id}
                    layout
                    initial={{ opacity: 0, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ delay: i * 0.03 }}
                    className={cn("flex items-start gap-3 p-3 rounded-xl transition-colors group border border-transparent", isDark ? "hover:bg-[#2e3447] hover:border-[#3d4a3d]/40" : "hover:bg-slate-50 hover:border-slate-100")}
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
    </div>
  )
}

// ─── Section: Client Budgets ──────────────────────────────────────────────────

function ClientBudgets({ clients, projects, isDark = false, onNavigate }: { clients: Client[]; projects: Project[]; isDark?: boolean; onNavigate?: (id: string) => void }) {
  const t = isDark ? dark : light
  const activeClients = clients.filter(c => c.status === "active")

  const getClientProjectCount = (client: Client) => {
    return projects.filter(p => client.projects.includes(p.id)).length
  }

  const getClientBudgetInfo = (client: Client) => {
    if (!client.budget) return { used: 0, total: 0 }
    // This is a simplified calculation - in real implementation you'd calculate actual usage
    return { used: client.budget.cost * 0.6, total: client.budget.cost }
  }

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
            const projectCount = getClientProjectCount(c)
            const { used, total } = getClientBudgetInfo(c)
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
                  <p className="text-xs text-slate-400 mt-0.5">{projectCount} project{projectCount !== 1 ? "s" : ""} · {c.email}</p>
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

function ActivitySummary({ projects, tasks, isDark = false }: { projects: Project[]; tasks: Task[]; isDark?: boolean }) {
  const t = isDark ? dark : light
  const projectActivity = projects.map(p => {
    const projectTasks = tasks.filter(t => t.projectId === p.id)
    return {
      id: p.id,
      name: p.name,
      color: p.color,
      todo: projectTasks.filter(t => t.status === "todo").length,
      in_progress: projectTasks.filter(t => t.status === "in_progress").length,
      in_review: projectTasks.filter(t => t.status === "in_review").length,
      blocked: projectTasks.filter(t => t.status === "blocked").length,
      done: projectTasks.filter(t => t.status === "done").length,
      total: projectTasks.length,
    }
  }).filter(p => p.total > 0)

  return (
    <div className={cn("rounded-2xl border shadow-sm overflow-hidden min-h-[300px] flex flex-col", isDark ? "bg-[#0c1324] border-[#3d4a3d]/40" : "bg-white border-slate-100")}>
      <div className={cn("flex items-center gap-2 px-6 py-4 border-b", isDark ? "border-[#3d4a3d]/40" : "border-slate-50")}>
        <Activity className={cn("w-4 h-4", isDark ? "text-[#dce1fb]/50" : "text-slate-400")} />
        <h3 className={cn("text-sm font-bold", isDark ? "text-[#dce1fb]" : "text-slate-800")}>Tasks per Project</h3>
      </div>
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div className="flex flex-col justify-evenly flex-1">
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

// ─── Main Component ───────────────────────────────────────────────────────────

async function fetchProjectsForCache(): Promise<ApiProject[]> {
  const { projects } = await fetchEnrichedProjects()
  return projects
}

async function fetchTasksForCache(): Promise<Task[]> {
  return await getTasks() as unknown as Task[]
}

async function fetchClientsForCache(): Promise<Client[]> {
  return (await getClients()) as unknown as Client[]
}

async function fetchMembersForCache(): Promise<Member[]> {
  return await getMembers()
}

export function ProjectManagementOverview({ onNavigate }: { onNavigate?: (id: string) => void }) {
  const { isDark } = useTheme()
  const t = isDark ? dark : light

  const [projectContext, setProjectContext] = useState<EnrichedProjectListContext | null>(null)

  const {
    data: { projects, tasks, clients, members },
    setData,
    isLoading,
  } = useCachedMultiList({
    namespace: "pm-overview",
    lists: {
      projects: { fetch: fetchProjectsForCache },
      tasks: { fetch: fetchTasksForCache },
      clients: { fetch: fetchClientsForCache },
      members: { fetch: fetchMembersForCache },
    },
    loadingKey: "projects",
    staleMs: 60_000,
    refetchIntervalMs: 50_000,
    refetchOnVisibility: true,
    backgroundRefetchKeys: ["projects", "tasks", "clients"],
    initialData: {
      projects: readCache<ApiProject[]>("pm-projects:projects") ?? [],
      tasks: readCache<Task[]>("pm-tasks:tasks") ?? [],
      clients: readCache<Client[]>("pm-clients:clients") ?? [],
      members: readCache<Member[]>("people-members:members") ?? [],
    },
    onError: (err) => {
      console.error("Failed to fetch overview data:", err)
    },
  })

  // Load project context separately
  useEffect(() => {
    loadProjectListContext().then(setProjectContext)
  }, [])

  // Enrich projects with health status using the context
  const enrichedProjects = useMemo(() => {
    if (!projectContext) return []
    return (projects as ApiProject[]).map((p, idx) => 
      mapApiProject(p, idx, projectContext, tasks as Task[])
    )
  }, [projects, projectContext, tasks])

  if (isLoading) {
    return <OverviewSkeleton isDark={isDark} />
  }

  return (
    <motion.div className="flex h-full min-h-0 flex-col overflow-hidden">
      <motion.div className="flex min-h-0 flex-1 flex-col px-4 pb-4 pt-2 overflow-auto scrollbar-hide">
        <div className="space-y-6">

        {/* Summary stats */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <SummaryStats projects={enrichedProjects} tasks={tasks as Task[]} isDark={isDark} />
        </motion.div>

        {/* Projects health table */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }}>
          <ProjectHealthGrid projects={enrichedProjects} isDark={isDark} onNavigate={onNavigate} />
        </motion.div>

        {/* Tasks + Activity side by side */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.14 }}
          className="grid grid-cols-1 lg:grid-cols-3 gap-6"
        >
          <div className="lg:col-span-2">
            <TasksBreakdown tasks={tasks as Task[]} projects={enrichedProjects} members={members as Member[]} isDark={isDark} onNavigate={onNavigate} />
          </div>
          <div className="space-y-6 h-full">
            <ActivitySummary projects={enrichedProjects} tasks={tasks as Task[]} isDark={isDark} />
          </div>
        </motion.div>

        {/* Client budgets */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <ClientBudgets clients={clients as Client[]} projects={enrichedProjects} isDark={isDark} onNavigate={onNavigate} />
        </motion.div>

        </div>
      </motion.div>
    </motion.div>
  )
}