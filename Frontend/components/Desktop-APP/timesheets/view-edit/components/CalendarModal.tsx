"use client"

import { ChevronLeft, ChevronRight, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { weekDays, monthNames } from "../data"
import { formatYmd, calculateCalendarCells } from "../utils"

interface CalendarModalProps {
  isOpen: boolean
  calendarMonth: Date
  selectedDateYmd: string
  onClose: () => void
  onPrevMonth: () => void
  onNextMonth: () => void
  onSelectDay: (day: number) => void
}

export function CalendarModal({
  isOpen,
  calendarMonth,
  selectedDateYmd,
  onClose,
  onPrevMonth,
  onNextMonth,
  onSelectDay,
}: CalendarModalProps) {
  if (!isOpen) return null

  const calendarCells = calculateCalendarCells(calendarMonth)

  return (
    <div className="fixed inset-0 z-100 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-3xl rounded-xl border border-slate-100 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 p-5">
          <h3 className="text-lg font-semibold text-slate-800">Select date</h3>
          <button
            onClick={onClose}
            className="rounded-lg p-2 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>
        <div className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <button
              onClick={onPrevMonth}
              className="p-2 rounded-lg hover:bg-slate-100 transition-colors"
            >
              <ChevronLeft className="w-5 h-5 text-slate-600" />
            </button>
            <p className="text-base font-semibold text-slate-800">
              {monthNames[calendarMonth.getMonth()]} {calendarMonth.getFullYear()}
            </p>
            <button
              onClick={onNextMonth}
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
                  onClick={() => onSelectDay(day)}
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
  )
}
