"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  Check,
  X,
  Clock,
  ChevronDown,
  Filter,
  Search,
  CheckCircle2,
  XCircle,
  AlertCircle,
  User,
} from "lucide-react"
import { cn } from "@/lib/utils"

interface ApprovalEntry {
  id: string
  member: string
  avatar: string
  email: string
  project: string
  task: string
  date: string
  duration: string
  notes: string
  submitted: string
}

const pendingApprovals: ApprovalEntry[] = [
  {
    id: "1",
    member: "Mike Chen",
    avatar: "MC",
    email: "mike.chen@company.com",
    project: "API Development",
    task: "REST endpoints implementation",
    date: "Jan 15, 2024",
    duration: "4h 30m",
    notes: "Completed user authentication endpoints",
    submitted: "2 hours ago",
  },
  {
    id: "2",
    member: "Lisa Wang",
    avatar: "LW",
    email: "lisa.wang@company.com",
    project: "Mobile App",
    task: "Push notifications setup",
    date: "Jan 15, 2024",
    duration: "2h 45m",
    notes: "Integrated Firebase Cloud Messaging",
    submitted: "3 hours ago",
  },
  {
    id: "3",
    member: "Alex Thompson",
    avatar: "AT",
    email: "alex.t@company.com",
    project: "Backend Services",
    task: "Database optimization",
    date: "Jan 14, 2024",
    duration: "5h 15m",
    notes: "Query optimization and indexing",
    submitted: "1 day ago",
  },
  {
    id: "4",
    member: "Emily Davis",
    avatar: "ED",
    email: "emily.d@company.com",
    project: "UI/UX Design",
    task: "Dashboard wireframes",
    date: "Jan 14, 2024",
    duration: "3h 00m",
    notes: "Created high-fidelity mockups",
    submitted: "1 day ago",
  },
]

const stats = [
  { label: "Pending", value: 4, icon: AlertCircle, color: "text-amber-600", bg: "bg-amber-100" },
  { label: "Approved Today", value: 12, icon: CheckCircle2, color: "text-emerald-600", bg: "bg-emerald-100" },
  { label: "Rejected Today", value: 2, icon: XCircle, color: "text-red-600", bg: "bg-red-100" },
  { label: "Total Hours", value: "47h", icon: Clock, color: "text-blue-600", bg: "bg-blue-100" },
]

