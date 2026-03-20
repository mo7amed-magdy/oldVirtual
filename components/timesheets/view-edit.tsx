"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import {
  ChevronLeft,
  ChevronRight,
  Calendar,
  Download,
  Filter,
  Plus,
  Edit3,
  Trash2,
  Clock,
  MoreHorizontal,
} from "lucide-react"
import { cn } from "@/lib/utils"

interface TimeEntry {
  id: string
  member: string
  avatar: string
  project: string
  task: string
  date: string
  startTime: string
  endTime: string
  duration: string
  status: "approved" | "pending" | "rejected"
}

const timeEntries: TimeEntry[] = [
  {
    id: "1",
    member: "Sarah Johnson",
    avatar: "SJ",
    project: "Frontend Architecture",
    task: "Component refactoring",
    date: "2024-01-15",
    startTime: "09:00",
    endTime: "12:30",
    duration: "3h 30m",
    status: "approved",
  },
  {
    id: "2",
    member: "Mike Chen",
    avatar: "MC",
    project: "API Development",
    task: "REST endpoints",
    date: "2024-01-15",
    startTime: "10:15",
    endTime: "14:45",
    duration: "4h 30m",
    status: "pending",
  },
  {
    id: "3",
    member: "Emily Davis",
    avatar: "ED",
    project: "UI/UX Design",
    task: "Dashboard wireframes",
    date: "2024-01-15",
    startTime: "08:00",
    endTime: "11:00",
    duration: "3h 00m",
    status: "approved",
  },
  {
    id: "4",
    member: "Alex Thompson",
    avatar: "AT",
    project: "Backend Services",
    task: "Database optimization",
    date: "2024-01-15",
    startTime: "13:00",
    endTime: "17:30",
    duration: "4h 30m",
    status: "rejected",
  },
  {
    id: "5",
    member: "Lisa Wang",
    avatar: "LW",
    project: "Mobile App",
    task: "Push notifications",
    date: "2024-01-15",
    startTime: "09:30",
    endTime: "12:15",
    duration: "2h 45m",
    status: "pending",
  },
  {
    id: "6",
    member: "Sarah Johnson",
    avatar: "SJ",
    project: "Frontend Architecture",
    task: "Unit testing",
    date: "2024-01-15",
    startTime: "14:00",
    endTime: "17:00",
    duration: "3h 00m",
    status: "approved",
  },
]

const weekDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
const weekDates = ["13", "14", "15", "16", "17", "18", "19"]

export function TimesheetsViewEdit() {
  const [selectedDate, setSelectedDate] = useState(2) // Wednesday (15th)
  const [viewMode, setViewMode] = useState<"list" | "calendar">("list")

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
      >
        <div>
          <h1 className="text-2xl font-bold text-slate-800">View & Edit Timesheets</h1>
          <p className="text-slate-500 mt-1">Review and modify time entries for your team</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors">
            <Filter className="w-4 h-4" />
            Filter
          </button>
          <button className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors">
            <Download className="w-4 h-4" />
            Export
          </button>
          <button className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#22C55E] rounded-lg hover:bg-[#16A34A] transition-colors">
            <Plus className="w-4 h-4" />
            Add Entry
          </button>
        </div>
      </motion.div>

      {/* Week Navigation */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white rounded-xl border border-slate-100 shadow-sm p-4"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <button className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
              <ChevronLeft className="w-5 h-5 text-slate-600" />
            </button>
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-slate-500" />
              <span className="font-semibold text-slate-800">January 13 - 19, 2024</span>
            </div>
            <button className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
              <ChevronRight className="w-5 h-5 text-slate-600" />
            </button>
          </div>
          <div className="flex items-center bg-slate-100 rounded-lg p-1">
            <button
              onClick={() => setViewMode("list")}
              className={cn(
                "px-3 py-1.5 text-sm font-medium rounded-md transition-colors",
                viewMode === "list" ? "bg-white text-slate-800 shadow-sm" : "text-slate-500"
              )}
            >
              List
            </button>
            <button
              onClick={() => setViewMode("calendar")}
              className={cn(
                "px-3 py-1.5 text-sm font-medium rounded-md transition-colors",
                viewMode === "calendar" ? "bg-white text-slate-800 shadow-sm" : "text-slate-500"
              )}
            >
              Calendar
            </button>
          </div>
        </div>

        {/* Week Days */}
        <div className="grid grid-cols-7 gap-2">
          {weekDays.map((day, index) => (
            <button
              key={day}
              onClick={() => setSelectedDate(index)}
              className={cn(
                "flex flex-col items-center py-3 rounded-lg transition-all",
                selectedDate === index
                  ? "bg-[#22C55E] text-white"
                  : "hover:bg-slate-100 text-slate-600"
              )}
            >
              <span className="text-xs font-medium uppercase">{day}</span>
              <span className="text-lg font-bold mt-1">{weekDates[index]}</span>
            </button>
          ))}
        </div>
      </motion.div>

      {/* Summary Cards */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="grid grid-cols-1 md:grid-cols-4 gap-4"
      >
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
              <Clock className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-slate-500">Total Hours</p>
              <p className="text-xl font-bold text-slate-800">21h 15m</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center">
              <span className="text-emerald-600 font-bold">6</span>
            </div>
            <div>
              <p className="text-sm text-slate-500">Entries</p>
              <p className="text-xl font-bold text-slate-800">6 Total</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center">
              <span className="text-amber-600 font-bold">2</span>
            </div>
            <div>
              <p className="text-sm text-slate-500">Pending</p>
              <p className="text-xl font-bold text-slate-800">2 Entries</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-violet-100 flex items-center justify-center">
              <span className="text-violet-600 font-bold">5</span>
            </div>
            <div>
              <p className="text-sm text-slate-500">Members</p>
              <p className="text-xl font-bold text-slate-800">5 Active</p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Time Entries Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden"
      >
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-5 py-3">
                  Member
                </th>
                <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-5 py-3">
                  Project / Task
                </th>
                <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-5 py-3">
                  Time
                </th>
                <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-5 py-3">
                  Duration
                </th>
                <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-5 py-3">
                  Status
                </th>
                <th className="text-right text-xs font-medium text-slate-500 uppercase tracking-wider px-5 py-3">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {timeEntries.map((entry, index) => (
                <motion.tr
                  key={entry.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 + index * 0.05 }}
                  className="hover:bg-slate-50 transition-colors group"
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-slate-200 to-slate-300 flex items-center justify-center text-sm font-medium text-slate-600">
                        {entry.avatar}
                      </div>
                      <span className="text-sm font-medium text-slate-700">{entry.member}</span>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <div>
                      <p className="text-sm font-medium text-slate-700">{entry.project}</p>
                      <p className="text-xs text-slate-500">{entry.task}</p>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <span className="text-sm font-mono text-slate-600">
                      {entry.startTime} - {entry.endTime}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <span className="text-sm font-semibold text-slate-700">{entry.duration}</span>
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={cn(
                        "inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium",
                        entry.status === "approved" && "bg-emerald-100 text-emerald-700",
                        entry.status === "pending" && "bg-amber-100 text-amber-700",
                        entry.status === "rejected" && "bg-red-100 text-red-700"
                      )}
                    >
                      {entry.status.charAt(0).toUpperCase() + entry.status.slice(1)}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
                        <Edit3 className="w-4 h-4 text-slate-500" />
                      </button>
                      <button className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
                        <Trash2 className="w-4 h-4 text-slate-500" />
                      </button>
                      <button className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
                        <MoreHorizontal className="w-4 h-4 text-slate-500" />
                      </button>
                    </div>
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
