"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { motion } from "framer-motion"
import { CheckCircle2, RotateCcw } from "lucide-react"
import { cn } from "@/lib/utils"
import {
  fetchManagementTaskTracking,
  reviewTaskTimeTracking,
  type ManagementTaskTrackingRow,
} from "@/lib/api/task-time-tracking"
import {
  STATUS_CONFIG,
  type TaskStatus,
} from "@/components/projects/tasks/lib/constants"
import { formatMinutes } from "../utils"

function formatSeconds(seconds: number): string {
  const totalMinutes = Math.max(0, Math.floor(seconds / 60))
  return formatMinutes(totalMinutes)
}

function formatEstimated(seconds: number | null): string {
  if (seconds == null || seconds <= 0) return "—"
  return formatSeconds(seconds)
}

function formatDate(iso: string | null): string {
  if (!iso) return "—"
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return "—"
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })
}

interface TaskTrackingManagementTableProps {
  memberOptions: { id: string; name: string }[]
  projectOptions: { id: string; name: string }[]
  dateFrom: string
  dateTo: string
}

export function TaskTrackingManagementTable({
  memberOptions,
  projectOptions,
  dateFrom,
  dateTo,
}: TaskTrackingManagementTableProps) {
  const [rows, setRows] = useState<ManagementTaskTrackingRow[]>([])
  const [loading, setLoading] = useState(true)
  const [projectFilter, setProjectFilter] = useState("")
  const [memberFilter, setMemberFilter] = useState("")
  const [statusFilter, setStatusFilter] = useState("")
  const [reviewNotes, setReviewNotes] = useState<Record<string, string>>({})
  const [reviewingId, setReviewingId] = useState<string | null>(null)

  const loadRows = useCallback(async () => {
    setLoading(true)
    try {
      const data = await fetchManagementTaskTracking({
        projectId: projectFilter || undefined,
        memberId: memberFilter || undefined,
        status: statusFilter || undefined,
      })
      setRows(data)
    } finally {
      setLoading(false)
    }
  }, [projectFilter, memberFilter, statusFilter])

  useEffect(() => {
    void loadRows()
  }, [loadRows])

  const filteredRows = useMemo(() => {
    if (!dateFrom && !dateTo) return rows
    const fromMs = dateFrom ? Date.parse(dateFrom) : null
    const toMs = dateTo ? Date.parse(dateTo) + 86_400_000 - 1 : null
    return rows.filter((row) => {
      const activityMs = row.lastActivityAt ? Date.parse(row.lastActivityAt) : null
      const startedMs = row.startedAt ? Date.parse(row.startedAt) : null
      const refMs = activityMs ?? startedMs
      if (refMs == null || Number.isNaN(refMs)) return !dateFrom && !dateTo
      if (fromMs != null && Number.isFinite(fromMs) && refMs < fromMs) return false
      if (toMs != null && Number.isFinite(toMs) && refMs > toMs) return false
      return true
    })
  }, [rows, dateFrom, dateTo])

  const handleReview = async (taskId: string, decision: "approve" | "rework") => {
    setReviewingId(taskId)
    try {
      const result = await reviewTaskTimeTracking(taskId, decision, reviewNotes[taskId] ?? "")
      if (result) {
        setRows((prev) =>
          prev.map((row) =>
            row.taskId === taskId ? { ...row, taskStatus: result.taskStatus } : row,
          ),
        )
      }
    } finally {
      setReviewingId(null)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="space-y-4"
    >
      <div className="flex flex-wrap items-end gap-3 rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
        <div className="min-w-[160px] flex-1">
          <label className="mb-1 block text-xs font-medium text-slate-500">Project</label>
          <select
            value={projectFilter}
            onChange={(e) => setProjectFilter(e.target.value)}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700"
          >
            <option value="">All projects</option>
            {projectOptions.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
        <div className="min-w-[160px] flex-1">
          <label className="mb-1 block text-xs font-medium text-slate-500">Employee</label>
          <select
            value={memberFilter}
            onChange={(e) => setMemberFilter(e.target.value)}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700"
          >
            <option value="">All employees</option>
            {memberOptions.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </div>
        <div className="min-w-[140px] flex-1">
          <label className="mb-1 block text-xs font-medium text-slate-500">Task status</label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700"
          >
            <option value="">All statuses</option>
            {(Object.keys(STATUS_CONFIG) as TaskStatus[]).map((status) => (
              <option key={status} value={status}>
                {STATUS_CONFIG[status].label}
              </option>
            ))}
          </select>
        </div>
        <button
          type="button"
          onClick={() => void loadRows()}
          className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
        >
          Refresh
        </button>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-100 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50">
                {[
                  "Employee",
                  "Project",
                  "Task",
                  "Status",
                  "Estimated",
                  "Active",
                  "Idle",
                  "Progress",
                  "Started",
                  "Last activity",
                  "Review",
                ].map((label) => (
                  <th
                    key={label}
                    className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500"
                  >
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={11} className="px-4 py-8 text-center text-sm text-slate-500">
                    Loading task tracking…
                  </td>
                </tr>
              ) : filteredRows.length === 0 ? (
                <tr>
                  <td colSpan={11} className="px-4 py-8 text-center text-sm text-slate-500">
                    No task tracking records match your filters.
                  </td>
                </tr>
              ) : (
                filteredRows.map((row) => {
                  const status = (row.taskStatus as TaskStatus) || "todo"
                  const statusCfg = STATUS_CONFIG[status] ?? STATUS_CONFIG.todo
                  const isInReview = status === "in_review"
                  return (
                    <tr key={row.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 text-sm font-medium text-slate-700">
                        {row.employeeName}
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-600">{row.projectName || "—"}</td>
                      <td className="px-4 py-3 text-sm font-medium text-slate-700">{row.taskName}</td>
                      <td className="px-4 py-3">
                        <span
                          className={cn(
                            "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium",
                            statusCfg.bg,
                            statusCfg.color,
                          )}
                        >
                          {statusCfg.label}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-600">
                        {formatEstimated(row.estimatedSeconds)}
                      </td>
                      <td className="px-4 py-3 text-sm font-semibold text-slate-700">
                        {formatSeconds(row.activeSeconds)}
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-500">
                        {formatSeconds(row.idleSeconds)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex min-w-[100px] items-center gap-2">
                          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                            <div
                              className="h-full rounded-full bg-[#22C55E]"
                              style={{ width: `${row.progressPercent ?? 0}%` }}
                            />
                          </div>
                          <span className="text-xs font-medium text-slate-600">
                            {row.progressPercent ?? 0}%
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-500">
                        {formatDate(row.startedAt)}
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-500">
                        {formatDate(row.lastActivityAt)}
                      </td>
                      <td className="px-4 py-3">
                        {isInReview ? (
                          <div className="flex min-w-[220px] flex-col gap-2">
                            <input
                              type="text"
                              placeholder="Review notes (optional)"
                              value={reviewNotes[row.taskId] ?? ""}
                              onChange={(e) =>
                                setReviewNotes((prev) => ({
                                  ...prev,
                                  [row.taskId]: e.target.value,
                                }))
                              }
                              className="w-full rounded-lg border border-slate-200 px-2 py-1.5 text-xs text-slate-700"
                            />
                            <div className="flex gap-1">
                              <button
                                type="button"
                                disabled={reviewingId === row.taskId}
                                onClick={() => void handleReview(row.taskId, "approve")}
                                className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2 py-1 text-xs font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
                              >
                                <CheckCircle2 className="h-3 w-3" />
                                Approve
                              </button>
                              <button
                                type="button"
                                disabled={reviewingId === row.taskId}
                                onClick={() => void handleReview(row.taskId, "rework")}
                                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                              >
                                <RotateCcw className="h-3 w-3" />
                                Rework
                              </button>
                            </div>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  )
}
