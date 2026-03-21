"use client"

import { use } from "react"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import {
  ArrowLeft,
  Clock,
  Activity,
  Folder,
  Calendar,
  Mail,
  MapPin,
  TrendingUp,
} from "lucide-react"

// Mock user data - in real app this would come from API
const getUserData = (id: string) => {
  const users: Record<string, { name: string; role: string; email: string; location: string; status: "Working" | "Idle" | "Offline"; joinDate: string }> = {
    "alex-m": { name: "Alex Martinez", role: "Senior Developer", email: "alex.m@company.com", location: "San Francisco, CA", status: "Working", joinDate: "Jan 2022" },
    "sarah-k": { name: "Sarah Kim", role: "UI/UX Designer", email: "sarah.k@company.com", location: "New York, NY", status: "Idle", joinDate: "Mar 2021" },
    "john-d": { name: "John Davis", role: "Backend Engineer", email: "john.d@company.com", location: "Austin, TX", status: "Offline", joinDate: "Sep 2020" },
    "emily-r": { name: "Emily Roberts", role: "Mobile Developer", email: "emily.r@company.com", location: "Seattle, WA", status: "Working", joinDate: "Jun 2023" },
    "mike-w": { name: "Mike Wilson", role: "QA Engineer", email: "mike.w@company.com", location: "Denver, CO", status: "Working", joinDate: "Nov 2022" },
  }
  return users[id] || { name: "Unknown User", role: "Team Member", email: "unknown@company.com", location: "Unknown", status: "Offline" as const, joinDate: "Unknown" }
}

export default function MemberProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const user = getUserData(id)

  const statusColor = {
    Working: "bg-emerald-500",
    Idle: "bg-amber-500",
    Offline: "bg-slate-400",
  }

  const stats = [
    { label: "Hours This Week", value: "38:42", icon: Clock, trend: "+12%" },
    { label: "Activity Rate", value: "85%", icon: Activity, trend: "+5%" },
    { label: "Projects Active", value: "4", icon: Folder, trend: "+1" },
    { label: "Days Worked", value: "5", icon: Calendar, trend: "Full" },
  ]

  const recentActivity = [
    { project: "E-commerce Platform", time: "2h 15m", date: "Today" },
    { project: "Mobile Banking App", time: "4h 30m", date: "Yesterday" },
    { project: "API Integration", time: "1h 45m", date: "2 days ago" },
  ]

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-6 py-4">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </button>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-8">
        {/* Profile Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl p-6 shadow-sm border border-slate-100 mb-6"
        >
          <div className="flex items-start gap-6">
            <div className="relative">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-slate-200 to-slate-300 flex items-center justify-center text-2xl font-semibold text-slate-600">
                {user.name.split(" ").map(n => n[0]).join("")}
              </div>
              <div className={`absolute bottom-1 right-1 w-5 h-5 rounded-full border-3 border-white ${statusColor[user.status]}`} />
            </div>

            <div className="flex-1">
              <div className="flex items-center gap-3 mb-1">
                <h1 className="text-2xl font-bold text-slate-800">{user.name}</h1>
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                  user.status === "Working" ? "bg-emerald-100 text-emerald-700" :
                  user.status === "Idle" ? "bg-amber-100 text-amber-700" :
                  "bg-slate-100 text-slate-600"
                }`}>
                  {user.status}
                </span>
              </div>
              <p className="text-slate-600 mb-3">{user.role}</p>

              <div className="flex items-center gap-6 text-sm text-slate-500">
                <span className="flex items-center gap-1.5">
                  <Mail className="w-4 h-4" />
                  {user.email}
                </span>
                <span className="flex items-center gap-1.5">
                  <MapPin className="w-4 h-4" />
                  {user.location}
                </span>
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-4 h-4" />
                  Joined {user.joinDate}
                </span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-4 gap-4 mb-6">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="bg-white rounded-xl p-5 shadow-sm border border-slate-100"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center">
                  <stat.icon className="w-5 h-5 text-emerald-600" />
                </div>
                <span className="flex items-center gap-1 text-xs font-medium text-emerald-600">
                  <TrendingUp className="w-3 h-3" />
                  {stat.trend}
                </span>
              </div>
              <p className="text-2xl font-bold text-slate-800">{stat.value}</p>
              <p className="text-sm text-slate-500 mt-1">{stat.label}</p>
            </motion.div>
          ))}
        </div>

        {/* Recent Activity */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white rounded-xl p-6 shadow-sm border border-slate-100"
        >
          <h2 className="text-lg font-semibold text-slate-800 mb-4">Recent Activity</h2>
          <div className="space-y-3">
            {recentActivity.map((activity, i) => (
              <div
                key={i}
                className="flex items-center justify-between p-3 rounded-lg bg-slate-50"
              >
                <div className="flex items-center gap-3">
                  <div className="w-2 h-10 rounded-full bg-emerald-500" />
                  <div>
                    <p className="font-medium text-slate-700">{activity.project}</p>
                    <p className="text-sm text-slate-500">{activity.date}</p>
                  </div>
                </div>
                <span className="font-mono text-sm text-slate-600">{activity.time}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  )
}
