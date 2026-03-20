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
  Circle,
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  ExternalLink,
} from "lucide-react"

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
}

// Small Widgets
export function MembersWorkedWidget({ view }: { view: "me" | "all" }) {
  const count = view === "me" ? 1 : 24
  return (
    <motion.div variants={item} className="bg-white rounded-xl p-6 shadow-sm border border-slate-100">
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
    </motion.div>
  )
}

export function ProjectsWorkedWidget({ view }: { view: "me" | "all" }) {
  const count = view === "me" ? 3 : 18
  return (
    <motion.div variants={item} className="bg-white rounded-xl p-6 shadow-sm border border-slate-100">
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
    </motion.div>
  )
}

export function SpentWeekWidget({ view }: { view: "me" | "all" }) {
  const hours = view === "me" ? "32:15" : "847:23"
  return (
    <motion.div variants={item} className="bg-white rounded-xl p-6 shadow-sm border border-slate-100">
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
    </motion.div>
  )
}

export function SpentTodayWidget({ view }: { view: "me" | "all" }) {
  const hours = view === "me" ? "6:45" : "187:32"
  return (
    <motion.div variants={item} className="bg-white rounded-xl p-6 shadow-sm border border-slate-100">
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
    </motion.div>
  )
}

export function ActivityTodayWidget({ view }: { view: "me" | "all" }) {
  const percent = view === "me" ? "78%" : "72%"
  return (
    <motion.div variants={item} className="bg-white rounded-xl p-6 shadow-sm border border-slate-100">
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
    </motion.div>
  )
}

export function WorkedWeekWidget({ view }: { view: "me" | "all" }) {
  const days = view === "me" ? "5 days" : "5 days"
  return (
    <motion.div variants={item} className="bg-white rounded-xl p-6 shadow-sm border border-slate-100">
      <div className="flex items-start justify-between">
        <div className="w-10 h-10 rounded-lg bg-indigo-500 flex items-center justify-center">
          <TrendingUp className="w-5 h-5 text-white" />
        </div>
        <span className="flex items-center gap-1 text-xs font-medium text-emerald-600">
          <ArrowUpRight className="w-3 h-3" />
          Full week
        </span>
      </div>
      <div className="mt-4">
        <p className="text-2xl font-bold text-slate-800">{days}</p>
        <p className="text-sm text-slate-500 mt-1">Worked this week</p>
      </div>
    </motion.div>
  )
}

export function EarnedWeekWidget({ view }: { view: "me" | "all" }) {
  const amount = view === "me" ? "$2,450" : "$48,720"
  return (
    <motion.div variants={item} className="bg-white rounded-xl p-6 shadow-sm border border-slate-100">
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
    </motion.div>
  )
}

export function EarnedTodayWidget({ view }: { view: "me" | "all" }) {
  const amount = view === "me" ? "$485" : "$9,540"
  return (
    <motion.div variants={item} className="bg-white rounded-xl p-6 shadow-sm border border-slate-100">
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
    </motion.div>
  )
}

export function ManualTimeWidget() {
  return (
    <motion.div variants={item} className="bg-white rounded-xl p-6 shadow-sm border border-slate-100">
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
    </motion.div>
  )
}

export function ActivityWeekWidget({ view }: { view: "me" | "all" }) {
  const percent = view === "me" ? "82%" : "76%"
  return (
    <motion.div variants={item} className="bg-white rounded-xl p-6 shadow-sm border border-slate-100">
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
    </motion.div>
  )
}

// Large Widgets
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
              {todo.done && <Check className="w-3 h-3" />}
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

function Check({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={3}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  )
}

