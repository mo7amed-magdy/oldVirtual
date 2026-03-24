//components/Projects/Overview.tsx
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
  TrendingUp,
  Activity,
  ChevronDown,
  ExternalLink,
  MoreHorizontal,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react"
import { cn } from "@/lib/utils"

// ─── Data ─────────────────────────────────────────────────────────────────────

const PROJECTS_DATA = [
  { id: "p1", name: "Frontend Architecture", color: "#6366f1", status: "active", teams: ["Engineering"], members: 5, memberLimit: 8, todoDone: 12, todoTotal: 20, budgetSpent: 4200, budgetTotal: 8000, health: "on_track" as const },
  { id: "p2", name: "API Development",        color: "#22c55e", status: "active", teams: ["Backend"],     members: 3, memberLimit: null, todoDone: 8, todoTotal: 15, budgetSpent: 2100, budgetTotal: 5000, health: "on_track" as const },
  { id: "p3", name: "UI/UX Design System",    color: "#f59e0b", status: "active", teams: ["Design"],      members: 4, memberLimit: 4,   todoDone: 22, todoTotal: 22, budgetSpent: 3600, budgetTotal: 6000, health: "at_risk" as const  },
  { id: "p4", name: "Mobile App",             color: "#ec4899", status: "active", teams: ["Mobile"],      members: 6, memberLimit: 10,  todoDone: 5,  todoTotal: 30, budgetSpent: 0,    budgetTotal: null, health: "stalled" as const  },
  { id: "p5", name: "Backend Services",       color: "#14b8a6", status: "active", teams: ["Backend"],     members: 2, memberLimit: null, todoDone: 18, todoTotal: 25, budgetSpent: 1800, budgetTotal: 4000, health: "on_track" as const },
]

const TASKS_DATA = [
  { id: "t1", title: "Set up component library",  status: "done"        as const, priority: "high"   as const, project: "Frontend Architecture", assignee: "Sarah J." },
  { id: "t2", title: "Design token system",        status: "in_progress" as const, priority: "urgent" as const, project: "Frontend Architecture", assignee: "Emily D." },
  { id: "t3", title: "Responsive grid layout",     status: "todo"        as const, priority: "medium" as const, project: "Frontend Architecture", assignee: "Mike C."  },
  { id: "t4", title: "Auth middleware",             status: "in_progress" as const, priority: "urgent" as const, project: "API Development",        assignee: "Lisa W."  },
  { id: "t5", title: "Rate limiting setup",         status: "todo"        as const, priority: "medium" as const, project: "API Development",        assignee: "Mike C."  },
  { id: "t6", title: "Icon system design",          status: "in_progress" as const, priority: "medium" as const, project: "UI/UX Design System",    assignee: "Emily D." },
  { id: "t7", title: "Performance audit",           status: "review"      as const, priority: "high"   as const, project: "Frontend Architecture", assignee: "Sarah J." },
  { id: "t8", title: "REST endpoint scaffolding",   status: "done"        as const, priority: "high"   as const, project: "API Development",        assignee: "Mike C."  },
  { id: "t9", title: "Mobile nav prototype",        status: "todo"        as const, priority: "high"   as const, project: "Mobile App",             assignee: "Alex T."  },
  { id: "t10", title: "Component documentation",   status: "todo"        as const, priority: "low"    as const, project: "UI/UX Design System",    assignee: "Alex T."  },
]

const CLIENTS_DATA = [
  { id: "c1", name: "Velocity Tech",  projects: 2, budgetUsed: 12400, budgetTotal: 15000, status: "active"   as const, contact: "James O.",  lastActivity: "2 days ago"  },
  { id: "c2", name: "Lumina Design",  projects: 1, budgetUsed: 8900,  budgetTotal: 10000, status: "at_risk"  as const, contact: "Priya M.",  lastActivity: "1 week ago"  },
  { id: "c3", name: "Aetheria Global",projects: 3, budgetUsed: 15200, budgetTotal: 15000, status: "over"     as const, contact: "Daniel W.", lastActivity: "Today"       },
  { id: "c4", name: "Novus Partners", projects: 1, budgetUsed: 3200,  budgetTotal: 8000,  status: "active"   as const, contact: "Yuki S.",   lastActivity: "3 days ago"  },
]

// ─── Helpers ──────────────────────────────────────────────────────────────────

const HEALTH_CONFIG = {
  on_track: { label: "On Track", color: "text-emerald-600", bg: "bg-emerald-50",  dot: "bg-emerald-500" },
  at_risk:  { label: "At Risk",  color: "text-amber-600",   bg: "bg-amber-50",    dot: "bg-amber-500"   },
  stalled:  { label: "Stalled",  color: "text-slate-400",   bg: "bg-slate-100",   dot: "bg-slate-300"   },
}

