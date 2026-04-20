"use client"

import { motion } from "framer-motion"
import { ChevronLeft, ChevronRight, Calendar } from "lucide-react"
import { cn } from "@/lib/utils"
import { weekDays } from "../data"

interface WeekNavigationProps {
  weekDates: Date[]
  selectedDate: number
  weekRangeLabel: string
  onPreviousWeek: () => void
  onNextWeek: () => void
  onSelectDate: (index: number) => void
  onOpenCalendar: () => void
}

export function WeekNavigation({
  weekDates,
  selectedDate,
  weekRangeLabel,
  onPreviousWeek,
  onNextWeek,
  onSelectDate,
  onOpenCalendar,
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
        <div className="flex items-center bg-slate-100 rounded-lg p-1">
          <button className={cn(
            "px-3 py-1.5 text-sm font-medium rounded-md transition-colors",
            "bg-white text-slate-800 shadow-sm"
          )}>
            List
          </button>
          <button
            onClick={onOpenCalendar}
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