export function WhosOnlineWidget({ view }: { view: "me" | "all" }) {
  const members = view === "me"
    ? [{ name: "You", status: "active", project: "Frontend Architecture", time: "2h 15m" }]
    : [
        { name: "Sarah Johnson", status: "active", project: "Frontend", time: "2h 45m" },
        { name: "Mike Chen", status: "active", project: "API Dev", time: "3h 12m" },
        { name: "Emily Davis", status: "idle", project: "UI/UX", time: "1h 30m" },
        { name: "Alex Thompson", status: "active", project: "Backend", time: "4h 05m" },
        { name: "Lisa Wang", status: "offline", project: "Mobile", time: "2h 15m" },
      ]

  const onlineCount = members.filter((m) => m.status === "active").length
  const idleCount = members.filter((m) => m.status === "idle").length

  return (
    <motion.div variants={item} className="bg-white rounded-xl p-6 shadow-sm border border-slate-100 col-span-2">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-cyan-500 flex items-center justify-center">
            <Circle className="w-5 h-5 text-white fill-white" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-800">{"Who's Online"}</h3>
            <p className="text-xs text-slate-500">
              {onlineCount} active, {idleCount} idle
            </p>
          </div>
        </div>
      </div>
      <div className="space-y-2">
        {members.map((member, i) => (
          <div
            key={i}
            className="flex items-center gap-3 p-2 rounded-lg hover:bg-slate-50 transition-colors"
          >
            <div className="relative">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-slate-200 to-slate-300 flex items-center justify-center text-xs font-medium text-slate-600">
                {member.name
                  .split(" ")
                  .map((n) => n[0])
                  .join("")}
              </div>
              <div
                className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-white ${
                  member.status === "active"
                    ? "bg-emerald-500"
                    : member.status === "idle"
                      ? "bg-amber-500"
                      : "bg-slate-400"
                }`}
              />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-slate-700 truncate">{member.name}</p>
              <p className="text-xs text-slate-500 truncate">{member.project}</p>
            </div>
            <span className="text-xs font-mono text-slate-500">{member.time}</span>
          </div>
        ))}
      </div>
    </motion.div>
  )
}

export function WeeklyActivityWidget() {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
  const data = [85, 72, 90, 68, 95, 40, 0]

  return (
    <motion.div variants={item} className="bg-white rounded-xl p-6 shadow-sm border border-slate-100 col-span-2">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-indigo-500 flex items-center justify-center">
            <BarChart3 className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-800">Weekly Activity</h3>
            <p className="text-xs text-slate-500">Activity levels by day</p>
          </div>
        </div>
      </div>
      <div className="flex items-end justify-between gap-2 h-32">
        {days.map((day, i) => (
          <div key={day} className="flex-1 flex flex-col items-center gap-2">
            <motion.div
              initial={{ height: 0 }}
              animate={{ height: `${data[i]}%` }}
              transition={{ duration: 0.5, delay: i * 0.05 }}
              className={`w-full rounded-t-md ${
                data[i] >= 80
                  ? "bg-emerald-500"
                  : data[i] >= 50
                    ? "bg-amber-500"
                    : data[i] > 0
                      ? "bg-red-400"
                      : "bg-slate-200"
              }`}
              style={{ minHeight: data[i] > 0 ? "8px" : "0" }}
            />
            <span className="text-xs text-slate-500">{day}</span>
          </div>
        ))}
      </div>
    </motion.div>
  )
}

export function RecentProjectsWidget() {
  const projects = [
    { name: "Frontend Architecture", hours: "45h 30m", members: 4 },
    { name: "API Development", hours: "38h 15m", members: 3 },
    { name: "Mobile App", hours: "22h 45m", members: 2 },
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
            <p className="text-xs text-slate-500">Most active this week</p>
          </div>
        </div>
      </div>
      <div className="space-y-3">
        {projects.map((project, i) => (
          <div key={i} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
            <div>
              <p className="text-sm font-medium text-slate-700">{project.name}</p>
              <p className="text-xs text-slate-500">{project.members} members</p>
            </div>
            <span className="text-sm font-mono text-slate-600">{project.hours}</span>
          </div>
        ))}
      </div>
    </motion.div>
  )
}

export function ScreenshotsWidget() {
  return (
    <motion.div variants={item} className="bg-white rounded-xl p-6 shadow-sm border border-slate-100 col-span-3">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-pink-500 flex items-center justify-center">
            <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <circle cx="8.5" cy="8.5" r="1.5" />
              <path d="M21 15l-5-5L5 21" />
            </svg>
          </div>
          <div>
            <h3 className="font-semibold text-slate-800">Recent Screenshots</h3>
            <p className="text-xs text-slate-500">Latest captured screens</p>
          </div>
        </div>
        <button className="text-sm text-emerald-600 hover:text-emerald-700 font-medium flex items-center gap-1">
          View all <ExternalLink className="w-3.5 h-3.5" />
        </button>
      </div>
      <div className="grid grid-cols-4 gap-3">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="aspect-video bg-slate-100 rounded-lg overflow-hidden">
            <div className="w-full h-full bg-gradient-to-br from-slate-200 to-slate-300 flex items-center justify-center">
              <span className="text-xs text-slate-400">Screenshot {i}</span>
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  )
}