const STATUS_CONFIG = {
  todo:        { label: "To do",       color: "text-slate-500",  bg: "bg-slate-100",   icon: <Circle className="w-3 h-3" />       },
  in_progress: { label: "In Progress", color: "text-blue-600",   bg: "bg-blue-50",     icon: <Clock className="w-3 h-3" />        },
  review:      { label: "In Review",   color: "text-amber-600",  bg: "bg-amber-50",    icon: <AlertCircle className="w-3 h-3" />  },
  done:        { label: "Done",        color: "text-emerald-600", bg: "bg-emerald-50", icon: <CheckCircle2 className="w-3 h-3" /> },
}

const PRIORITY_COLORS = {
  low: "text-slate-400", medium: "text-blue-500", high: "text-amber-600", urgent: "text-red-500",
}

const CLIENT_STATUS = {
  active:  { label: "Active",     color: "text-emerald-600", bg: "bg-emerald-50"  },
  at_risk: { label: "At Risk",    color: "text-amber-600",   bg: "bg-amber-50"    },
  over:    { label: "Over Budget", color: "text-red-500",     bg: "bg-red-50"      },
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

function SummaryStats() {
  const totalProjects = PROJECTS_DATA.length
  const onTrack = PROJECTS_DATA.filter(p => p.health === "on_track").length
  const totalTasks = TASKS_DATA.length
  const doneTasks = TASKS_DATA.filter(t => t.status === "done").length
  const totalBudget = PROJECTS_DATA.reduce((s, p) => s + (p.budgetTotal ?? 0), 0)
  const spentBudget = PROJECTS_DATA.reduce((s, p) => s + p.budgetSpent, 0)
  const totalMembers = [...new Set(PROJECTS_DATA.flatMap(p => p.teams))].length

  const stats = [
    { icon: <Folder className="w-5 h-5" />, bg: "bg-indigo-500", label: "Active Projects", value: String(totalProjects), sub: `${onTrack} on track`, trend: "up" as const },
    { icon: <CheckCircle2 className="w-5 h-5" />, bg: "bg-emerald-500", label: "Tasks Completed", value: `${doneTasks}/${totalTasks}`, sub: `${Math.round((doneTasks/totalTasks)*100)}% completion`, trend: "up" as const },
    { icon: <DollarSign className="w-5 h-5" />, bg: "bg-amber-500", label: "Budget Used", value: fmt$(spentBudget), sub: `of ${fmt$(totalBudget)} total`, trend: "up" as const },
    { icon: <Users className="w-5 h-5" />, bg: "bg-cyan-500", label: "Teams Engaged", value: String(totalMembers), sub: `across ${totalProjects} projects`, trend: "up" as const },
  ]

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((s, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.06 }}
          className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm"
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

function ProjectHealthGrid() {
  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
      <div className="flex items-center justify-between px-6 py-4 border-b border-slate-50">
        <div className="flex items-center gap-2">
          <Folder className="w-4 h-4 text-slate-400" />
          <h3 className="text-sm font-bold text-slate-800">Projects Overview</h3>
          <span className="text-[10px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full font-semibold">{PROJECTS_DATA.length}</span>
        </div>
        <button className="text-xs text-green-700 font-semibold hover:underline flex items-center gap-1">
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
          {PROJECTS_DATA.map((p, i) => {
            const hCfg = HEALTH_CONFIG[p.health]
            const todoPct = Math.round((p.todoDone / p.todoTotal) * 100)
            return (
              <motion.tr
                key={p.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.05 + i * 0.05 }}
                className="hover:bg-slate-50/60 transition-colors group"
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
                  {p.budgetTotal
                    ? <BudgetBar used={p.budgetSpent} total={p.budgetTotal} mini />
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

function TasksBreakdown() {
  const [activeStatus, setActiveStatus] = useState<string | null>(null)

  const grouped = useMemo(() => {
    const g: Record<string, typeof TASKS_DATA> = { todo: [], in_progress: [], review: [], done: [] }
    TASKS_DATA.forEach(t => g[t.status].push(t))
    return g
  }, [])

  const statusKeys = ["todo", "in_progress", "review", "done"] as const

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
      <div className="flex items-center justify-between px-6 py-4 border-b border-slate-50">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-slate-400" />
          <h3 className="text-sm font-bold text-slate-800">Tasks Breakdown</h3>
          <span className="text-[10px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full font-semibold">{TASKS_DATA.length}</span>
        </div>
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
                  isActive ? `${cfg.bg} ${cfg.color}` : "bg-slate-100 text-slate-400 hover:bg-slate-200"
                )}
              >
                {cfg.icon}
                {grouped[s].length}
              </button>
            )
          })}
        </div>
      </div>

      {/* Task grid — 2 cols */}
      <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-2">
        <AnimatePresence>
          {TASKS_DATA
            .filter(t => !activeStatus || t.status === activeStatus)
            .map((task, i) => {
              const sCfg = STATUS_CONFIG[task.status]
              const pColor = PRIORITY_COLORS[task.priority]
              return (
                <motion.div
                  key={task.id}
                  layout
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: i * 0.03 }}
                  className="flex items-start gap-3 p-3 rounded-xl hover:bg-slate-50 transition-colors group border border-transparent hover:border-slate-100"
                >
                  <span className={cn("mt-0.5", sCfg.color)}>{sCfg.icon}</span>
                  <div className="flex-1 min-w-0">
                    <p className={cn("text-sm font-medium truncate", task.status === "done" ? "line-through text-slate-400" : "text-slate-700")}>
                      {task.title}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[10px] text-slate-400 truncate">{task.project}</span>
                      <span className="text-slate-200">·</span>
                      <span className={cn("text-[10px] font-semibold", pColor)}>{task.priority}</span>
                    </div>
                  </div>
                  <span className="text-[10px] text-slate-400 shrink-0 mt-0.5">{task.assignee}</span>
                </motion.div>
              )
            })}
        </AnimatePresence>
      </div>
    </div>
  )
}

