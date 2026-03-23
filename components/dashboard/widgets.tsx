"use client"

import { motion } from "framer-motion"
import {
  Users,
  Folder,
  Clock,
  CalendarDays,
  Activity,
  BarChart3,
  Globe,
  Wallet,
  CheckSquare,
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  ExternalLink,
} from "lucide-react"
import {
  LineChart,
  Line,
  ResponsiveContainer,
} from "recharts"
import { UserStatusCard } from "./user-status-card"

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
}

// Sparkline Component for Small Widgets
function Sparkline({ data, trend }: { data: number[]; trend: "up" | "down" }) {
  const chartData = data.map((value, index) => ({ value, index }))
  const color = trend === "up" ? "#22C55E" : "#EF4444"

  return (
    <div className="absolute bottom-3 right-3 w-16 h-8 opacity-60">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData}>
          <Line
            type="monotone"
            dataKey="value"
            stroke={color}
            strokeWidth={1.5}
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

// Small Widgets with Sparklines
export function MembersWorkedWidget({ view }: { view: "me" | "all" }) {
  const count = view === "me" ? 1 : 24
  const sparklineData = [12, 18, 15, 22, 20, 24]

  return (
    <motion.div variants={item} className="relative bg-white rounded-xl p-6 shadow-sm border border-slate-100">
      <div className="flex items-start justify-between">
        <div className="w-10 h-10 rounded-lg bg-blue-500 flex items-center justify-center">
          <Users className="w-5 h-5 text-white" />
        </div>
        <span className="flex items-center gap-1 text-xs font-medium text-emerald-600">
          <ArrowUpRight className="w-3 h-3" />
          +3
        </span>
      </div>
      <div className="mt-4">
        <p className="text-2xl font-bold text-slate-800">{count}</p>
        <p className="text-sm text-slate-500 mt-1">Members worked</p>
      </div>
      <Sparkline data={sparklineData} trend="up" />
    </motion.div>
  )
}

export function ProjectsWorkedWidget({ view }: { view: "me" | "all" }) {
  const count = view === "me" ? 3 : 18
  const sparklineData = [8, 12, 10, 15, 14, 18]

  return (
    <motion.div variants={item} className="relative bg-white rounded-xl p-6 shadow-sm border border-slate-100">
      <div className="flex items-start justify-between">
        <div className="w-10 h-10 rounded-lg bg-violet-500 flex items-center justify-center">
          <Folder className="w-5 h-5 text-white" />
        </div>
        <span className="flex items-center gap-1 text-xs font-medium text-emerald-600">
          <ArrowUpRight className="w-3 h-3" />
          +2
        </span>
      </div>
      <div className="mt-4">
        <p className="text-2xl font-bold text-slate-800">{count}</p>
        <p className="text-sm text-slate-500 mt-1">Projects worked</p>
      </div>
      <Sparkline data={sparklineData} trend="up" />
    </motion.div>
  )
}

export function SpentWeekWidget({ view }: { view: "me" | "all" }) {
  const hours = view === "me" ? "32:15" : "847:23"
  const sparklineData = [28, 32, 30, 35, 33, 38]

  return (
    <motion.div variants={item} className="relative bg-white rounded-xl p-6 shadow-sm border border-slate-100">
      <div className="flex items-start justify-between">
        <div className="w-10 h-10 rounded-lg bg-emerald-500 flex items-center justify-center">
          <CalendarDays className="w-5 h-5 text-white" />
        </div>
        <span className="flex items-center gap-1 text-xs font-medium text-emerald-600">
          <ArrowUpRight className="w-3 h-3" />
          +12%
        </span>
      </div>
      <div className="mt-4">
        <p className="text-2xl font-bold text-slate-800">{hours}</p>
        <p className="text-sm text-slate-500 mt-1">Spent this week</p>
      </div>
      <Sparkline data={sparklineData} trend="up" />
    </motion.div>
  )
}

export function SpentTodayWidget({ view }: { view: "me" | "all" }) {
  const hours = view === "me" ? "6:45" : "187:32"
  const sparklineData = [4, 5, 6, 5.5, 6.5, 6.75]

  return (
    <motion.div variants={item} className="relative bg-white rounded-xl p-6 shadow-sm border border-slate-100">
      <div className="flex items-start justify-between">
        <div className="w-10 h-10 rounded-lg bg-cyan-500 flex items-center justify-center">
          <Clock className="w-5 h-5 text-white" />
        </div>
        <span className="flex items-center gap-1 text-xs font-medium text-emerald-600">
          <ArrowUpRight className="w-3 h-3" />
          +8%
        </span>
      </div>
      <div className="mt-4">
        <p className="text-2xl font-bold text-slate-800">{hours}</p>
        <p className="text-sm text-slate-500 mt-1">Spent today</p>
      </div>
      <Sparkline data={sparklineData} trend="up" />
    </motion.div>
  )
}

export function ActivityTodayWidget({ view }: { view: "me" | "all" }) {
  const percent = view === "me" ? "74%" : "72%"
  const sparklineData = [78, 75, 72, 70, 73, 74]

  return (
    <motion.div variants={item} className="relative bg-white rounded-xl p-6 shadow-sm border border-slate-100">
      <div className="flex items-start justify-between">
        <div className="w-10 h-10 rounded-lg bg-amber-500 flex items-center justify-center">
          <Activity className="w-5 h-5 text-white" />
        </div>
        <span className="flex items-center gap-1 text-xs font-medium text-red-500">
          <ArrowDownRight className="w-3 h-3" />
          -3%
        </span>
      </div>
      <div className="mt-4">
        <p className="text-2xl font-bold text-slate-800">{percent}</p>
        <p className="text-sm text-slate-500 mt-1">{"Today's activity"}</p>
      </div>
      <Sparkline data={sparklineData} trend="down" />
    </motion.div>
  )
}

export function WorkedWeekWidget({ view }: { view: "me" | "all" }) {
  const hours = view === "me" ? "38:42" : "892:15"
  const sparklineData = [32, 35, 36, 38, 37, 38.7]

  return (
    <motion.div variants={item} className="relative bg-white rounded-xl p-6 shadow-sm border border-slate-100">
      <div className="flex items-start justify-between">
        <div className="w-10 h-10 rounded-lg bg-indigo-500 flex items-center justify-center">
          <TrendingUp className="w-5 h-5 text-white" />
        </div>
        <span className="flex items-center gap-1 text-xs font-medium text-emerald-600">
          <ArrowUpRight className="w-3 h-3" />
          +5%
        </span>
      </div>
      <div className="mt-4">
        <p className="text-2xl font-bold text-slate-800">{hours}</p>
        <p className="text-sm text-slate-500 mt-1">Worked this week</p>
      </div>
      <Sparkline data={sparklineData} trend="up" />
    </motion.div>
  )
}

export function EarnedWeekWidget({ view }: { view: "me" | "all" }) {
  const amount = view === "me" ? "$2,450" : "$48,720"
  const sparklineData = [1800, 2100, 2200, 2350, 2400, 2450]

  return (
    <motion.div variants={item} className="relative bg-white rounded-xl p-6 shadow-sm border border-slate-100">
      <div className="flex items-start justify-between">
        <div className="w-10 h-10 rounded-lg bg-green-500 flex items-center justify-center">
          <Wallet className="w-5 h-5 text-white" />
        </div>
        <span className="flex items-center gap-1 text-xs font-medium text-emerald-600">
          <ArrowUpRight className="w-3 h-3" />
          +15%
        </span>
      </div>
      <div className="mt-4">
        <p className="text-2xl font-bold text-slate-800">{amount}</p>
        <p className="text-sm text-slate-500 mt-1">Earned this week</p>
      </div>
      <Sparkline data={sparklineData} trend="up" />
    </motion.div>
  )
}

export function EarnedTodayWidget({ view }: { view: "me" | "all" }) {
  const amount = view === "me" ? "$485" : "$9,540"
  const sparklineData = [320, 380, 420, 450, 470, 485]

  return (
    <motion.div variants={item} className="relative bg-white rounded-xl p-6 shadow-sm border border-slate-100">
      <div className="flex items-start justify-between">
        <div className="w-10 h-10 rounded-lg bg-teal-500 flex items-center justify-center">
          <Wallet className="w-5 h-5 text-white" />
        </div>
        <span className="flex items-center gap-1 text-xs font-medium text-emerald-600">
          <ArrowUpRight className="w-3 h-3" />
          +22%
        </span>
      </div>
      <div className="mt-4">
        <p className="text-2xl font-bold text-slate-800">{amount}</p>
        <p className="text-sm text-slate-500 mt-1">Earned today</p>
      </div>
      <Sparkline data={sparklineData} trend="up" />
    </motion.div>
  )
}

export function ManualTimeWidget() {
  const sparklineData = [2, 2.5, 3, 2.8, 3.2, 3.33]

  return (
    <motion.div variants={item} className="relative bg-white rounded-xl p-6 shadow-sm border border-slate-100">
      <div className="flex items-start justify-between">
        <div className="w-10 h-10 rounded-lg bg-orange-500 flex items-center justify-center">
          <Clock className="w-5 h-5 text-white" />
        </div>
        <span className="text-xs font-medium text-slate-400">Pending</span>
      </div>
      <div className="mt-4">
        <p className="text-2xl font-bold text-slate-800">3h 20m</p>
        <p className="text-sm text-slate-500 mt-1">Manual time added</p>
      </div>
      <Sparkline data={sparklineData} trend="up" />
    </motion.div>
  )
}

export function ActivityWeekWidget({ view }: { view: "me" | "all" }) {
  const percent = view === "me" ? "82%" : "76%"
  const sparklineData = [72, 75, 78, 80, 81, 82]

  return (
    <motion.div variants={item} className="relative bg-white rounded-xl p-6 shadow-sm border border-slate-100">
      <div className="flex items-start justify-between">
        <div className="w-10 h-10 rounded-lg bg-rose-500 flex items-center justify-center">
          <BarChart3 className="w-5 h-5 text-white" />
        </div>
        <span className="flex items-center gap-1 text-xs font-medium text-emerald-600">
          <ArrowUpRight className="w-3 h-3" />
          +5%
        </span>
      </div>
      <div className="mt-4">
        <p className="text-2xl font-bold text-slate-800">{percent}</p>
        <p className="text-sm text-slate-500 mt-1">Activity this week</p>
      </div>
      <Sparkline data={sparklineData} trend="up" />
    </motion.div>
  )
}

// ─── Large Widgets ────────────────────────────────────────────────────────────

export function AppsUrlsWidget({ view }: { view: "me" | "all" }) {
  const apps = view === "me"
    ? [
        { name: "VS Code", time: "4h 32m", percent: 45 },
        { name: "Chrome", time: "2h 15m", percent: 28 },
        { name: "Slack", time: "1h 10m", percent: 15 },
        { name: "Figma", time: "45m", percent: 12 },
      ]
    : [
        { name: "VS Code", time: "124h 32m", percent: 42 },
        { name: "Chrome", time: "87h 15m", percent: 29 },
        { name: "Slack", time: "45h 10m", percent: 15 },
        { name: "Figma", time: "42h 45m", percent: 14 },
      ]

  return (
    <motion.div variants={item} className="bg-white rounded-xl p-6 shadow-sm border border-slate-100 col-span-2">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-purple-500 flex items-center justify-center">
            <Globe className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-800">Apps & URLs</h3>
            <p className="text-xs text-slate-500">Top applications used</p>
          </div>
        </div>
        <button className="text-sm text-emerald-600 hover:text-emerald-700 font-medium flex items-center gap-1">
          View all <ExternalLink className="w-3.5 h-3.5" />
        </button>
      </div>
      <div className="space-y-3">
        {apps.map((app, i) => (
          <div key={i} className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-600">
              {app.name.charAt(0)}
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-medium text-slate-700">{app.name}</span>
                <span className="text-xs text-slate-500">{app.time}</span>
              </div>
              <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${app.percent}%` }}
                  transition={{ duration: 0.6, delay: i * 0.1 }}
                  className="h-full bg-purple-500 rounded-full"
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  )
}

export function BudgetsWidget() {
  const budgets = [
    { client: "Acme Corp", spent: 75, total: "$15,000", remaining: "$3,750" },
    { client: "TechStart", spent: 45, total: "$8,500", remaining: "$4,675" },
    { client: "GlobalFin", spent: 90, total: "$25,000", remaining: "$2,500" },
  ]

  return (
    <motion.div variants={item} className="bg-white rounded-xl p-6 shadow-sm border border-slate-100 col-span-2">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-emerald-500 flex items-center justify-center">
            <Wallet className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-800">Client Budgets</h3>
            <p className="text-xs text-slate-500">Budget utilization</p>
          </div>
        </div>
        <button className="text-sm text-emerald-600 hover:text-emerald-700 font-medium flex items-center gap-1">
          Manage <ExternalLink className="w-3.5 h-3.5" />
        </button>
      </div>
      <div className="space-y-4">
        {budgets.map((budget, i) => (
          <div key={i}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-slate-700">{budget.client}</span>
              <div className="text-right">
                <span className="text-xs text-slate-500">{budget.remaining} remaining</span>
                <span className="text-xs text-slate-400 ml-2">/ {budget.total}</span>
              </div>
            </div>
            <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${budget.spent}%` }}
                transition={{ duration: 0.6, delay: i * 0.1 }}
                className={`h-full rounded-full ${
                  budget.spent >= 90 ? "bg-red-500" : budget.spent >= 75 ? "bg-amber-500" : "bg-emerald-500"
                }`}
              />
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  )
}

export function TodosWidget({ view }: { view: "me" | "all" }) {
  const todos = view === "me"
    ? [
        { task: "Review API documentation", project: "Backend", done: true },
        { task: "Fix login bug", project: "Frontend", done: false },
        { task: "Update user dashboard", project: "Frontend", done: false },
        { task: "Write unit tests", project: "Testing", done: false },
      ]
    : [
        { task: "Sprint planning meeting", project: "Team", done: true },
        { task: "Code review for PR #234", project: "Backend", done: true },
        { task: "Deploy staging environment", project: "DevOps", done: false },
        { task: "Client presentation prep", project: "Sales", done: false },
      ]

  return (
    <motion.div variants={item} className="bg-white rounded-xl p-6 shadow-sm border border-slate-100 col-span-2">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-500 flex items-center justify-center">
            <CheckSquare className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-800">To-dos</h3>
            <p className="text-xs text-slate-500">{todos.filter(t => !t.done).length} pending tasks</p>
          </div>
        </div>
        <button className="text-sm text-emerald-600 hover:text-emerald-700 font-medium flex items-center gap-1">
          Add task <ExternalLink className="w-3.5 h-3.5" />
        </button>
      </div>
      <div className="space-y-2">
        {todos.map((todo, i) => (
          <div
            key={i}
            className={`flex items-center gap-3 p-2 rounded-lg hover:bg-slate-50 transition-colors ${
              todo.done ? "opacity-60" : ""
            }`}
          >
            <div
              className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                todo.done
                  ? "bg-emerald-500 border-emerald-500 text-white"
                  : "border-slate-300"
              }`}
            >
              {todo.done && <CheckMark className="w-3 h-3" />}
            </div>
            <div className="flex-1">
              <p className={`text-sm ${todo.done ? "line-through text-slate-400" : "text-slate-700"}`}>
                {todo.task}
              </p>
            </div>
            <span className="text-xs px-2 py-0.5 bg-slate-100 text-slate-500 rounded">
              {todo.project}
            </span>
          </div>
        ))}
      </div>
    </motion.div>
  )
}

function CheckMark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  )
}

export function WhosOnlineWidget({ view }: { view: "me" | "all" }) {
  const members = view === "me"
    ? [
        { id: "me", name: "You", status: "Working" as const, lastActive: "Now", project: "Frontend Architecture", time: "2h 15m" },
      ]
    : [
        { id: "alex-m", name: "Alex M.", status: "Working" as const, lastActive: "Now", project: "API Development", time: "3h 45m" },
        { id: "sarah-k", name: "Sarah K.", status: "Idle" as const, lastActive: "5m ago", project: "UI/UX Design", time: "1h 30m" },
        { id: "john-d", name: "John D.", status: "Offline" as const, lastActive: "2h ago", project: "Backend", time: "" },
        { id: "emily-r", name: "Emily R.", status: "Working" as const, lastActive: "Now", project: "Mobile App", time: "4h 12m" },
        { id: "mike-w", name: "Mike W.", status: "Working" as const, lastActive: "Now", project: "Testing", time: "2h 05m" },
      ]

  const onlineCount = members.filter(m => m.status === "Working").length
  const idleCount   = members.filter(m => m.status === "Idle").length

  return (
    <motion.div variants={item} className="bg-white rounded-xl p-6 shadow-sm border border-slate-100 col-span-2">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-cyan-500 flex items-center justify-center">
            <Users className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-800">{"Who's Online"}</h3>
            <p className="text-xs text-slate-500">{onlineCount} working, {idleCount} idle</p>
          </div>
        </div>
        <div className="flex items-center gap-3 text-xs">
          <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-emerald-500" />Working</span>
          <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-amber-500" />Idle</span>
          <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-slate-400" />Offline</span>
        </div>
      </div>
      <div className="space-y-1">
        {members.map(member => (
          <UserStatusCard
            key={member.id}
            id={member.id}
            name={member.name}
            status={member.status}
            lastActive={member.lastActive}
            project={member.project}
            time={member.time}
          />
        ))}
      </div>
    </motion.div>
  )
}

// ─── Weekly Productivity Trends — SVG line chart from HTML reference ──────────

export function WeeklyActivityWidget() {
  const days = [
    { label: "MON", active: false },
    { label: "TUE", active: false },
    { label: "WED", active: true },  // highlighted day
    { label: "THU", active: false },
    { label: "FRI", active: false },
    { label: "SAT", active: false },
    { label: "SUN", active: false },
  ]

  return (
    <motion.div variants={item} className="bg-white rounded-xl p-6 shadow-sm border border-slate-100 col-span-2">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-base font-bold tracking-tight text-slate-900">Weekly Productivity Trends</h3>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-green-700 shrink-0" />
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">Active</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-slate-200 shrink-0" />
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">Idle</span>
          </div>
        </div>
      </div>

      {/* SVG Chart — exact path from HTML, with gradient fill */}
      <div className="relative h-48 w-full">
        {/* Horizontal grid lines */}
        <div className="absolute inset-0 flex flex-col justify-between py-2 pointer-events-none">
          {[0, 1, 2, 3].map(i => (
            <div key={i} className="w-full h-px bg-slate-50" />
          ))}
        </div>

        {/* SVG line + gradient */}
        <svg
          className="w-full h-full"
          viewBox="0 0 800 200"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="weeklyGradient" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#22c55e" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#22c55e" stopOpacity="0" />
            </linearGradient>
          </defs>
          {/* Gradient fill area */}
          <path
            d="M0,150 Q100,80 200,120 T400,60 T600,100 T800,40 V200 H0 Z"
            fill="url(#weeklyGradient)"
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
      <div className="flex justify-between mt-4 px-2">
        {days.map(day => (
          <span
            key={day.label}
            className={
              day.active
                ? "text-xs font-bold text-green-700 underline underline-offset-4"
                : "text-xs font-bold text-slate-400"
            }
          >
            {day.label}
          </span>
        ))}
      </div>
    </motion.div>
  )
}

export function RecentProjectsWidget() {
  const projects = [
    { name: "E-commerce Platform", progress: 78, members: 5, color: "bg-blue-500" },
    { name: "Mobile Banking App",  progress: 45, members: 3, color: "bg-purple-500" },
    { name: "CRM Dashboard",       progress: 92, members: 4, color: "bg-emerald-500" },
    { name: "API Integration",     progress: 60, members: 2, color: "bg-orange-500" },
  ]

  return (
    <motion.div variants={item} className="bg-white rounded-xl p-6 shadow-sm border border-slate-100 col-span-2">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-violet-500 flex items-center justify-center">
            <Folder className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-800">Recent Projects</h3>
            <p className="text-xs text-slate-500">Active project progress</p>
          </div>
        </div>
        <button className="text-sm text-emerald-600 hover:text-emerald-700 font-medium flex items-center gap-1">
          All projects <ExternalLink className="w-3.5 h-3.5" />
        </button>
      </div>
      <div className="space-y-3">
        {projects.map((project, i) => (
          <div key={i} className="flex items-center gap-3">
            <div className={`w-2 h-10 rounded-full ${project.color}`} />
            <div className="flex-1">
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-medium text-slate-700">{project.name}</span>
                <span className="text-xs text-slate-500">{project.progress}%</span>
              </div>
              <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${project.progress}%` }}
                  transition={{ duration: 0.6, delay: i * 0.1 }}
                  className={`h-full rounded-full ${project.color}`}
                />
              </div>
            </div>
            <div className="flex -space-x-2">
              {Array.from({ length: Math.min(project.members, 3) }).map((_, j) => (
                <div key={j} className="w-6 h-6 rounded-full bg-slate-200 border-2 border-white text-[10px] flex items-center justify-center font-medium text-slate-500">
                  {j + 1}
                </div>
              ))}
              {project.members > 3 && (
                <div className="w-6 h-6 rounded-full bg-slate-100 border-2 border-white text-[10px] flex items-center justify-center font-medium text-slate-500">
                  +{project.members - 3}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  )
}

export function ScreenshotsWidget() {
  const screenshotsByUser = [
    {
      userId: "alex-m",
      userName: "Alex M.",
      screenshots: [
        { id: 1, timestamp: "10:32 AM", activity: 85 },
        { id: 2, timestamp: "10:42 AM", activity: 92 },
        { id: 3, timestamp: "10:52 AM", activity: 78 },
        { id: 4, timestamp: "11:02 AM", activity: 88 },
        { id: 5, timestamp: "11:12 AM", activity: 95 },
      ],
    },
    {
      userId: "sarah-k",
      userName: "Sarah K.",
      screenshots: [
        { id: 6, timestamp: "10:35 AM", activity: 72 },
        { id: 7, timestamp: "10:45 AM", activity: 68 },
        { id: 8, timestamp: "10:55 AM", activity: 80 },
        { id: 9, timestamp: "11:05 AM", activity: 75 },
      ],
    },
    {
      userId: "john-d",
      userName: "John D.",
      screenshots: [
        { id: 10, timestamp: "09:15 AM", activity: 90 },
        { id: 11, timestamp: "09:25 AM", activity: 85 },
        { id: 12, timestamp: "09:35 AM", activity: 88 },
      ],
    },
  ]

  return (
    <motion.div variants={item} className="bg-white rounded-xl p-6 shadow-sm border border-slate-100 col-span-2">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-pink-500 flex items-center justify-center">
            <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
              <circle cx="8.5" cy="8.5" r="1.5" />
              <polyline points="21 15 16 10 5 21" />
            </svg>
          </div>
          <div>
            <h3 className="font-semibold text-slate-800">Team Activity</h3>
            <p className="text-xs text-slate-500">Screenshots grouped by member</p>
          </div>
        </div>
        <button className="text-sm text-emerald-600 hover:text-emerald-700 font-medium flex items-center gap-1">
          View all <ExternalLink className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="space-y-4">
        {screenshotsByUser.map(user => (
          <div key={user.userId} className="space-y-2">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-slate-200 to-slate-300 flex items-center justify-center text-xs font-medium text-slate-600">
                {user.userName.split(" ").map(n => n[0]).join("")}
              </div>
              <span className="text-sm font-medium text-slate-700">{user.userName}</span>
              <span className="text-xs text-slate-400">{user.screenshots.length} screenshots</span>
            </div>

            <div className="flex gap-2 overflow-x-auto pb-2 -mx-1 px-1 scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent">
              {user.screenshots.map((screenshot, i) => (
                <motion.div
                  key={screenshot.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.05 }}
                  className="flex-shrink-0 group cursor-pointer"
                >
                  <div className="relative w-28 h-20 rounded-lg bg-gradient-to-br from-slate-100 to-slate-200 overflow-hidden">
                    <div className="absolute inset-0 opacity-30">
                      <div className="absolute top-2 left-2 w-16 h-1 bg-slate-400 rounded" />
                      <div className="absolute top-5 left-2 w-12 h-1 bg-slate-400 rounded" />
                      <div className="absolute top-8 left-2 w-20 h-1 bg-slate-400 rounded" />
                      <div className="absolute bottom-4 right-2 w-8 h-8 bg-slate-400 rounded" />
                    </div>
                    <div className={`absolute top-1 right-1 px-1.5 py-0.5 rounded text-[10px] font-medium ${
                      screenshot.activity >= 80 ? "bg-emerald-500/90 text-white"
                      : screenshot.activity >= 60 ? "bg-amber-500/90 text-white"
                      : "bg-red-500/90 text-white"
                    }`}>
                      {screenshot.activity}%
                    </div>
                    <div className="absolute inset-0 bg-slate-900/0 group-hover:bg-slate-900/40 transition-colors flex items-center justify-center">
                      <svg className="w-6 h-6 text-white opacity-0 group-hover:opacity-100 transition-opacity" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                        <circle cx="11" cy="11" r="8" />
                        <line x1="21" y1="21" x2="16.65" y2="16.65" />
                        <line x1="11" y1="8" x2="11" y2="14" />
                        <line x1="8" y1="11" x2="14" y2="11" />
                      </svg>
                    </div>
                  </div>
                  <p className="text-[10px] text-slate-500 mt-1 text-center">{screenshot.timestamp}</p>
                </motion.div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  )
}
