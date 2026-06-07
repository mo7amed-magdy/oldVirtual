"use client"

import { motion } from "framer-motion"
import { Edit3, Trash2, MoreHorizontal } from "lucide-react"
import { cn } from "@/lib/utils"
import { TimeEntry } from "../types"

interface TimeEntriesTableProps {
  entries: TimeEntry[]
  openStatusDropdownId: string | null
  onEdit: (id: string) => void
  onDelete: (id: string) => void
  onToggleStatusDropdown: (id: string) => void
  onSetStatus: (id: string, status: TimeEntry["status"]) => void
}

export function TimeEntriesTable({
  entries,
  openStatusDropdownId,
  onEdit,
  onDelete,
  onToggleStatusDropdown,
  onSetStatus,
}: TimeEntriesTableProps) {
  return (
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
                 Task / Project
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
            {entries.map((entry, index) => (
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
                      onClick={() => onEdit(entry.id)}
                      className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                    >
                      <Edit3 className="w-4 h-4 text-slate-500" />
                    </button>
                    <button
                      onClick={() => onDelete(entry.id)}
                      className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4 text-slate-500" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleStatusDropdown(entry.id)}
                      className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                    >
                      <MoreHorizontal className="w-4 h-4 text-slate-500" />
                    </button>
                    {openStatusDropdownId === entry.id && (
                      <div className="absolute right-0 top-10 z-20 w-36 rounded-lg border border-slate-200 bg-white shadow-lg">
                        {(["approved", "pending", "rejected"] as const).map((status) => (
                          <button
                            type="button"
                            key={status}
                            onClick={() => onSetStatus(entry.id, status)}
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
                    )}
                  </div>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </motion.div>
  )
}
