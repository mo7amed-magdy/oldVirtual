"use client"

import { useMemo, useState } from "react"
import { motion } from "framer-motion"
import {
  ChevronLeft,
  ChevronRight,
  Calendar,
  X,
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

interface AddEntryFormState {
  member: string
  project: string
  task: string
  date: string
  startTime: string
  endTime: string
  status: TimeEntry["status"]
}

const initialTimeEntries: TimeEntry[] = [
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
const monthNames = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
]
const baseWeekStart = new Date(2024, 0, 13)

function formatYmd(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, "0")
  const day = String(d.getDate()).padStart(2, "0")
  return `${y}-${m}-${day}`
}

function addDays(d: Date, days: number): Date {
  const next = new Date(d)
  next.setDate(next.getDate() + days)
  return next
}

function startOfMonth(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), 1)
}

function daysInMonth(d: Date): number {
  return new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()
}

function parseDurationToMinutes(duration: string): number {
  const match = duration.match(/(\d+)h\s*(\d+)m/)
  if (!match) return 0
  return Number(match[1]) * 60 + Number(match[2])
}

function formatMinutes(totalMinutes: number): string {
  const h = Math.floor(totalMinutes / 60)
  const m = totalMinutes % 60
  return `${h}h ${String(m).padStart(2, "0")}m`
}

function getAvatarFromMemberName(member: string): string {
  const parts = member
    .trim()
    .split(" ")
    .filter(Boolean)
  if (parts.length === 0) return "NA"
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase()
  return `${parts[0]![0]}${parts[1]![0]}`.toUpperCase()
}

function getDurationFromTimes(startTime: string, endTime: string): string {
  const [startHour, startMinute] = startTime.split(":").map(Number)
  const [endHour, endMinute] = endTime.split(":").map(Number)
  const startTotal = startHour * 60 + startMinute
  let endTotal = endHour * 60 + endMinute
  if (endTotal < startTotal) {
    endTotal += 24 * 60
  }
  const durationMinutes = Math.max(endTotal - startTotal, 0)
  return formatMinutes(durationMinutes)
}

function toPrettyDate(d: Date): string {
  return `${monthNames[d.getMonth()]} ${d.getDate()}`
}

