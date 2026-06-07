"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { motion } from "framer-motion"
import { useAuth } from "@/components/providers/auth-context"
import { canAccessAllSidebarTabs } from "@/lib/auth/member-role-access"

import { TimeEntry, AddEntryFormState } from "./types"
import { weekDays, baseWeekStart } from "./data"
import {
  createTimeEntry,
  deleteTimeEntry,
  getMembers,
  getProjects,
  getTimeEntries,
  updateTimeEntry,
} from "@/lib/api"
import {
  formatYmd,
  addDays,
  startOfMonth,
  parseDurationToMinutes,
  formatMinutes,
  getAvatarFromMemberName,
  getDurationFromTimes,
  getWeekRangeLabel,
  calculateWeekOffsetFromDate,
} from "./utils"

import { WeekNavigation } from "./components/WeekNavigation"
import { SummaryCards } from "./components/SummaryCards"
import { TimeEntriesTable } from "./components/TimeEntriesTable"
import { TaskTrackingManagementTable } from "./components/TaskTrackingManagementTable"
import { CalendarModal } from "./components/CalendarModal"
import { AddEntryModal } from "./components/AddEntryModal"

export function TimesheetsViewEdit() {
  const { memberRole } = useAuth()
  const canManageTaskTracking = canAccessAllSidebarTabs(memberRole)
  const [activeView, setActiveView] = useState<"entries" | "task-tracking">("entries")
  const [entries, setEntries] = useState<TimeEntry[]>([])
  const [memberOptions, setMemberOptions] = useState<{ id: string; name: string }[]>([])
  const [projectOptions, setProjectOptions] = useState<{ id: string; name: string }[]>([])
  const [selectedDate, setSelectedDate] = useState(2)
  const [weekOffset, setWeekOffset] = useState(0)
  const [isCalendarOpen, setIsCalendarOpen] = useState(false)
  const [isAddEntryOpen, setIsAddEntryOpen] = useState(false)
  const [openStatusDropdownId, setOpenStatusDropdownId] = useState<string | null>(null)
  const [showOnlyPending, setShowOnlyPending] = useState(false)
  const [addEntryForm, setAddEntryForm] = useState<AddEntryFormState>({
    memberId: "",
    projectId: "",
    task: "",
    date: "",
    startTime: "09:00",
    endTime: "17:00",
    status: "pending",
  })
  useEffect(() => {
    const ac = new AbortController()
    let cancelled = false
    Promise.all([
      getTimeEntries(undefined, { signal: ac.signal }),
      getMembers({ signal: ac.signal }).catch(() => []),
      getProjects({ signal: ac.signal }).catch(() => []),
    ])
      .then(([rows, members, projects]) => {
        if (cancelled) return
        setMemberOptions(members.map((m) => ({ id: m.id, name: m.name })))
        setProjectOptions(projects.map((p) => ({ id: p.id, name: p.name })))
        if (!rows?.length) return
        const memberById = new Map(members.map((m) => [m.id, m.name]))
        const projectById = new Map(projects.map((p) => [p.id, p.name]))
        const mapped = rows.map((row) => {
          const memberLabel = memberById.get(row.memberId) || row.memberId || "Member"
          const projectLabel = projectById.get(row.projectId) || row.projectId || ""
          return {
            id: row.id,
            member: memberLabel,
            avatar: getAvatarFromMemberName(memberLabel),
            project: projectLabel,
            task: row.taskId || "",
            date: row.date,
            startTime: row.startTime,
            endTime: row.endTime,
            duration:
              typeof row.duration === "number" ? formatMinutes(row.duration) : String(row.duration || "0h 00m"),
            status:
              row.status === "approved" ? "approved" : row.status === "rejected" ? "rejected" : "pending",
          }
        }) as TimeEntry[]
        setEntries(mapped)
      })
      .catch(() => {})
    return () => {
      cancelled = true
      ac.abort()
    }
  }, [])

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
  const [calendarMonth, setCalendarMonth] = useState<Date>(startOfMonth(selectedDateObj))

  const totalMinutes = visibleEntries.reduce(
    (acc, entry) => acc + parseDurationToMinutes(entry.duration),
    0
  )
  const pendingCount = visibleEntries.filter((entry) => entry.status === "pending").length
  const memberCount = new Set(visibleEntries.map((entry) => entry.member)).size

  const weekRangeLabel = getWeekRangeLabel(weekDates)
  const trackingDateFrom = formatYmd(weekDates[0]!)
  const trackingDateTo = formatYmd(weekDates[6]!)

  const handleAddEntry = () => {
    setAddEntryForm((prev) => ({ ...prev, date: selectedDateYmd }))
    setIsAddEntryOpen(true)
  }

  const handleSubmitAddEntry = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (
      !addEntryForm.memberId ||
      !addEntryForm.projectId ||
      !addEntryForm.task.trim() ||
      !addEntryForm.date ||
      !addEntryForm.startTime ||
      !addEntryForm.endTime
    ) {
      return
    }
    const memberLabel =
      memberOptions.find((m) => m.id === addEntryForm.memberId)?.name || addEntryForm.memberId
    const projectLabel =
      projectOptions.find((p) => p.id === addEntryForm.projectId)?.name || addEntryForm.projectId
    const duration = getDurationFromTimes(addEntryForm.startTime, addEntryForm.endTime)
    let created: TimeEntry = {
      id: `${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
      member: memberLabel,
      avatar: getAvatarFromMemberName(memberLabel),
      project: projectLabel,
      task: addEntryForm.task.trim(),
      date: addEntryForm.date,
      startTime: addEntryForm.startTime,
      endTime: addEntryForm.endTime,
      duration,
      status: addEntryForm.status,
    }
    try {
      const saved = await createTimeEntry({
        memberId: addEntryForm.memberId,
        projectId: addEntryForm.projectId,
        taskId: addEntryForm.task.trim(),
        date: addEntryForm.date,
        startTime: addEntryForm.startTime,
        endTime: addEntryForm.endTime,
        duration: parseDurationToMinutes(duration),
        billable: true,
      })
      created = { ...created, id: saved.id }
    } catch {}
    setEntries((prev) => [created, ...prev])
    setIsAddEntryOpen(false)
    setAddEntryForm({
      memberId: "",
      projectId: "",
      task: "",
      date: selectedDateYmd,
      startTime: "09:00",
      endTime: "17:00",
      status: "pending",
    })
  }

  const handleExport = useCallback(async () => {
    const ExcelJS = await import("exceljs")
    const workbook = new ExcelJS.Workbook()
    const worksheet = workbook.addWorksheet("Timesheets")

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

    rows.forEach((row) => worksheet.addRow(row))

    worksheet.addRow({})
    worksheet.addRow(["Week Range", weekRangeLabel])
    worksheet.addRow(["Selected Day", weekDates[selectedDate]!.toDateString()])
    worksheet.addRow(["Exported At", new Date().toLocaleString()])

    const buffer = await workbook.xlsx.writeBuffer()
    const blob = new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `timesheet-${formatYmd(weekDates[0]!)}.xlsx`
    a.click()
    URL.revokeObjectURL(url)
  }, [visibleEntries, weekRangeLabel, weekDates, selectedDate])

  const handleEdit = async (entryId: string) => {
    const nextTask = window.prompt("Update task name:", "Updated task")
    if (!nextTask) return
    setEntries((prev) =>
      prev.map((entry) =>
        entry.id === entryId ? { ...entry, task: nextTask.trim() || entry.task } : entry
      )
    )
    try {
      await updateTimeEntry(entryId, { taskId: nextTask.trim() })
    } catch {}
  }

  const handleDelete = async (entryId: string) => {
    const ok = window.confirm("Delete this time entry?")
    if (!ok) return
    setEntries((prev) => prev.filter((entry) => entry.id !== entryId))
    try {
      await deleteTimeEntry(entryId)
    } catch {}
  }

  const handleSetStatus = (entryId: string, nextStatus: TimeEntry["status"]) => {
    setEntries((prev) =>
      prev.map((entry) =>
        entry.id === entryId ? { ...entry, status: nextStatus } : entry
      )
    )
    setOpenStatusDropdownId(null)
  }

  const handleToggleStatusDropdown = (entryId: string) => {
    setOpenStatusDropdownId((prev) => (prev === entryId ? null : entryId))
  }

  const handlePickCalendarDay = (dayOfMonth: number) => {
    const picked = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth(), dayOfMonth)
    const { weekOffset: nextWeekOffset, dayIndex: nextDayIndex } = calculateWeekOffsetFromDate(picked)
    setWeekOffset(nextWeekOffset)
    setSelectedDate(nextDayIndex)
    setIsCalendarOpen(false)
  }

  const handlePrevMonth = () => {
    setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() - 1, 1))
  }

  const handleNextMonth = () => {
    setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 1))
  }

  return (
    <div className="p-6 space-y-6">
      <WeekNavigation
        weekDates={weekDates}
        selectedDate={selectedDate}
        weekRangeLabel={weekRangeLabel}
        showOnlyPending={showOnlyPending}
        onPreviousWeek={() => setWeekOffset((prev) => prev - 1)}
        onNextWeek={() => setWeekOffset((prev) => prev + 1)}
        onSelectDate={setSelectedDate}
        onOpenCalendar={() => setIsCalendarOpen(true)}
        onTogglePending={() => setShowOnlyPending((prev) => !prev)}
        onExport={handleExport}
        onAddEntry={handleAddEntry}
        showManagementView={canManageTaskTracking}
        activeView={activeView}
        onViewChange={setActiveView}
      />

      {activeView === "entries" ? (
        <>
          <SummaryCards
            totalMinutes={totalMinutes}
            entriesCount={visibleEntries.length}
            pendingCount={pendingCount}
            memberCount={memberCount}
            formatMinutes={formatMinutes}
          />

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            <TimeEntriesTable
              entries={selectedDayEntries}
              openStatusDropdownId={openStatusDropdownId}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onToggleStatusDropdown={handleToggleStatusDropdown}
              onSetStatus={handleSetStatus}
            />
          </motion.div>
        </>
      ) : canManageTaskTracking ? (
        <TaskTrackingManagementTable
          memberOptions={memberOptions}
          projectOptions={projectOptions}
          dateFrom={trackingDateFrom}
          dateTo={trackingDateTo}
        />
      ) : null}

      <CalendarModal
        isOpen={isCalendarOpen}
        calendarMonth={calendarMonth}
        selectedDateYmd={selectedDateYmd}
        onClose={() => setIsCalendarOpen(false)}
        onPrevMonth={handlePrevMonth}
        onNextMonth={handleNextMonth}
        onSelectDay={handlePickCalendarDay}
      />

      <AddEntryModal
        isOpen={isAddEntryOpen}
        form={addEntryForm}
        memberOptions={memberOptions}
        projectOptions={projectOptions}
        onClose={() => setIsAddEntryOpen(false)}
        onSubmit={handleSubmitAddEntry}
        onChange={(updates) => setAddEntryForm((prev) => ({ ...prev, ...updates }))}
      />
    </div>
  )
}
