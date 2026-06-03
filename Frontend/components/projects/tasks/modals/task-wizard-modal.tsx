"use client"

import React, { useEffect, useState, useMemo } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { SearchableSelectField, DatePickerField } from "../../shared/primitives"
import { cn } from "@/lib/utils"
import { fetchTeamAssigneeOptions } from "../lib/team-assignee-options"
import {
  type Task,
  type Member,
  type TaskStatus,
  type Priority,
  STATUS_CONFIG,
  PRIORITY_CONFIG,
  BOARD_COLUMNS,
} from "../lib/constants"

interface TaskWizardModalProps {
  open: boolean
  onClose: () => void
  onSave: (editingId: string | null, values: any) => Promise<void>
  isDark: boolean
  task: Task | null
  projectId: string
  projectTeams: any[]
  projectMembers: Member[]
  allMembers: Member[]
  allTeamsById: Record<string, string>
  initialStatus?: TaskStatus
}

export function TaskWizardModal({
  open,
  onClose,
  onSave,
  isDark,
  task,
  projectId,
  projectTeams,
  projectMembers,
  allMembers,
  allTeamsById,
  initialStatus = "todo",
}: TaskWizardModalProps) {
  const isEditingTask = task !== null
  const teamsLoading = false
  const teamsLoadError = null

  const [newTaskTitle, setNewTaskTitle] = useState("")
  const [newTaskDescription, setNewTaskDescription] = useState("")
  const [newTaskStatus, setNewTaskStatus] = useState<TaskStatus>(initialStatus)
  const [newTaskPriority, setNewTaskPriority] = useState<Priority>("medium")
  const [newTaskTeamId, setNewTaskTeamId] = useState<string | null>(null)
  const [newTaskAssigneeId, setNewTaskAssigneeId] = useState<string | null>(null)
  const [newTaskStartDate, setNewTaskStartDate] = useState("")
  const [newTaskDueDate, setNewTaskDueDate] = useState("")
  const [newTaskDurationHoursPerDay, setNewTaskDurationHoursPerDay] = useState("")
  const [newTaskOvertimeHoursPerDay, setNewTaskOvertimeHoursPerDay] = useState("")
  const [newTaskPosition, setNewTaskPosition] = useState<"Top" | "Bottom">("Top")

  const [formAssigneeOptions, setFormAssigneeOptions] = useState<{ value: string; label: string }[]>([])
  const [formAssigneesLoading, setFormAssigneesLoading] = useState(false)
  const [createTaskError, setCreateTaskError] = useState<string | null>(null)
  const [isSavingTask, setIsSavingTask] = useState(false)

  // Populate from task
  useEffect(() => {
    if (!open) return
    setCreateTaskError(null)
    if (task) {
      setNewTaskTitle(task.title)
      setNewTaskDescription(task.description ?? "")
      setNewTaskStatus(task.status)
      setNewTaskPriority(task.priority)
      setNewTaskAssigneeId(task.assignedTo)
      setNewTaskStartDate(task.startDate ? task.startDate.slice(0, 10) : "")
      setNewTaskDueDate(task.dueDate ? task.dueDate.slice(0, 10) : "")
      setNewTaskTeamId(task.teamId)
      setNewTaskDurationHoursPerDay(task.durationHoursPerDay !== null ? String(task.durationHoursPerDay) : "")
      setNewTaskOvertimeHoursPerDay(task.overtimeHoursPerDay !== null ? String(task.overtimeHoursPerDay) : "")
    } else {
      setNewTaskTitle("")
      setNewTaskDescription("")
      setNewTaskStatus(initialStatus)
      setNewTaskPriority("medium")
      setNewTaskAssigneeId(null)
      setNewTaskStartDate("")
      setNewTaskDueDate("")
      setNewTaskTeamId(projectTeams.length === 1 ? projectTeams[0]!.id : null)
      setNewTaskDurationHoursPerDay("")
      setNewTaskOvertimeHoursPerDay("")
      setNewTaskPosition("Top")
    }
  }, [open, task, initialStatus, projectTeams])

  const memberLookups = useMemo(() => {
    const byId = new Map<string, Member>()
    for (const m of allMembers) byId.set(m.id, m)
    for (const m of projectMembers) byId.set(m.id, m)
    return [...byId.values()]
  }, [allMembers, projectMembers])

  const formTeamOptions = useMemo(() => {
    const resolveName = (teamId: string, fallback: string) => allTeamsById[teamId] ?? fallback
    const byId = new Map<string, any>()
    for (const team of projectTeams) byId.set(team.id, team)
    if (newTaskTeamId && !byId.has(newTaskTeamId)) {
      byId.set(newTaskTeamId, {
        id: newTaskTeamId,
        name: resolveName(newTaskTeamId, "Assigned team"),
      })
    }
    return [...byId.values()].sort((a, b) => a.name.localeCompare(b.name))
  }, [projectTeams, newTaskTeamId, allTeamsById])

  // Build assignee options
  useEffect(() => {
    if (!open) return
    let cancelled = false
    setFormAssigneesLoading(true)

    async function buildAssigneeOptions() {
      const teamsToQuery = newTaskTeamId ? [newTaskTeamId] : projectTeams.map((t) => t.id)
      const teamMemberSets = await Promise.all(
        teamsToQuery.map((tid) => fetchTeamAssigneeOptions(tid, memberLookups).catch(() => []))
      )
      const seen = new Set<string>()
      let options: { value: string; label: string }[] = []
      for (const opts of teamMemberSets) {
        for (const opt of opts) {
          if (!seen.has(opt.value)) { seen.add(opt.value); options.push(opt) }
        }
      }
      for (const member of projectMembers) {
        if (!seen.has(member.id)) {
          seen.add(member.id)
          options.push({ value: member.id, label: member.name })
        }
      }
      if (newTaskAssigneeId && !seen.has(newTaskAssigneeId)) {
        const member = memberLookups.find((m) => m.id === newTaskAssigneeId)
        if (member) options = [{ value: member.id, label: member.name }, ...options]
      }
      return options
    }

    buildAssigneeOptions()
      .then((options) => {
        if (!cancelled) setFormAssigneeOptions(options)
      })
      .catch(() => {
        if (!cancelled) setFormAssigneeOptions([])
      })
      .finally(() => {
        if (!cancelled) setFormAssigneesLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [open, newTaskTeamId, memberLookups, newTaskAssigneeId, projectTeams, projectMembers])

  async function handleSave() {
    if (!newTaskTitle.trim() || isSavingTask) return
    if (formTeamOptions.length > 0 && !newTaskTeamId) {
      setCreateTaskError("Select a team")
      return
    }

    setIsSavingTask(true)
    setCreateTaskError(null)

    try {
      await onSave(task ? task.id : null, {
        title: newTaskTitle.trim(),
        description: newTaskDescription.trim(),
        teamId: newTaskTeamId,
        status: newTaskStatus,
        priority: newTaskPriority,
        assignedTo: newTaskAssigneeId,
        startDate: newTaskStartDate,
        dueDate: newTaskDueDate,
        durationHoursPerDay: newTaskDurationHoursPerDay,
        overtimeHoursPerDay: newTaskOvertimeHoursPerDay,
        position: newTaskPosition,
      })
      onClose()
    } catch (error: any) {
      setCreateTaskError(error instanceof Error ? error.message : "Failed to save task")
    } finally {
      setIsSavingTask(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent
        className={cn(
          "w-[92vw] max-w-2xl gap-0 p-6 sm:max-w-2xl",
          isDark ? "bg-[#151b2d] border-[#2e3447] text-[#dce1fb]" : "",
        )}
      >
        <DialogHeader className="pb-1">
          <DialogTitle className="text-lg font-semibold">
            {isEditingTask ? "Edit task" : "Create new task"}
          </DialogTitle>
        </DialogHeader>
        <div className="grid grid-cols-1 gap-x-5 gap-y-4 py-4 sm:grid-cols-2">
          <div className="space-y-1.5 sm:col-span-2">
            <label className={cn("text-xs font-semibold text-slate-500", isDark && "text-slate-400")}>NAME</label>
            <input
              type="text"
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              className={cn(
                "w-full rounded-lg border px-3 py-2 text-sm focus:border-blue-500 focus:outline-none",
                isDark ? "border-[#2e3447] bg-[#191f31]" : "border-slate-200 bg-white",
              )}
            />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <label className={cn("text-xs font-semibold text-slate-500", isDark && "text-slate-400")}>DESCRIPTION</label>
            <textarea
              value={newTaskDescription}
              onChange={(e) => setNewTaskDescription(e.target.value)}
              rows={2}
              placeholder="Optional details…"
              className={cn(
                "w-full resize-none rounded-lg border px-3 py-2 text-sm focus:border-blue-500 focus:outline-none",
                isDark ? "border-[#2e3447] bg-[#191f31]" : "border-slate-200 bg-white",
              )}
            />
          </div>
          <div className="space-y-1.5">
            <label className={cn("text-xs font-semibold text-slate-500", isDark && "text-slate-400")}>
              TEAM {formTeamOptions.length > 0 ? <span className="text-red-500">*</span> : null}
            </label>
            {teamsLoading ? (
              <p className="text-sm text-slate-400">Loading teams…</p>
            ) : teamsLoadError ? (
              <p className="text-sm text-red-500">{teamsLoadError}</p>
            ) : formTeamOptions.length === 0 ? (
              <p className="text-sm text-slate-400">
                No teams linked.
              </p>
            ) : (
              <SearchableSelectField
                value={newTaskTeamId}
                onChange={(v) => {
                  setNewTaskTeamId(v)
                  setNewTaskAssigneeId(null)
                  setCreateTaskError(null)
                }}
                placeholder="Select team"
                className="w-full"
                isDark={isDark}
                options={formTeamOptions.map((team) => ({ value: team.id, label: team.name }))}
              />
            )}
          </div>
          <div className="space-y-1.5">
            <label className={cn("text-xs font-semibold text-slate-500", isDark && "text-slate-400")}>
              DURATION HOURLY / DAY
            </label>
            <input
              type="number"
              min={0}
              step={0.25}
              value={newTaskDurationHoursPerDay}
              onChange={(e) => setNewTaskDurationHoursPerDay(e.target.value)}
              placeholder="e.g. 8"
              className={cn(
                "w-full rounded-lg border px-3 py-2 text-sm focus:border-blue-500 focus:outline-none",
                isDark ? "border-[#2e3447] bg-[#191f31]" : "border-slate-200 bg-white",
              )}
            />
          </div>
          <div className="space-y-1.5">
            <label className={cn("text-xs font-semibold text-slate-500", isDark && "text-slate-400")}>
              OVERTIME HOURLY PER DAY
            </label>
            <input
              type="number"
              min={0}
              step={0.25}
              value={newTaskOvertimeHoursPerDay}
              onChange={(e) => setNewTaskOvertimeHoursPerDay(e.target.value)}
              placeholder="e.g. 2"
              className={cn(
                "w-full rounded-lg border px-3 py-2 text-sm focus:border-blue-500 focus:outline-none",
                isDark ? "border-[#2e3447] bg-[#191f31]" : "border-slate-200 bg-white",
              )}
            />
          </div>
          <div className="space-y-1.5">
            <label className={cn("text-xs font-semibold text-slate-500", isDark && "text-slate-400")}>LIST</label>
            <SearchableSelectField
              value={newTaskStatus}
              onChange={(v) => v && setNewTaskStatus(v as TaskStatus)}
              placeholder="Select list"
              className="w-full"
              isDark={isDark}
              options={BOARD_COLUMNS.map((col) => ({
                value: col,
                label: STATUS_CONFIG[col].label,
              }))}
            />
          </div>
          <div className="space-y-1.5">
            <label className={cn("text-xs font-semibold text-slate-500", isDark && "text-slate-400")}>PRIORITY</label>
            <SearchableSelectField
              value={newTaskPriority}
              onChange={(v) => v && setNewTaskPriority(v as Priority)}
              placeholder="Select priority"
              className="w-full"
              isDark={isDark}
              options={(Object.keys(PRIORITY_CONFIG) as Priority[]).map((p) => ({
                value: p,
                label: PRIORITY_CONFIG[p].label,
              }))}
            />
          </div>
          <div className="space-y-1.5">
            <label className={cn("text-xs font-semibold text-slate-500", isDark && "text-slate-400")}>ASSIGNEE</label>
            {formTeamOptions.length > 0 && !newTaskTeamId ? (
              <p className={cn("text-sm", isDark ? "text-[#bccbb9]" : "text-slate-500")}>
                Select a team first.
              </p>
            ) : formAssigneesLoading ? (
              <p className={cn("text-sm", isDark ? "text-[#bccbb9]" : "text-slate-500")}>Loading members…</p>
            ) : (
              <SearchableSelectField
                value={newTaskAssigneeId}
                onChange={(v) => setNewTaskAssigneeId(v)}
                placeholder={newTaskTeamId ? "Unassigned or member" : "Unassigned"}
                className="w-full"
                isDark={isDark}
                clearable
                options={[
                  { value: null, label: "Unassigned" },
                  ...formAssigneeOptions,
                ]}
              />
            )}
          </div>
          <div className="space-y-1.5">
            <label className={cn("text-xs font-semibold text-slate-500", isDark && "text-slate-400")}>START DATE</label>
            <DatePickerField
              value={newTaskStartDate}
              onChange={setNewTaskStartDate}
              placeholder="Select date"
            />
          </div>
          <div className="space-y-1.5">
            <label className={cn("text-xs font-semibold text-slate-500", isDark && "text-slate-400")}>DUE DATE</label>
            <DatePickerField
              value={newTaskDueDate}
              onChange={setNewTaskDueDate}
              placeholder="Select date"
            />
          </div>
          {!isEditingTask ? (
            <div className="space-y-1.5">
              <label className={cn("text-xs font-semibold text-slate-500", isDark && "text-slate-400")}>POSITION</label>
              <SearchableSelectField
                value={newTaskPosition}
                onChange={(v) => v && setNewTaskPosition(v as "Top" | "Bottom")}
                placeholder="Select position"
                className="w-full"
                isDark={isDark}
                options={[
                  { value: "Top", label: "Top" },
                  { value: "Bottom", label: "Bottom" },
                ]}
              />
            </div>
          ) : null}
        </div>
        {createTaskError ? <p className="text-sm text-red-500 px-1 pb-2">{createTaskError}</p> : null}
        <DialogFooter className="gap-2">
          <button
            type="button"
            onClick={onClose}
            className={cn("px-6 py-2.5 rounded-lg text-sm font-medium border transition-colors", isDark ? "border-[#2e3447] hover:bg-[#2e3447]" : "border-slate-200 hover:bg-slate-50")}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={!newTaskTitle.trim() || (formTeamOptions.length > 0 && !newTaskTeamId) || isSavingTask}
            className={cn("px-6 py-2.5 text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-50", isDark ? "bg-[#4be277] hover:bg-[#4be277]/90 text-black" : "bg-blue-400 hover:bg-blue-500")}
          >
            {isSavingTask ? (isEditingTask ? "Saving…" : "Creating…") : isEditingTask ? "Save" : "Create"}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
