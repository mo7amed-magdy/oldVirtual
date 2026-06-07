"use client"

import { motion } from "framer-motion"
import { ChevronLeft, ChevronRight, Calendar, Download, Filter, Plus } from "lucide-react"
import { cn } from "@/lib/utils"
import { weekDays } from "../data"

interface WeekNavigationProps {
  weekDates: Date[]
  selectedDate: number
  weekRangeLabel: string
  showOnlyPending: boolean
  onPreviousWeek: () => void
  onNextWeek: () => void
  onSelectDate: (index: number) => void
  onOpenCalendar: () => void
  onTogglePending: () => void
  onExport: () => void
  onAddEntry: () => void
  showManagementView?: boolean
  activeView?: "entries" | "task-tracking"
  onViewChange?: (view: "entries" | "task-tracking") => void
}

export function WeekNavigation({
  weekDates,
  selectedDate,
  weekRangeLabel,
  showOnlyPending,
  onPreviousWeek,
  onNextWeek,
  onSelectDate,
  onOpenCalendar,
  onTogglePending,
  onExport,
  onAddEntry,
  showManagementView = false,
  activeView = "entries",
  onViewChange,
}: WeekNavigationProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className="bg-white rounded-xl border border-slate-100 shadow-sm p-4"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <button
            onClick={onPreviousWeek}
            className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <ChevronLeft className="w-5 h-5 text-slate-600" />
          </button>
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-slate-500" />
            <span className="font-semibold text-slate-800">{weekRangeLabel}</span>
          </div>
          <button
            onClick={onNextWeek}
            className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <ChevronRight className="w-5 h-5 text-slate-600" />
          </button>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-2">
          <button
            type="button"
            onClick={onTogglePending}
            className={cn(
              "flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium transition-colors hover:bg-slate-50",
              showOnlyPending ? "border-amber-200 bg-amber-50 text-amber-700" : "text-slate-600",
            )}
          >
            <Filter className="h-4 w-4" />
            {showOnlyPending ? "Pending only" : "Filter"}
          </button>
          <button
            type="button"
            onClick={onExport}
            className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50"
          >
            <Download className="h-4 w-4" />
            Export
          </button>
          <button
            type="button"
            onClick={onAddEntry}
            className="flex items-center gap-2 rounded-lg bg-[#22C55E] px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-[#16A34A]"
          >
            <Plus className="h-4 w-4" />
            Add Entry
          </button>
          <div className="flex items-center rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => onViewChange?.("entries")}
              className={cn(
                "rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
                activeView === "entries"
                  ? "bg-white text-slate-800 shadow-sm"
                  : "text-slate-500 hover:text-slate-700",
              )}
            >
              List
            </button>
            {showManagementView && (
              <button
                type="button"
                onClick={() => onViewChange?.("task-tracking")}
                className={cn(
                  "rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
                  activeView === "task-tracking"
                    ? "bg-white text-slate-800 shadow-sm"
                    : "text-slate-500 hover:text-slate-700",
                )}
              >
                Task Tracking
              </button>
            )}
            <button
              type="button"
              onClick={onOpenCalendar}
              className={cn(
                "rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
                "text-slate-500 hover:text-slate-700",
              )}
            >
              Calendar
            </button>
          </div>
        </div>
      </div>

      {/* Week Days */}
      <div className="grid grid-cols-7 gap-2">
        {weekDays.map((day, index) => (
          <button
            key={day}
            onClick={() => onSelectDate(index)}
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
  )
}
