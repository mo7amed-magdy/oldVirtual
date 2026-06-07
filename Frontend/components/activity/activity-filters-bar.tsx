"use client"

import { useMemo, type ReactNode } from "react"
import { Calendar, ChevronLeft, ChevronRight, Download, Search } from "lucide-react"
import { cn } from "@/lib/utils"
import { ActivityFeedToolbar } from "./activity-feed-toolbar"
import { ScreenshotDayPickerPopover } from "./screenshot-day-picker"
import { startOfDay } from "@/lib/activity/activity-day-utils"

interface ActivityFiltersBarProps {
  selectedDay: Date
  selectedDayLabel: string
  isSelectedToday: boolean
  showDayPicker: boolean
  onToggleDayPicker: () => void
  onCloseDayPicker: () => void
  onSelectDay: (day: Date) => void
  onShiftDay: (delta: number) => void
  searchQuery: string
  onSearchChange: (value: string) => void
  searchPlaceholder?: string
  onRefresh: () => void
  onExport?: () => void
  trailingEnd?: ReactNode
}

export function ActivityFiltersBar({
  selectedDay,
  selectedDayLabel,
  isSelectedToday,
  showDayPicker,
  onToggleDayPicker,
  onCloseDayPicker,
  onSelectDay,
  onShiftDay,
  searchQuery,
  onSearchChange,
  searchPlaceholder = "Search…",
  onRefresh,
  onExport,
  trailingEnd,
}: ActivityFiltersBarProps) {
  const leading = useMemo(
    () => (
      <div className="flex shrink-0 items-center gap-0.5">
        <button
          type="button"
          onClick={() => onShiftDay(-1)}
          className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100"
          aria-label="Previous day"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <ScreenshotDayPickerPopover
          open={showDayPicker}
          selectedDay={selectedDay}
          onSelectDay={(day) => onSelectDay(startOfDay(day))}
          onClose={onCloseDayPicker}
        >
          <button
            type="button"
            onClick={onToggleDayPicker}
            className={cn(
              "flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-sm font-medium transition-colors",
              showDayPicker
                ? "bg-blue-50 text-blue-700 ring-1 ring-blue-200"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200",
            )}
            title={selectedDay.toLocaleDateString()}
            aria-expanded={showDayPicker}
            aria-haspopup="dialog"
          >
            <Calendar className="h-4 w-4 shrink-0 text-blue-600" />
            <span className="whitespace-nowrap">{selectedDayLabel}</span>
          </button>
        </ScreenshotDayPickerPopover>
        <button
          type="button"
          onClick={() => onShiftDay(1)}
          disabled={isSelectedToday}
          className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 disabled:opacity-30"
          aria-label="Next day"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    ),
    [
      isSelectedToday,
      onCloseDayPicker,
      onSelectDay,
      onShiftDay,
      onToggleDayPicker,
      selectedDay,
      selectedDayLabel,
      showDayPicker,
    ],
  )

  const trailing = useMemo(
    () => (
      <>
        <div className="relative min-w-0 flex-1 basis-16">
          <Search className="absolute left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" aria-hidden />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            className="h-9 w-full min-w-0 rounded-lg border border-slate-200 bg-slate-50 pl-7 pr-1.5 text-sm focus:border-[#22C55E] focus:outline-none focus:ring-2 focus:ring-[#22C55E]/20"
          />
        </div>
        <div className="h-9 w-9 shrink-0">
          {onExport ? (
            <button
              type="button"
              title="Export"
              aria-label="Export"
              onClick={onExport}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            >
              <Download className="h-4 w-4" />
            </button>
          ) : null}
        </div>
      </>
    ),
    [onExport, onSearchChange, searchPlaceholder, searchQuery],
  )

  const trailingEndSlot = useMemo(
    () => (trailingEnd ? <div className="flex shrink-0 items-center">{trailingEnd}</div> : null),
    [trailingEnd],
  )

  return (
    <div className="rounded-xl border border-slate-100 bg-white p-2 shadow-sm sm:p-3">
      <ActivityFeedToolbar
        compact
        alignEnd
        onRefresh={onRefresh}
        leading={leading}
        trailing={trailing}
        trailingEnd={trailingEndSlot}
      />
    </div>
  )
}

export function ActivityCategoryPills({
  value,
  onChange,
}: {
  value: string
  onChange: (cat: string) => void
}) {
  return (
    <div className="flex shrink-0 items-center rounded-lg bg-slate-100 p-0.5">
      {["all", "productive", "neutral", "unproductive"].map((cat) => (
        <button
          key={cat}
          type="button"
          onClick={() => onChange(cat)}
          className={cn(
            "rounded-md px-2 py-1 text-xs font-medium capitalize transition-colors",
            value === cat ? "bg-white text-slate-800 shadow-sm" : "text-slate-500",
          )}
        >
          {cat === "all" ? "All" : cat}
        </button>
      ))}
    </div>
  )
}