export function TimesheetsApprovals() {
  const [entries, setEntries] = useState(pendingApprovals)
  const [expandedEntry, setExpandedEntry] = useState<string | null>(null)
  const [selectedFilter, setSelectedFilter] = useState("all")

  const handleApprove = (id: string) => {
    setEntries((prev) => prev.filter((entry) => entry.id !== id))
  }

  const handleReject = (id: string) => {
    setEntries((prev) => prev.filter((entry) => entry.id !== id))
  }

  const handleApproveAll = () => {
    setEntries([])
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
      >
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Timesheet Approvals</h1>
          <p className="text-slate-500 mt-1">Review and approve pending time entries</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleApproveAll}
            disabled={entries.length === 0}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#22C55E] rounded-lg hover:bg-[#16A34A] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Check className="w-4 h-4" />
            Approve All ({entries.length})
          </button>
        </div>
      </motion.div>

      {/* Stats */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <div key={stat.label} className="bg-white rounded-xl border border-slate-100 shadow-sm p-4">
              <div className="flex items-center gap-3">
                <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center", stat.bg)}>
                  <Icon className={cn("w-5 h-5", stat.color)} />
                </div>
                <div>
                  <p className="text-sm text-slate-500">{stat.label}</p>
                  <p className="text-xl font-bold text-slate-800">{stat.value}</p>
                </div>
              </div>
            </div>
          )
        })}
      </motion.div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="flex flex-col sm:flex-row gap-4"
      >
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            placeholder="Search by member, project, or task..."
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#22C55E]/20 focus:border-[#22C55E]"
          />
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors">
            <Filter className="w-4 h-4" />
            Filter
            <ChevronDown className="w-4 h-4" />
          </button>
          <div className="flex items-center bg-white border border-slate-200 rounded-lg p-1">
            {["all", "today", "week"].map((filter) => (
              <button
                key={filter}
                onClick={() => setSelectedFilter(filter)}
                className={cn(
                  "px-3 py-1.5 text-sm font-medium rounded-md transition-colors capitalize",
                  selectedFilter === filter
                    ? "bg-slate-100 text-slate-800"
                    : "text-slate-500 hover:text-slate-700"
                )}
              >
                {filter === "all" ? "All" : filter === "today" ? "Today" : "This Week"}
              </button>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Approval Cards */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="space-y-4"
      >
        <AnimatePresence mode="popLayout">
          {entries.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-xl border border-slate-100 shadow-sm p-12 text-center"
            >
              <div className="w-16 h-16 mx-auto rounded-full bg-emerald-100 flex items-center justify-center mb-4">
                <CheckCircle2 className="w-8 h-8 text-emerald-600" />
              </div>
              <h3 className="text-lg font-semibold text-slate-800">All caught up!</h3>
              <p className="text-slate-500 mt-1">No pending approvals at the moment.</p>
            </motion.div>
          ) : (
            entries.map((entry, index) => (
              <motion.div
                key={entry.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -100, scale: 0.95 }}
                transition={{ delay: index * 0.05 }}
                className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden"
              >
                <div className="p-5">
                  <div className="flex items-start gap-4">
                    {/* Avatar */}
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-slate-200 to-slate-300 flex items-center justify-center text-lg font-semibold text-slate-600 shrink-0">
                      {entry.avatar}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <h3 className="font-semibold text-slate-800">{entry.member}</h3>
                          <p className="text-sm text-slate-500">{entry.email}</p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-2xl font-bold text-slate-800">{entry.duration}</p>
                          <p className="text-sm text-slate-500">{entry.date}</p>
                        </div>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-blue-100 text-blue-700 text-xs font-medium">
                          {entry.project}
                        </span>
                        <span className="text-slate-400">/</span>
                        <span className="text-sm text-slate-600">{entry.task}</span>
                      </div>

                      {/* Expandable Details */}
                      <button
                        onClick={() => setExpandedEntry(expandedEntry === entry.id ? null : entry.id)}
                        className="mt-3 text-sm text-slate-500 hover:text-slate-700 flex items-center gap-1"
                      >
                        {expandedEntry === entry.id ? "Hide details" : "Show details"}
                        <motion.div
                          animate={{ rotate: expandedEntry === entry.id ? 180 : 0 }}
                          transition={{ duration: 0.2 }}
                        >
                          <ChevronDown className="w-4 h-4" />
                        </motion.div>
                      </button>

                      <AnimatePresence>
                        {expandedEntry === entry.id && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            className="overflow-hidden"
                          >
                            <div className="mt-3 p-3 bg-slate-50 rounded-lg">
                              <p className="text-sm text-slate-600">
                                <span className="font-medium">Notes:</span> {entry.notes}
                              </p>
                              <p className="text-sm text-slate-500 mt-2">
                                <span className="font-medium">Submitted:</span> {entry.submitted}
                              </p>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 shrink-0">
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => handleReject(entry.id)}
                        className="w-10 h-10 rounded-lg border border-slate-200 flex items-center justify-center text-slate-500 hover:bg-red-50 hover:border-red-200 hover:text-red-600 transition-colors"
                      >
                        <X className="w-5 h-5" />
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => handleApprove(entry.id)}
                        className="w-10 h-10 rounded-lg bg-[#22C55E] flex items-center justify-center text-white hover:bg-[#16A34A] transition-colors"
                      >
                        <Check className="w-5 h-5" />
                      </motion.button>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  )
}
