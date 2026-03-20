"use client"

import { motion } from "framer-motion"
import { Clock, Users, TrendingUp, CheckCircle2, ArrowUpRight, ArrowDownRight } from "lucide-react"

const stats = [
  {
    label: "Total Hours Today",
    value: "47:23:15",
    change: "+12.5%",
    trend: "up",
    icon: Clock,
    color: "bg-emerald-500",
  },
  {
    label: "Active Members",
    value: "24",
    change: "+3",
    trend: "up",
    icon: Users,
    color: "bg-blue-500",
  },
  {
    label: "Productivity",
    value: "87%",
    change: "-2.1%",
    trend: "down",
    icon: TrendingUp,
    color: "bg-amber-500",
  },
  {
    label: "Tasks Completed",
    value: "156",
    change: "+24",
    trend: "up",
    icon: CheckCircle2,
    color: "bg-violet-500",
  },
]

const recentActivity = [
  { name: "Sarah Johnson", project: "Frontend Architecture", time: "2h 45m", status: "active" },
  { name: "Mike Chen", project: "API Development", time: "3h 12m", status: "active" },
  { name: "Emily Davis", project: "UI/UX Design", time: "1h 30m", status: "idle" },
  { name: "Alex Thompson", project: "Backend Services", time: "4h 05m", status: "active" },
  { name: "Lisa Wang", project: "Mobile App", time: "2h 15m", status: "offline" },
]

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
}

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
}

export function DashboardContent() {
  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h1 className="text-2xl font-bold text-slate-800">Dashboard</h1>
        <p className="text-slate-500 mt-1">Welcome back! Here&apos;s what&apos;s happening with your team.</p>
      </motion.div>

      {/* Stats Grid */}
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <motion.div
              key={stat.label}
              variants={item}
              whileHover={{ scale: 1.02, y: -2 }}
              className="bg-white rounded-xl p-5 shadow-sm border border-slate-100 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between">
                <div className={`w-10 h-10 rounded-lg ${stat.color} flex items-center justify-center`}>
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <div
                  className={`flex items-center gap-1 text-xs font-medium ${
                    stat.trend === "up" ? "text-emerald-600" : "text-red-500"
                  }`}
                >
                  {stat.trend === "up" ? (
                    <ArrowUpRight className="w-3 h-3" />
                  ) : (
                    <ArrowDownRight className="w-3 h-3" />
                  )}
                  {stat.change}
                </div>
              </div>
              <div className="mt-4">
                <p className="text-2xl font-bold text-slate-800">{stat.value}</p>
                <p className="text-sm text-slate-500 mt-1">{stat.label}</p>
              </div>
            </motion.div>
          )
        })}
      </motion.div>

      {/* Activity Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.4 }}
        className="bg-white rounded-xl shadow-sm border border-slate-100"
      >
        <div className="p-5 border-b border-slate-100">
          <h2 className="text-lg font-semibold text-slate-800">Recent Activity</h2>
          <p className="text-sm text-slate-500">Team members currently tracking time</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50">
                <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-5 py-3">
                  Member
                </th>
                <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-5 py-3">
                  Project
                </th>
                <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-5 py-3">
                  Time Today
                </th>
                <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-5 py-3">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentActivity.map((activity, index) => (
                <motion.tr
                  key={activity.name}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 + index * 0.1, duration: 0.3 }}
                  className="hover:bg-slate-50 transition-colors"
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-slate-200 to-slate-300 flex items-center justify-center text-sm font-medium text-slate-600">
                        {activity.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")}
                      </div>
                      <span className="text-sm font-medium text-slate-700">{activity.name}</span>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <span className="text-sm text-slate-600">{activity.project}</span>
                  </td>
                  <td className="px-5 py-4">
                    <span className="text-sm font-mono text-slate-700">{activity.time}</span>
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
                        activity.status === "active"
                          ? "bg-emerald-100 text-emerald-700"
                          : activity.status === "idle"
                            ? "bg-amber-100 text-amber-700"
                            : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          activity.status === "active"
                            ? "bg-emerald-500"
                            : activity.status === "idle"
                              ? "bg-amber-500"
                              : "bg-slate-400"
                        }`}
                      />
                      {activity.status.charAt(0).toUpperCase() + activity.status.slice(1)}
                    </span>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  )
}