export function TimesheetsViewEdit() {
  const [entries, setEntries] = useState<TimeEntry[]>(initialTimeEntries)
  const [selectedDate, setSelectedDate] = useState(2)
  const [weekOffset, setWeekOffset] = useState(0)
  const [isCalendarOpen, setIsCalendarOpen] = useState(false)
  const [isAddEntryOpen, setIsAddEntryOpen] = useState(false)
  const [openStatusDropdownId, setOpenStatusDropdownId] = useState<string | null>(null)
  const [showOnlyPending, setShowOnlyPending] = useState(false)
  const [addEntryForm, setAddEntryForm] = useState<AddEntryFormState>({
    member: "",
    project: "",
    task: "",
    date: "",
    startTime: "09:00",
    endTime: "17:00",
    status: "pending",
  })

  const weekStart = useMemo(() => addDays(baseWeekStart, weekOffset * 7), [weekOffset])
  const weekDates = useMemo(
    () => weekDays.map((_, index) => addDays(weekStart, index)),
    [weekStart]
  )
  const selectedDateYmd = formatYmd(weekDates[selectedDate]!)

  const visibleEntries = useMemo(() => {
    const weekDateKeys = new Set(weekDates.map((d) => formatYmd(d)))
    return entries.filter((entry) => {
      if (!weekDateKeys.has(entry.date)) return false
      if (showOnlyPending && entry.status !== "pending") return false
      return true
    })
  }, [entries, weekDates, showOnlyPending])

  const selectedDayEntries = visibleEntries.filter((entry) => entry.date === selectedDateYmd)
  const selectedDateObj = weekDates[selectedDate]!
  const [calendarMonth, setCalendarMonth] = useState<Date>(
    startOfMonth(selectedDateObj)
  )
  const totalMinutes = visibleEntries.reduce(
    (acc, entry) => acc + parseDurationToMinutes(entry.duration),
    0
  )
  const pendingCount = visibleEntries.filter((entry) => entry.status === "pending").length
  const memberCount = new Set(visibleEntries.map((entry) => entry.member)).size

  const weekRangeLabel = `${monthNames[weekDates[0]!.getMonth()]} ${weekDates[0]!.getDate()} - ${weekDates[6]!.getDate()}, ${weekDates[0]!.getFullYear()}`

  const handleAddEntry = () => {
    setAddEntryForm((prev) => ({ ...prev, date: selectedDateYmd }))
    setIsAddEntryOpen(true)
  }

  const handleSubmitAddEntry = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (
      !addEntryForm.member.trim() ||
      !addEntryForm.project.trim() ||
      !addEntryForm.task.trim() ||
      !addEntryForm.date ||
      !addEntryForm.startTime ||
      !addEntryForm.endTime
    ) {
      return
    }
    const created: TimeEntry = {
      id: `${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
      member: addEntryForm.member.trim(),
      avatar: getAvatarFromMemberName(addEntryForm.member),
      project: addEntryForm.project.trim(),
      task: addEntryForm.task.trim(),
      date: addEntryForm.date,
      startTime: addEntryForm.startTime,
      endTime: addEntryForm.endTime,
      duration: getDurationFromTimes(addEntryForm.startTime, addEntryForm.endTime),
      status: addEntryForm.status,
    }
    setEntries((prev) => [created, ...prev])
    setIsAddEntryOpen(false)
    setAddEntryForm({
      member: "",
      project: "",
      task: "",
      date: selectedDateYmd,
      startTime: "09:00",
      endTime: "17:00",
      status: "pending",
    })
  }

  const handleExport = async () => {
    const ExcelJS = await import("exceljs")
    const workbook = new ExcelJS.Workbook()
    const worksheet = workbook.addWorksheet("Timesheets")
    
    // Add headers
    worksheet.columns = [
      { header: "Member", key: "member", width: 20 },
      { header: "Project", key: "project", width: 20 },
      { header: "Task", key: "task", width: 25 },
      { header: "Date", key: "date", width: 15 },
      { header: "Start Time", key: "startTime", width: 15 },
      { header: "End Time", key: "endTime", width: 15 },
      { header: "Duration", key: "duration", width: 15 },
      { header: "Status", key: "status", width: 12 },
    ]
    
    // Add data rows
    const rows = visibleEntries.map((entry) => ({
      member: entry.member,
      project: entry.project,
      task: entry.task,
      date: entry.date,
      startTime: entry.startTime,
      endTime: entry.endTime,
      duration: entry.duration,
      status: entry.status,
    }))
    
    rows.forEach(row => worksheet.addRow(row))
    
    // Add metadata at the end
    worksheet.addRow({})
    worksheet.addRow(["Week Range", weekRangeLabel])
    worksheet.addRow(["Selected Day", toPrettyDate(weekDates[selectedDate]!)])
    worksheet.addRow(["Exported At", new Date().toLocaleString()])
    
    const buffer = await workbook.xlsx.writeBuffer()
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `timesheet-${formatYmd(weekDates[0]!)}.xlsx`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleEdit = (entryId: string) => {
    const nextTask = window.prompt("Update task name:", "Updated task")
    if (!nextTask) return
    setEntries((prev) =>
      prev.map((entry) =>
        entry.id === entryId ? { ...entry, task: nextTask.trim() || entry.task } : entry
      )
    )
  }

  const handleDelete = (entryId: string) => {
    const ok = window.confirm("Delete this time entry?")
    if (!ok) return
    setEntries((prev) => prev.filter((entry) => entry.id !== entryId))
  }

  const handleSetStatus = (entryId: string, nextStatus: TimeEntry["status"]) => {
    setEntries((prev) =>
      prev.map((entry) =>
        entry.id === entryId ? { ...entry, status: nextStatus } : entry
      )
    )
    setOpenStatusDropdownId(null)
  }

  const handlePickCalendarDay = (dayOfMonth: number) => {
    const picked = new Date(
      calendarMonth.getFullYear(),
      calendarMonth.getMonth(),
      dayOfMonth
    )
    const MS_PER_DAY = 24 * 60 * 60 * 1000
    const diffDays = Math.round(
      (picked.getTime() - baseWeekStart.getTime()) / MS_PER_DAY
    )
    const nextWeekOffset = Math.floor(diffDays / 7)
    const nextDayIndex = ((diffDays % 7) + 7) % 7
    setWeekOffset(nextWeekOffset)
    setSelectedDate(nextDayIndex)
    setIsCalendarOpen(false)
  }

  const monthStartIndexMonday =
    (new Date(calendarMonth.getFullYear(), calendarMonth.getMonth(), 1).getDay() + 6) %
    7
  const monthDayCount = daysInMonth(calendarMonth)
  const calendarCells = Array.from({ length: 42 }, (_, index) => {
    const day = index - monthStartIndexMonday + 1
    if (day < 1 || day > monthDayCount) return null
    return day
  })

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
          <button
            onClick={() => setShowOnlyPending((prev) => !prev)}
            className={cn(
              "flex items-center gap-2 px-4 py-2 text-sm font-medium bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors",
              showOnlyPending ? "text-amber-700 border-amber-200 bg-amber-50" : "text-slate-600"
            )}
          >
            <Filter className="w-4 h-4" />
            {showOnlyPending ? "Pending only" : "Filter"}
          </button>
          <button
            onClick={handleExport}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
          >
            <Download className="w-4 h-4" />
            Export
          </button>
          <button
            onClick={handleAddEntry}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#22C55E] rounded-lg hover:bg-[#16A34A] transition-colors"
          >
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
            <button
              onClick={() => setWeekOffset((prev) => prev - 1)}
              className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <ChevronLeft className="w-5 h-5 text-slate-600" />
            </button>
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-slate-500" />
              <span className="font-semibold text-slate-800">{weekRangeLabel}</span>
            </div>
            <button
              onClick={() => setWeekOffset((prev) => prev + 1)}
              className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <ChevronRight className="w-5 h-5 text-slate-600" />
            </button>
          </div>
          <div className="flex items-center bg-slate-100 rounded-lg p-1">
            <button
              className={cn(
                "px-3 py-1.5 text-sm font-medium rounded-md transition-colors",
                "bg-white text-slate-800 shadow-sm"
              )}
            >
              List
            </button>
            <button
              onClick={() => setIsCalendarOpen(true)}
              className={cn(
                "px-3 py-1.5 text-sm font-medium rounded-md transition-colors",
                "text-slate-500 hover:text-slate-700"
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
              <span className="text-lg font-bold mt-1">{weekDates[index]!.getDate()}</span>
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
              <p className="text-xl font-bold text-slate-800">{formatMinutes(totalMinutes)}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center">
              <span className="text-emerald-600 font-bold">{visibleEntries.length}</span>
            </div>
            <div>
              <p className="text-sm text-slate-500">Entries</p>
              <p className="text-xl font-bold text-slate-800">{visibleEntries.length} Total</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center">
              <span className="text-amber-600 font-bold">{pendingCount}</span>
            </div>
            <div>
              <p className="text-sm text-slate-500">Pending</p>
              <p className="text-xl font-bold text-slate-800">{pendingCount} Entries</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-violet-100 flex items-center justify-center">
              <span className="text-violet-600 font-bold">{memberCount}</span>
            </div>
            <div>
              <p className="text-sm text-slate-500">Members</p>
              <p className="text-xl font-bold text-slate-800">{memberCount} Active</p>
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
                {selectedDayEntries.map((entry, index) => (
                <motion.tr
                  key={entry.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 + index * 0.05 }}
                  className="hover:bg-slate-50 transition-colors group"
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-linear-to-br from-slate-200 to-slate-300 flex items-center justify-center text-sm font-medium text-slate-600">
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
                  <td className="px-5 py-4 relative">
                    <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => handleEdit(entry.id)}
                        className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                      >
                        <Edit3 className="w-4 h-4 text-slate-500" />
                      </button>
                      <button
                        onClick={() => handleDelete(entry.id)}
                        className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4 text-slate-500" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setOpenStatusDropdownId((prev) =>
                            prev === entry.id ? null : entry.id
                          )
                        }
                        className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                      >
                        <MoreHorizontal className="w-4 h-4 text-slate-500" />
                      </button>
                      {openStatusDropdownId === entry.id ? (
                        <div className="absolute right-0 top-10 z-20 w-36 rounded-lg border border-slate-200 bg-white shadow-lg">
                          {(["approved", "pending", "rejected"] as const).map((status) => (
                            <button
                              type="button"
                              key={status}
                              onClick={() => handleSetStatus(entry.id, status)}
                              className={cn(
                                "w-full px-3 py-2 text-left text-sm transition-colors first:rounded-t-lg last:rounded-b-lg",
                                entry.status === status
                                  ? "bg-slate-100 text-slate-800 font-medium"
                                  : "text-slate-600 hover:bg-slate-50"
                              )}
                            >
                              {status.charAt(0).toUpperCase() + status.slice(1)}
                            </button>
                          ))}
                        </div>
                      ) : null}
                    </div>
                  </td>
                </motion.tr>
                ))}
              </tbody>
            </table>
        </div>
      </motion.div>

      {isCalendarOpen ? (
        <div className="fixed inset-0 z-100 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-3xl rounded-xl border border-slate-100 bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <h3 className="text-lg font-semibold text-slate-800">Select date</h3>
              <button
                onClick={() => setIsCalendarOpen(false)}
                className="rounded-lg p-2 hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            <div className="p-5">
              <div className="mb-4 flex items-center justify-between">
                <button
                  onClick={() =>
                    setCalendarMonth(
                      new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() - 1, 1)
                    )
                  }
                  className="p-2 rounded-lg hover:bg-slate-100 transition-colors"
                >
                  <ChevronLeft className="w-5 h-5 text-slate-600" />
                </button>
                <p className="text-base font-semibold text-slate-800">
                  {monthNames[calendarMonth.getMonth()]} {calendarMonth.getFullYear()}
                </p>
                <button
                  onClick={() =>
                    setCalendarMonth(
                      new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 1)
                    )
                  }
                  className="p-2 rounded-lg hover:bg-slate-100 transition-colors"
                >
                  <ChevronRight className="w-5 h-5 text-slate-600" />
                </button>
              </div>
              <div className="grid grid-cols-7 gap-2">
                {weekDays.map((day) => (
                  <div
                    key={day}
                    className="py-2 text-center text-xs font-semibold uppercase text-slate-500"
                  >
                    {day}
                  </div>
                ))}
                {calendarCells.map((day, index) => {
                  if (!day) {
                    return <div key={`empty-${index}`} className="h-11" />
                  }
                  const dateObj = new Date(
                    calendarMonth.getFullYear(),
                    calendarMonth.getMonth(),
                    day
                  )
                  const isSelected = formatYmd(dateObj) === selectedDateYmd
                  return (
                    <button
                      key={`day-${day}-${index}`}
                      onClick={() => handlePickCalendarDay(day)}
                      className={cn(
                        "h-11 rounded-lg text-sm font-medium transition-colors",
                        isSelected
                          ? "bg-[#22C55E] text-white"
                          : "hover:bg-slate-100 text-slate-700"
                      )}
                    >
                      {day}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {isAddEntryOpen ? (
        <div className="fixed inset-0 z-100 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-xl rounded-xl border border-slate-100 bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <h3 className="text-lg font-semibold text-slate-800">Add time entry</h3>
              <button
                onClick={() => setIsAddEntryOpen(false)}
                className="rounded-lg p-2 hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            <form onSubmit={handleSubmitAddEntry} className="p-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="space-y-1.5">
                  <span className="text-xs font-medium text-slate-500">Member</span>
                  <input
                    value={addEntryForm.member}
                    onChange={(e) =>
                      setAddEntryForm((prev) => ({ ...prev, member: e.target.value }))
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#22C55E]/20 focus:border-[#22C55E]"
                    placeholder="Sarah Johnson"
                    required
                  />
                </label>
                <label className="space-y-1.5">
                  <span className="text-xs font-medium text-slate-500">Project</span>
                  <input
                    value={addEntryForm.project}
                    onChange={(e) =>
                      setAddEntryForm((prev) => ({ ...prev, project: e.target.value }))
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#22C55E]/20 focus:border-[#22C55E]"
                    placeholder="Frontend Architecture"
                    required
                  />
                </label>
              </div>
              <label className="space-y-1.5 block">
                <span className="text-xs font-medium text-slate-500">Task</span>
                <input
                  value={addEntryForm.task}
                  onChange={(e) =>
                    setAddEntryForm((prev) => ({ ...prev, task: e.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#22C55E]/20 focus:border-[#22C55E]"
                  placeholder="Component refactoring"
                  required
                />
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <label className="space-y-1.5 sm:col-span-2">
                  <span className="text-xs font-medium text-slate-500">Date</span>
                  <input
                    type="date"
                    value={addEntryForm.date}
                    onChange={(e) =>
                      setAddEntryForm((prev) => ({ ...prev, date: e.target.value }))
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#22C55E]/20 focus:border-[#22C55E]"
                    required
                  />
                </label>
                <label className="space-y-1.5">
                  <span className="text-xs font-medium text-slate-500">Start</span>
                  <input
                    type="time"
                    value={addEntryForm.startTime}
                    onChange={(e) =>
                      setAddEntryForm((prev) => ({ ...prev, startTime: e.target.value }))
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#22C55E]/20 focus:border-[#22C55E]"
                    required
                  />
                </label>
                <label className="space-y-1.5">
                  <span className="text-xs font-medium text-slate-500">End</span>
                  <input
                    type="time"
                    value={addEntryForm.endTime}
                    onChange={(e) =>
                      setAddEntryForm((prev) => ({ ...prev, endTime: e.target.value }))
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#22C55E]/20 focus:border-[#22C55E]"
                    required
                  />
                </label>
              </div>
              <label className="space-y-1.5 block">
                <span className="text-xs font-medium text-slate-500">Status</span>
                <select
                  value={addEntryForm.status}
                  onChange={(e) =>
                    setAddEntryForm((prev) => ({
                      ...prev,
                      status: e.target.value as TimeEntry["status"],
                    }))
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#22C55E]/20 focus:border-[#22C55E]"
                >
                  <option value="pending">Pending</option>
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected</option>
                </select>
              </label>
              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setIsAddEntryOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-medium text-white bg-[#22C55E] rounded-lg hover:bg-[#16A34A] transition-colors"
                >
                  Save entry
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  )
}