// ─── Section: Client Budgets ──────────────────────────────────────────────────

function ClientBudgets() {
  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
      <div className="flex items-center justify-between px-6 py-4 border-b border-slate-50">
        <div className="flex items-center gap-2">
          <DollarSign className="w-4 h-4 text-slate-400" />
          <h3 className="text-sm font-bold text-slate-800">Client Budgets</h3>
        </div>
        <button className="text-xs text-green-700 font-semibold hover:underline flex items-center gap-1">
          Manage <ExternalLink className="w-3 h-3" />
        </button>
      </div>
      <div className="divide-y divide-slate-50">
        {CLIENTS_DATA.map((c, i) => {
          const pct = Math.min(Math.round((c.budgetUsed / c.budgetTotal) * 100), 100)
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
                  <p className="text-xs text-slate-400 mt-0.5">{c.projects} project{c.projects !== 1 ? "s" : ""} · {c.contact} · {c.lastActivity}</p>
                </div>
                <div className="text-right">
                  <p className={cn("text-sm font-bold", pct >= 100 ? "text-red-500" : "text-slate-700")}>{fmt$(c.budgetUsed)}</p>
                  <p className="text-xs text-slate-400">of {fmt$(c.budgetTotal)}</p>
                </div>
              </div>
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
                <span className="text-[10px] text-slate-400">{fmt$(c.budgetTotal - c.budgetUsed < 0 ? 0 : c.budgetTotal - c.budgetUsed)} remaining</span>
              </div>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}

// ─── Section: Activity Heatmap (tasks per project) ───────────────────────────

function ActivitySummary() {
  const projectActivity = PROJECTS_DATA.map(p => {
    const tasks = TASKS_DATA.filter(t => t.project === p.name)
    return {
      name: p.name,
      color: p.color,
      todo: tasks.filter(t => t.status === "todo").length,
      in_progress: tasks.filter(t => t.status === "in_progress").length,
      review: tasks.filter(t => t.status === "review").length,
      done: tasks.filter(t => t.status === "done").length,
      total: tasks.length,
    }
  }).filter(p => p.total > 0)

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
      <div className="flex items-center gap-2 px-6 py-4 border-b border-slate-50">
        <Activity className="w-4 h-4 text-slate-400" />
        <h3 className="text-sm font-bold text-slate-800">Tasks per Project</h3>
      </div>
      <div className="p-4 space-y-3">
        {projectActivity.map((p, i) => (
          <motion.div
            key={p.name}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.06 }}
          >
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: p.color }} />
                <span className="text-xs font-medium text-slate-700 truncate max-w-[140px]">{p.name}</span>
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
              {p.review > 0      && <div className="bg-amber-400"   style={{ width: `${(p.review / p.total) * 100}%` }} />}
              {p.todo > 0        && <div className="bg-slate-200"   style={{ width: `${(p.todo / p.total) * 100}%` }} />}
            </div>
          </motion.div>
        ))}
        {/* Legend */}
        <div className="flex items-center gap-4 pt-2">
          {[
            { color: "bg-emerald-400", label: "Done" },
            { color: "bg-blue-400",    label: "In Progress" },
            { color: "bg-amber-400",   label: "Review" },
            { color: "bg-slate-200",   label: "To do" },
          ].map(l => (
            <div key={l.label} className="flex items-center gap-1.5">
              <div className={cn("w-2 h-2 rounded-full", l.color)} />
              <span className="text-[10px] text-slate-400">{l.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────────

export function ProjectManagementOverview() {
  return (
    <div className="p-6 space-y-6 bg-[#faf8ff] min-h-full">
      <div className="max-w-7xl mx-auto space-y-6">

        {/* Summary stats */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <SummaryStats />
        </motion.div>

        {/* Projects health table */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }}>
          <ProjectHealthGrid />
        </motion.div>

        {/* Tasks + Activity side by side */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.14 }}
          className="grid grid-cols-1 lg:grid-cols-3 gap-6"
        >
          <div className="lg:col-span-2">
            <TasksBreakdown />
          </div>
          <div className="space-y-6">
            <ActivitySummary />
          </div>
        </motion.div>

        {/* Client budgets */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <ClientBudgets />
        </motion.div>

      </div>
    </div>
  )
}
