"use client"

import { useState, useMemo } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  ChevronLeft, ChevronDown, ChevronRight, Calendar,
  Download, Play, Clock, Filter, Save,
  Check, X, TrendingUp, CreditCard, ChevronUp,
  Table2, Plus,
} from "lucide-react"
import { cn } from "@/lib/utils"

// ─── Types ─────────────────────────────────────────────────────────────────────

type Metric = "total_hours" | "activity" | "total_spent"
type GroupBy = "date_per_day" | "date_per_week" | "member" | "project" | "client" | "team"

interface DayRow {
  date: string; dateLabel: string; memberCount: number; projectCount: number
  client: string; team: string; todo: string; regularHours: string
  totalHours: string; activityPct: number; idlePct: string; idleHr: string
  totalSpent: string; trackedHours: number; manualHours: number
}

interface MemberSubRow {
  name: string; avatar: string; regularHours: string; totalHours: string
  activityPct: number; idlePct: string; idleHr: string; totalSpent: string; trackedHours: number
}

// ─── Data ──────────────────────────────────────────────────────────────────────

const DAYS: DayRow[] = [
  { date: "2026-03-16", dateLabel: "Mon, Mar 16, 2026", memberCount: 6, projectCount: 6, client: "-", team: "-", todo: "-", regularHours: "23:53:11", totalHours: "23:53:11", activityPct: 39, idlePct: "-", idleHr: "0:00:00", totalSpent: "$0.00", trackedHours: 23.88, manualHours: 0 },
  { date: "2026-03-17", dateLabel: "Tue, Mar 17, 2026", memberCount: 5, projectCount: 5, client: "-", team: "-", todo: "-", regularHours: "24:37:02", totalHours: "24:37:02", activityPct: 31, idlePct: "-", idleHr: "0:00:00", totalSpent: "$0.00", trackedHours: 24.62, manualHours: 0 },
  { date: "2026-03-18", dateLabel: "Wed, Mar 18, 2026", memberCount: 5, projectCount: 5, client: "-", team: "-", todo: "-", regularHours: "30:50:30", totalHours: "30:50:30", activityPct: 30, idlePct: "-", idleHr: "0:00:00", totalSpent: "$0.00", trackedHours: 30.84, manualHours: 0 },
  { date: "2026-03-19", dateLabel: "Thu, Mar 19, 2026", memberCount: 3, projectCount: 3, client: "-", team: "-", todo: "-", regularHours: "11:30:27", totalHours: "11:30:27", activityPct: 42, idlePct: "-", idleHr: "0:00:00", totalSpent: "$0.00", trackedHours: 11.51, manualHours: 0 },
]

const MEMBER_ROWS: Record<string, MemberSubRow[]> = {
  "2026-03-16": [
    { name: "Sarah Johnson", avatar: "SJ", regularHours: "5:12:03", totalHours: "5:12:03", activityPct: 52, idlePct: "-", idleHr: "0:00:00", totalSpent: "$0.00", trackedHours: 5.2 },
    { name: "Mike Chen", avatar: "MC", regularHours: "4:44:21", totalHours: "4:44:21", activityPct: 41, idlePct: "-", idleHr: "0:00:00", totalSpent: "$0.00", trackedHours: 4.74 },
    { name: "Emily Davis", avatar: "ED", regularHours: "3:58:47", totalHours: "3:58:47", activityPct: 38, idlePct: "-", idleHr: "0:00:00", totalSpent: "$0.00", trackedHours: 3.98 },
    { name: "Alex Thompson", avatar: "AT", regularHours: "4:11:00", totalHours: "4:11:00", activityPct: 29, idlePct: "-", idleHr: "0:00:00", totalSpent: "$0.00", trackedHours: 4.18 },
    { name: "Lisa Wang", avatar: "LW", regularHours: "3:22:10", totalHours: "3:22:10", activityPct: 44, idlePct: "-", idleHr: "0:00:00", totalSpent: "$0.00", trackedHours: 3.37 },
    { name: "Jordan Lee", avatar: "JL", regularHours: "2:24:50", totalHours: "2:24:50", activityPct: 33, idlePct: "-", idleHr: "0:00:00", totalSpent: "$0.00", trackedHours: 2.41 },
  ],
  "2026-03-17": [
    { name: "Sarah Johnson", avatar: "SJ", regularHours: "5:30:12", totalHours: "5:30:12", activityPct: 48, idlePct: "-", idleHr: "0:00:00", totalSpent: "$0.00", trackedHours: 5.5 },
    { name: "Mike Chen", avatar: "MC", regularHours: "5:02:44", totalHours: "5:02:44", activityPct: 35, idlePct: "-", idleHr: "0:00:00", totalSpent: "$0.00", trackedHours: 5.05 },
    { name: "Emily Davis", avatar: "ED", regularHours: "4:44:06", totalHours: "4:44:06", activityPct: 27, idlePct: "-", idleHr: "0:00:00", totalSpent: "$0.00", trackedHours: 4.74 },
    { name: "Alex Thompson", avatar: "AT", regularHours: "4:55:00", totalHours: "4:55:00", activityPct: 22, idlePct: "-", idleHr: "0:00:00", totalSpent: "$0.00", trackedHours: 4.92 },
    { name: "Lisa Wang", avatar: "LW", regularHours: "4:25:00", totalHours: "4:25:00", activityPct: 31, idlePct: "-", idleHr: "0:00:00", totalSpent: "$0.00", trackedHours: 4.42 },
  ],
  "2026-03-18": [
    { name: "Sarah Johnson", avatar: "SJ", regularHours: "7:14:20", totalHours: "7:14:20", activityPct: 44, idlePct: "-", idleHr: "0:00:00", totalSpent: "$0.00", trackedHours: 7.24 },
    { name: "Mike Chen", avatar: "MC", regularHours: "6:30:00", totalHours: "6:30:00", activityPct: 28, idlePct: "-", idleHr: "0:00:00", totalSpent: "$0.00", trackedHours: 6.5 },
    { name: "Emily Davis", avatar: "ED", regularHours: "5:58:10", totalHours: "5:58:10", activityPct: 22, idlePct: "-", idleHr: "0:00:00", totalSpent: "$0.00", trackedHours: 5.97 },
    { name: "Alex Thompson", avatar: "AT", regularHours: "5:44:00", totalHours: "5:44:00", activityPct: 25, idlePct: "-", idleHr: "0:00:00", totalSpent: "$0.00", trackedHours: 5.73 },
    { name: "Lisa Wang", avatar: "LW", regularHours: "5:24:00", totalHours: "5:24:00", activityPct: 34, idlePct: "-", idleHr: "0:00:00", totalSpent: "$0.00", trackedHours: 5.4 },
  ],
  "2026-03-19": [
    { name: "Sarah Johnson", avatar: "SJ", regularHours: "4:12:10", totalHours: "4:12:10", activityPct: 55, idlePct: "-", idleHr: "0:00:00", totalSpent: "$0.00", trackedHours: 4.2 },
    { name: "Mike Chen", avatar: "MC", regularHours: "3:44:07", totalHours: "3:44:07", activityPct: 38, idlePct: "-", idleHr: "0:00:00", totalSpent: "$0.00", trackedHours: 3.74 },
    { name: "Lisa Wang", avatar: "LW", regularHours: "3:34:10", totalHours: "3:34:10", activityPct: 33, idlePct: "-", idleHr: "0:00:00", totalSpent: "$0.00", trackedHours: 3.57 },
  ],
}

const AVATAR_COLORS: Record<string, string> = {
  SJ: "#6366f1", MC: "#22c55e", ED: "#f59e0b",
  AT: "#ec4899", LW: "#14b8a6", JL: "#8b5cf6",
}

const GROUP_BY_OPTIONS = [
  { value: "date_per_day", label: "Date per day" },
  { value: "date_per_week", label: "Date per week" },
  { value: "member", label: "Member" },
  { value: "project", label: "Project" },
  { value: "client", label: "Client" },
  { value: "team", label: "Team" },
]

const METRIC_OPTIONS = [
  { value: "total_hours", label: "Total hours" },
  { value: "activity", label: "Activity %" },
  { value: "total_spent", label: "Total spent" },
]

const COLUMN_DEFS = [
  { key: "client", label: "Client", defaultOn: true },
  { key: "team", label: "Team", defaultOn: true },
  { key: "todo", label: "To-do", defaultOn: true },
  { key: "regular_hours", label: "Regular hours", defaultOn: false },
  { key: "activity_pct", label: "Activity %", defaultOn: true },
  { key: "idle_pct", label: "Idle (%)", defaultOn: true },
  { key: "idle_hr", label: "Idle (hr)", defaultOn: true },
]

// ─── Date picker ──────────────────────────────────────────────────────────────

const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"]
const DAY_NAMES = ["Mo","Tu","We","Th","Fr","Sa","Su"]

function getDaysInMonth(year: number, month: number) { return new Date(year, month + 1, 0).getDate() }
function getFirstDayOfWeek(year: number, month: number) {
  const d = new Date(year, month, 1).getDay()
  return d === 0 ? 6 : d - 1 // Mon=0
}
function sameDay(a: Date | null, b: Date | null) {
  if (!a || !b) return false
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
}
function isBetween(d: Date, start: Date | null, end: Date | null) {
  if (!start || !end) return false
  const t = d.getTime()
  return t > Math.min(start.getTime(), end.getTime()) && t < Math.max(start.getTime(), end.getTime())
}

function CalendarGrid({ year, month, onMonthChange, start, end, hovered, onSelect, onHover }: {
  year: number; month: number
  onMonthChange: (y: number, m: number) => void
  start: Date | null; end: Date | null; hovered: Date | null
  onSelect: (d: Date) => void; onHover: (d: Date | null) => void
}) {
  const daysInMonth = getDaysInMonth(year, month)
  const firstDow = getFirstDayOfWeek(year, month)
  const prevDays = getDaysInMonth(year, month - 1 < 0 ? 11 : month - 1)
  const effectiveEnd = end ?? hovered

  const cells: { date: Date; inMonth: boolean }[] = []
  for (let i = firstDow - 1; i >= 0; i--) {
    const d = new Date(year, month - 1 < 0 ? year - 1 : year, month === 0 ? 12 - i : prevDays - i)
    cells.push({ date: new Date(year, month - 1, -(firstDow - 1 - (firstDow - 1 - i))), inMonth: false })
  }
  // Simpler: build all 42 cells
  const allCells: { date: Date; inMonth: boolean }[] = []
  for (let i = 0; i < firstDow; i++) {
    const day = prevDays - firstDow + 1 + i
    allCells.push({ date: new Date(month === 0 ? year - 1 : year, month === 0 ? 11 : month - 1, day), inMonth: false })
  }
  for (let i = 1; i <= daysInMonth; i++) {
    allCells.push({ date: new Date(year, month, i), inMonth: true })
  }
  const remaining = 42 - allCells.length
  for (let i = 1; i <= remaining; i++) {
    allCells.push({ date: new Date(month === 11 ? year + 1 : year, month === 11 ? 0 : month + 1, i), inMonth: false })
  }

  return (
    <div className="min-w-[280px]">
      <div className="flex items-center justify-between mb-4 px-1">
        <button onClick={() => onMonthChange(month === 0 ? year - 1 : year, month === 0 ? 11 : month - 1)} className="p-1 hover:bg-slate-100 rounded transition-colors">
          <ChevronLeft className="w-4 h-4 text-slate-500" />
        </button>
        <span className="text-sm font-semibold">
          <span className="text-blue-500">{MONTHS[month]}</span>{" "}
          <span className="text-slate-600">{year}</span>
        </span>
        <button onClick={() => onMonthChange(month === 11 ? year + 1 : year, month === 11 ? 0 : month + 1)} className="p-1 hover:bg-slate-100 rounded transition-colors">
          <ChevronRight className="w-4 h-4 text-slate-500" />
        </button>
      </div>
      <div className="grid grid-cols-7 mb-1">
        {DAY_NAMES.map(n => <div key={n} className="text-center text-xs font-semibold text-slate-600 py-1">{n}</div>)}
      </div>
      <div className="grid grid-cols-7">
        {allCells.map((cell, i) => {
          const isStart = sameDay(cell.date, start)
          const isEnd = sameDay(cell.date, effectiveEnd ?? null)
          const inRange = isBetween(cell.date, start, effectiveEnd)
          const isToday = sameDay(cell.date, new Date())
          return (
            <div
              key={i}
              className={cn(
                "relative h-9 flex items-center justify-center cursor-pointer text-sm transition-colors",
                !cell.inMonth && "opacity-30",
                inRange && "bg-blue-100",
                (isStart || isEnd) && "bg-blue-500",
                isStart && "rounded-l-full",
                isEnd && "rounded-r-full",
                !isStart && !isEnd && inRange && "",
              )}
              onClick={() => cell.inMonth && onSelect(cell.date)}
              onMouseEnter={() => onHover(cell.date)}
              onMouseLeave={() => onHover(null)}
            >
              <span className={cn(
                "w-8 h-8 flex items-center justify-center rounded-full text-sm",
                isStart || isEnd ? "text-white font-semibold" : cell.inMonth ? "text-slate-700 hover:bg-blue-100" : "text-slate-400",
                isToday && !isStart && !isEnd && "font-bold",
              )}>
                {cell.date.getDate()}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function DateRangePicker({ label, onClose }: { label: string; onClose: (label: string) => void }) {
  const [leftYear, setLeftYear] = useState(2026)
  const [leftMonth, setLeftMonth] = useState(2) // March = 2
  const [start, setStart] = useState<Date | null>(new Date(2026, 2, 16))
  const [end, setEnd] = useState<Date | null>(new Date(2026, 2, 22))
  const [hovered, setHovered] = useState<Date | null>(null)
  const [selectingEnd, setSelectingEnd] = useState(false)

  const rightYear = leftMonth === 11 ? leftYear + 1 : leftYear
  const rightMonth = leftMonth === 11 ? 0 : leftMonth + 1

  function handleSelect(d: Date) {
    if (!start || (start && end)) {
      setStart(d); setEnd(null); setSelectingEnd(true)
    } else {
      if (d < start) { setEnd(start); setStart(d) }
      else setEnd(d)
      setSelectingEnd(false)
    }
  }

  function handleMonthChange(y: number, m: number) { setLeftYear(y); setLeftMonth(m) }

  function formatRange() {
    if (!start) return "Select range"
    const fmt = (d: Date) => d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" })
    return end ? `${fmt(start)} - ${fmt(end)}` : fmt(start)
  }

  const PRESETS = ["Today","Yesterday","Last 7 days","Last week","Last 2 weeks","This month","Last month"]

  return (
    <motion.div
      initial={{ opacity: 0, y: -8, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -8, scale: 0.97 }}
      transition={{ duration: 0.15 }}
      className="absolute left-0 top-12 z-30 bg-white rounded-2xl border border-slate-100 shadow-2xl flex overflow-hidden"
      style={{ minWidth: 700 }}
    >
      {/* Presets */}
      <div className="flex flex-col gap-1 p-4 border-r border-slate-100 min-w-[130px]">
        {PRESETS.map(p => (
          <button key={p} onClick={() => {}} className="px-3 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg text-left transition-colors whitespace-nowrap">
            {p}
          </button>
        ))}
      </div>
      {/* Calendars */}
      <div className="p-5 space-y-3">
        <div className="flex gap-8">
          <CalendarGrid year={leftYear} month={leftMonth} onMonthChange={handleMonthChange} start={start} end={end} hovered={hovered} onSelect={handleSelect} onHover={setHovered} />
          <CalendarGrid year={rightYear} month={rightMonth} onMonthChange={(y,m) => { setLeftYear(m === 0 ? y - 1 : y); setLeftMonth(m === 0 ? 11 : m - 1) }} start={start} end={end} hovered={hovered} onSelect={handleSelect} onHover={setHovered} />
        </div>
        <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
          <button onClick={() => onClose(label)} className="px-4 py-1.5 text-sm text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">Cancel</button>
          <button onClick={() => onClose(formatRange())} className="px-4 py-1.5 text-sm text-white bg-blue-500 hover:bg-blue-600 rounded-lg transition-colors">Apply</button>
        </div>
      </div>
    </motion.div>
  )
}

// ─── Filter Panel ──────────────────────────────────────────────────────────────

interface FilterState {
  members: string; projects: string; teams: string
  clients: string; todos: string; trackedTime: string
  includeArchived: boolean
}

const TRACKED_TIME_OPTIONS = ["Members with tracked time", "Members without tracked time"]

function FilterDropdown({ label, options }: { label: string; options: string[] }) {
  const [open, setOpen] = useState(false)
  const [value, setValue] = useState(label)
  const [selected, setSelected] = useState<Set<string>>(new Set([options[0]]))
  const [showOnlySelected, setShowOnlySelected] = useState(false)

  return (
    <div>
      <button
        onClick={() => setOpen(v => !v)}
        className={cn(
          "w-full flex items-center justify-between px-4 py-3 bg-white border rounded-xl text-sm text-slate-700 hover:border-blue-400 transition-colors",
          open ? "border-blue-400 ring-1 ring-blue-400" : "border-slate-200"
        )}
      >
        <span className="text-slate-600">{value}</span>
        {open ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.1 }}
            className="mt-1 bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden"
          >
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-50">
              <button className="text-sm text-blue-500 font-medium" onClick={() => setSelected(new Set(options))}>Select all</button>
              <button className="text-sm text-blue-500 font-medium" onClick={() => setSelected(new Set())}>Unselect all</button>
            </div>
            {options.map(opt => (
              <button
                key={opt}
                onClick={() => { const s = new Set(selected); s.has(opt) ? s.delete(opt) : s.add(opt); setSelected(s); setValue(s.size === 1 ? [...s][0] : s.size === 0 ? label : `${s.size} selected`) }}
                className={cn("w-full text-left px-4 py-3 text-sm transition-colors", selected.has(opt) ? "bg-blue-500 text-white font-semibold" : "text-slate-700 hover:bg-slate-50")}
              >
                {opt}
              </button>
            ))}
            <div className="px-4 py-3 border-t border-slate-50">
              <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-2">Show only selected</div>
              <button
                onClick={() => setShowOnlySelected(v => !v)}
                className={cn("relative inline-flex h-5 w-9 rounded-full border-2 border-transparent transition-colors", showOnlySelected ? "bg-blue-500" : "bg-slate-200")}
              >
                <span className={cn("inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform", showOnlySelected ? "translate-x-4" : "translate-x-0")} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function FiltersPanel({ onClose }: { onClose: () => void }) {
  const [includeArchived, setIncludeArchived] = useState(true)

  return (
    <motion.div
      initial={{ x: "100%" }}
      animate={{ x: 0 }}
      exit={{ x: "100%" }}
      transition={{ type: "spring", stiffness: 320, damping: 34 }}
      className="fixed right-0 top-0 h-full w-[420px] bg-white shadow-2xl z-50 flex flex-col border-l border-slate-100"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100">
        <h2 className="text-lg font-bold text-slate-800">Filters</h2>
        <button onClick={onClose} className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors">
          <X className="w-5 h-5 text-slate-400" />
        </button>
      </div>

      {/* Body — scrollable */}
      <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
        {[
          { label: "MEMBERS", options: ["All members", "Sarah Johnson", "Mike Chen", "Emily Davis", "Alex Thompson", "Lisa Wang", "Jordan Lee"] },
          { label: "PROJECTS", options: ["All projects", "Frontend Architecture", "API Development", "UI/UX Design System", "Mobile App", "Backend Services", "Data Pipeline"] },
          { label: "TEAMS", options: ["All teams", "Engineering", "Design", "Backend", "Mobile", "DevOps", "Data"] },
          { label: "CLIENTS", options: ["All clients", "Acme Corporation", "TechStart Inc.", "Global Retail Co."] },
          { label: "TO-DOS", options: ["All to-dos", "Set up component library", "Design token system", "Responsive grid layout", "Auth middleware", "Rate limiting setup"] },
        ].map(({ label, options }) => (
          <div key={label}>
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">{label}</div>
            <FilterDropdown label={options[0]} options={options} />
          </div>
        ))}

        {/* Tracked time */}
        <div>
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">TRACKED TIME</div>
          <FilterDropdown label="Members with tracked time" options={TRACKED_TIME_OPTIONS} />
        </div>

        {/* Custom filters */}
        <div>
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">CUSTOM FILTERS</div>
          <button className="flex items-center gap-1.5 text-sm text-blue-500 hover:text-blue-600 font-medium transition-colors">
            <Plus className="w-4 h-4" />Add custom filter
          </button>
        </div>

        {/* Settings */}
        <div className="pt-2 border-t border-slate-100">
          <h3 className="text-base font-bold text-slate-800 mb-3">Settings</h3>
          <label className="flex items-center gap-3 cursor-pointer">
            <div
              onClick={() => setIncludeArchived(v => !v)}
              className={cn("w-4 h-4 rounded border-2 flex items-center justify-center transition-colors cursor-pointer", includeArchived ? "bg-blue-500 border-blue-500" : "border-slate-300")}
            >
              {includeArchived && <Check className="w-3 h-3 text-white" />}
            </div>
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Include archived projects</span>
          </label>
        </div>
      </div>

      {/* Footer */}
      <div className="px-6 py-4 border-t border-slate-100 space-y-3">
        <button className="w-full py-3 bg-blue-400 text-white rounded-xl text-sm font-semibold hover:bg-blue-500 transition-colors">
          Apply filters
        </button>
        <button onClick={onClose} className="w-full py-2 text-sm text-slate-500 hover:text-slate-700 transition-colors text-center">
          Clear filters
        </button>
      </div>
    </motion.div>
  )
}

// ─── Avatar ────────────────────────────────────────────────────────────────────

function Avatar({ initials }: { initials: string }) {
  return (
    <div className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold text-white shrink-0"
      style={{ backgroundColor: AVATAR_COLORS[initials] ?? "#94a3b8" }}>
      {initials}
    </div>
  )
}

// ─── Tiny reusable select ──────────────────────────────────────────────────────

function SimpleDropdown({ value, onChange, options, width = "w-44" }: {
  value: string; onChange: (v: string) => void
  options: { value: string; label: string }[]; width?: string
}) {
  const [open, setOpen] = useState(false)
  const label = options.find(o => o.value === value)?.label ?? value
  return (
    <div className="relative">
      <button onClick={() => setOpen(v => !v)} className="flex items-center gap-2 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-sm text-slate-700 hover:bg-slate-50 transition-colors">
        <span className="w-0.5 h-5 bg-blue-400 rounded-full" />{label}
        <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
      </button>
      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
            <motion.div initial={{ opacity: 0, scale: 0.95, y: -4 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: -4 }} transition={{ duration: 0.12 }}
              className={cn("absolute left-0 top-9 z-20 bg-white rounded-xl border border-slate-100 shadow-lg py-1", width)}>
              {options.map(opt => (
                <button key={opt.value} onClick={() => { onChange(opt.value); setOpen(false) }} className="w-full flex items-center justify-between px-3 py-2 text-sm text-slate-600 hover:bg-slate-50">
                  {opt.label}
                  {opt.value === value && <Check className="w-3.5 h-3.5 text-blue-500" />}
                </button>
              ))}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}

// ─── Chart ─────────────────────────────────────────────────────────────────────

function ReportChart({ metric, onMetricChange }: { metric: Metric; onMetricChange: (m: Metric) => void }) {
  const [open, setOpen] = useState(true)
  const [hovered, setHovered] = useState<number | null>(null)

  const maxH = 35
  const ySteps = [0, 5, 10, 15, 20, 25, 30, 35]
  const CHART_H = 240

  return (
    <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
      <div className="flex items-center justify-between px-6 py-4 border-b border-slate-50">
        <h3 className="text-base font-semibold text-slate-800">Chart</h3>
        <button onClick={() => setOpen(v => !v)} className="p-1 hover:bg-slate-100 rounded transition-colors">
          {open ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
        </button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="overflow-hidden">
            <div className="px-6 pt-5 pb-2">
              <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-2">Metric</div>
              <SimpleDropdown value={metric} onChange={v => onMetricChange(v as Metric)} options={METRIC_OPTIONS} width="w-40" />
            </div>
            {/* Legend */}
            <div className="flex justify-end gap-4 px-6 pb-2">
              <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-blue-500" /><span className="text-xs text-slate-500">Tracked</span></div>
              <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-blue-200" /><span className="text-xs text-slate-500">Manual</span></div>
            </div>
            {/* Chart body */}
            <div className="px-6 pb-6">
              <div className="flex">
                {/* Y axis */}
                <div className="flex flex-col-reverse justify-between pr-4" style={{ height: CHART_H + 24 }}>
                  {ySteps.map(s => <span key={s} className="text-[11px] text-slate-400 leading-none">{s}:00</span>)}
                </div>
                {/* Bars + grid */}
                <div className="flex-1 relative" style={{ height: CHART_H + 24 }}>
                  {/* Grid lines */}
                  {ySteps.map(s => (
                    <div key={s} className="absolute left-0 right-0 border-t border-slate-100"
                      style={{ bottom: 24 + (s / maxH) * CHART_H }} />
                  ))}
                  {/* Bars */}
                  <div className="absolute left-0 right-0 bottom-6 flex items-end justify-around gap-3 px-2" style={{ height: CHART_H }}>
                    {DAYS.map((d, i) => {
                      const barH = Math.max(4, Math.round((d.trackedHours / maxH) * CHART_H))
                      const isH = hovered === i
                      return (
                        <div key={d.date} className="flex-1 flex flex-col items-center gap-0 cursor-pointer relative"
                          onMouseEnter={() => setHovered(i)} onMouseLeave={() => setHovered(null)}>
                          {isH && (
                            <div className="absolute bottom-full mb-2 bg-slate-800 text-white text-xs rounded-lg px-2.5 py-2 whitespace-nowrap z-10 shadow-lg pointer-events-none">
                              <div className="font-semibold mb-0.5">{d.dateLabel}</div>
                              <div className="text-slate-300">Total: {d.totalHours}</div>
                              <div className="text-slate-300">Activity: {d.activityPct}%</div>
                            </div>
                          )}
                          <motion.div
                            initial={{ height: 0 }}
                            animate={{ height: barH }}
                            transition={{ delay: i * 0.08, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                            className={cn("w-full rounded-t-md transition-colors", isH ? "bg-blue-600" : "bg-blue-500")}
                            style={{ minHeight: 4 }}
                          />
                        </div>
                      )
                    })}
                  </div>
                  {/* X axis labels */}
                  <div className="absolute bottom-0 left-0 right-0 flex justify-around px-2">
                    {DAYS.map(d => (
                      <div key={d.date} className="flex-1 text-center">
                        <span className="text-[11px] text-slate-400">{d.dateLabel.replace(", 2026", "")}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// ─── Column picker ──────────────────────────────────────────────────────────────

const COLUMN_PICKER_SECTIONS = [
  { group: null, items: [{ key: "member", label: "Member" }] },
  { group: "Info", expandable: true, subItems: [
    { sub: "Identity", items: ["Employee ID","Birthday","IP address"] },
    { sub: "Work contact", items: ["Work address","Work email","Work phone"] },
    { sub: "Personal contact", items: ["Personal address","Personal email","Personal phone"] },
  ]},
  { group: "Employment", expandable: true, subItems: [
    { sub: null, items: ["Client","Project","To-do","Team"] },
    { sub: "Job details", items: ["Job title","Job type","Department"] },
    { sub: "Hiring details", items: ["Employment type","In-office/Remote","Employed through","Name of Vendor/EOR/Subsidiary"] },
    { sub: "Accounting", items: ["Tax ID number","Tax type","Account code","Currency"] },
    { sub: "Timeline", items: ["Start date","End date","Termination reason","Employment comment"] },
  ]},
  { group: null, items: [
    { key: "regular_hours", label: "Regular hours" },
    { key: "break_time", label: "Break time" },
    { key: "activity_pct", label: "Activity %" },
    { key: "manual_hours", label: "Manual hours" },
    { key: "total_hours", label: "Total hours" },
    { key: "idle_pct", label: "Idle (%)" },
    { key: "idle_hr", label: "Idle (hr)" },
  ]},
  { group: "Spent", expandable: true, subItems: [
    { sub: null, items: ["Select all"] },
    { sub: "Spent details", items: ["Total spent","Regular spent","Pay rate"] },
    { sub: null, items: ["Billed amount","Billable time","Non-billable time","Notes"] },
  ]},
]

const KEY_MAP: Record<string, string> = {
  "Member": "member", "Client": "client", "Project": "project", "To-do": "todo", "Team": "team",
  "Regular hours": "regular_hours", "Break time": "break_time", "Activity %": "activity_pct",
  "Manual hours": "manual_hours", "Total hours": "total_hours", "Idle (%)": "idle_pct",
  "Idle (hr)": "idle_hr", "Total spent": "total_spent", "Regular spent": "regular_spent",
}

function ColumnPicker({ enabledCols, onToggle }: { enabledCols: Set<string>; onToggle: (k: string) => void }) {
  const [flyout, setFlyout] = useState<string | null>(null)

  function getKey(label: string) { return KEY_MAP[label] ?? label.toLowerCase().replace(/\s+/g, "_") }

  return (
    <motion.div initial={{ opacity: 0, scale: 0.95, y: -4 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: -4 }} transition={{ duration: 0.14 }}
      className="absolute right-0 top-10 z-30 bg-white rounded-xl border border-slate-100 shadow-xl w-60 max-h-[520px] overflow-y-auto py-1">
      {COLUMN_PICKER_SECTIONS.map((section, si) => (
        <div key={si}>
          {section.group && (
            <div className="relative" onMouseEnter={() => section.expandable && setFlyout(section.group!)} onMouseLeave={() => setFlyout(null)}>
              <button className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors">
                <ChevronLeft className="w-3.5 h-3.5 text-slate-400" />{section.group}
              </button>
              <AnimatePresence>
                {flyout === section.group && section.subItems && (
                  <motion.div initial={{ opacity: 0, x: 4 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.1 }}
                    className="absolute right-full top-0 mr-1 z-40 bg-white rounded-xl border border-slate-100 shadow-xl w-64 max-h-80 overflow-y-auto py-1"
                    onMouseEnter={() => setFlyout(section.group!)} onMouseLeave={() => setFlyout(null)}>
                    <div className="flex items-center gap-2 px-4 py-2.5 border-b border-slate-50">
                      <ChevronLeft className="w-4 h-4 text-slate-500" />
                      <span className="text-sm font-semibold text-slate-700">{section.group}</span>
                    </div>
                    {section.subItems.map((sub, subi) => (
                      <div key={subi}>
                        {sub.sub && <div className="px-4 pt-2 pb-1 text-xs text-slate-400 font-semibold uppercase tracking-wider">{sub.sub}</div>}
                        {sub.items.map(item => {
                          const k = getKey(item)
                          return (
                            <button key={item} onClick={() => onToggle(k)}
                              className="w-full flex items-center justify-between px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors">
                              {item}
                              {enabledCols.has(k) && <Check className="w-4 h-4 text-slate-500" />}
                            </button>
                          )
                        })}
                      </div>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
          {!section.group && (section.items as any[]).map((item: any) => {
            const k = item.key ?? getKey(item.label ?? item)
            const lbl = item.label ?? item
            return (
              <button key={k} onClick={() => onToggle(k)} className="w-full flex items-center justify-between px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors">
                {lbl}
                {enabledCols.has(k) && <Check className="w-4 h-4 text-slate-500" />}
              </button>
            )
          })}
        </div>
      ))}
    </motion.div>
  )
}

// ─── Main export ───────────────────────────────────────────────────────────────

export function TimeAndActivityReport() {
  const [metric, setMetric] = useState<Metric>("total_hours")
  const [groupBy, setGroupBy] = useState<GroupBy>("date_per_day")
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set())
  const [showColumnPicker, setShowColumnPicker] = useState(false)
  const [showFilters, setShowFilters] = useState(false)
  const [showDatePicker, setShowDatePicker] = useState(false)
  const [dateLabel, setDateLabel] = useState("Mon, Mar 16, 2026 - Sun, Mar 22, 2026")
  const [enabledCols, setEnabledCols] = useState<Set<string>>(
    new Set(["client","team","todo","activity_pct","idle_pct","idle_hr","total_spent"])
  )

  const totals = useMemo(() => {
    const secs = DAYS.reduce((acc, d) => {
      const [h,m,s] = d.totalHours.split(":").map(Number); return acc + h*3600 + m*60 + s
    }, 0)
    const h = Math.floor(secs/3600), m = Math.floor((secs%3600)/60), s = secs%60
    return {
      time: `${String(h).padStart(2,"0")}:${String(m).padStart(2,"0")}:${String(s).padStart(2,"0")}`,
      activity: Math.round(DAYS.reduce((a,d) => a+d.activityPct,0)/DAYS.length),
      spent: "$0.00",
    }
  }, [])

  function toggleRow(date: string) { setExpandedRows(prev => { const s=new Set(prev); s.has(date)?s.delete(date):s.add(date); return s }) }
  function toggleCol(key: string) { setEnabledCols(prev => { const s=new Set(prev); s.has(key)?s.delete(key):s.add(key); return s }) }

  const STAT_CARDS = [
    { icon: <Clock className="w-5 h-5 text-blue-500" />, label: "Total time", value: totals.time },
    { icon: <TrendingUp className="w-5 h-5 text-blue-500" />, label: "Average activity", value: `${totals.activity}%` },
    { icon: <CreditCard className="w-5 h-5 text-blue-500" />, label: "Total spent", value: totals.spent },
  ]

  return (
    <div className="min-h-screen bg-slate-50/50">
      <div className="max-w-[1400px] mx-auto p-6 space-y-6">

        {/* Back */}
        <div className="flex items-center gap-1.5 text-blue-500 hover:text-blue-600 cursor-pointer w-fit">
          <ChevronLeft className="w-4 h-4" /><span className="text-sm font-medium">Reports</span>
        </div>

        <h1 className="text-3xl font-light text-slate-800">Time and activity report</h1>

        {/* Controls */}
        <div className="flex flex-wrap items-center gap-3">
          <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-700 hover:bg-slate-50 transition-colors">
            All members<ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {/* Date range */}
          <div className="relative">
            <button
              onClick={() => setShowDatePicker(v => !v)}
              className={cn("flex items-center gap-2 px-4 py-2 bg-white border rounded-lg text-sm text-slate-700 hover:bg-slate-50 transition-colors", showDatePicker ? "border-blue-400 ring-1 ring-blue-400" : "border-slate-200")}
            >
              {dateLabel}
              <Calendar className="w-4 h-4 text-blue-500" />
            </button>
            <AnimatePresence>
              {showDatePicker && (
                <>
                  <div className="fixed inset-0 z-20" onClick={() => setShowDatePicker(false)} />
                  <DateRangePicker label={dateLabel} onClose={(lbl) => { setDateLabel(lbl); setShowDatePicker(false) }} />
                </>
              )}
            </AnimatePresence>
          </div>

          <span className="text-sm font-semibold text-slate-700">MDT</span>

          <div className="ml-auto flex items-center gap-2">
            {[
              { icon: <Download className="w-4 h-4" />, title: "Export" },
              { icon: <Play className="w-4 h-4" />, title: "Share" },
              { icon: <Clock className="w-4 h-4" />, title: "Schedule" },
            ].map(btn => (
              <button key={btn.title} title={btn.title} className="w-9 h-9 flex items-center justify-center bg-white border border-slate-200 rounded-lg text-blue-500 hover:bg-blue-50 transition-colors">
                {btn.icon}
              </button>
            ))}
            <button onClick={() => setShowFilters(true)} className="flex items-center gap-1.5 px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-blue-500 hover:bg-blue-50 transition-colors">
              <Filter className="w-3.5 h-3.5" />Filter
            </button>
            <button className="flex items-center gap-1.5 px-4 py-2 bg-blue-500 text-white rounded-lg text-sm font-medium hover:bg-blue-600 transition-colors">
              <Save className="w-3.5 h-3.5" />Save
            </button>
          </div>
        </div>

        {/* Group by */}
        <div>
          <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-2">Data grouped by</div>
          <SimpleDropdown value={groupBy} onChange={v => setGroupBy(v as GroupBy)} options={GROUP_BY_OPTIONS} width="w-44" />
        </div>

        <div className="border-t border-slate-200" />

        {/* Stat cards */}
        <div className="grid grid-cols-3 gap-4">
          {STAT_CARDS.map((card, i) => (
            <motion.div key={card.label} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
              className="bg-white rounded-xl border border-slate-100 shadow-sm px-5 py-4 flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center shrink-0">{card.icon}</div>
              <div>
                <div className="text-sm text-slate-500">{card.label}</div>
                <div className="text-2xl font-bold text-slate-800 mt-0.5">{card.value}</div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Chart */}
        <ReportChart metric={metric} onMetricChange={setMetric} />

        {/* Table */}
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="flex justify-end px-4 pt-3 pb-0 relative">
            <div className="relative">
              <button onClick={() => setShowColumnPicker(v => !v)} className="w-8 h-8 flex items-center justify-center bg-white border border-slate-200 rounded-lg text-slate-500 hover:bg-slate-50 transition-colors" title="Choose columns">
                <Table2 className="w-4 h-4" />
              </button>
              <AnimatePresence>
                {showColumnPicker && (
                  <>
                    <div className="fixed inset-0 z-20" onClick={() => setShowColumnPicker(false)} />
                    <ColumnPicker enabledCols={enabledCols} onToggle={toggleCol} />
                  </>
                )}
              </AnimatePresence>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="text-left px-5 py-3 text-sm font-semibold text-slate-700 whitespace-nowrap">
                    <div className="flex items-center gap-1">Date <ChevronUp className="w-3.5 h-3.5 text-slate-400" /></div>
                  </th>
                  {enabledCols.has("client") && <th className="text-left px-4 py-3 text-sm font-semibold text-slate-700">Client</th>}
                  <th className="text-left px-4 py-3 text-sm font-semibold text-slate-700">Project</th>
                  {enabledCols.has("team") && <th className="text-left px-4 py-3 text-sm font-semibold text-slate-700">Team</th>}
                  {enabledCols.has("todo") && <th className="text-left px-4 py-3 text-sm font-semibold text-slate-700">To-do</th>}
                  {enabledCols.has("regular_hours") && <th className="text-left px-4 py-3 text-sm font-semibold text-slate-700 whitespace-nowrap">Regular hours</th>}
                  <th className="text-left px-4 py-3 text-sm font-semibold text-slate-700 whitespace-nowrap">Total hours</th>
                  {enabledCols.has("activity_pct") && <th className="text-left px-4 py-3 text-sm font-semibold text-slate-700 whitespace-nowrap">Activity %</th>}
                  {enabledCols.has("idle_pct") && <th className="text-left px-4 py-3 text-sm font-semibold text-slate-700 whitespace-nowrap">Idle (%)</th>}
                  {enabledCols.has("idle_hr") && <th className="text-left px-4 py-3 text-sm font-semibold text-slate-700 whitespace-nowrap">Idle (hr)</th>}
                  <th className="text-left px-4 py-3 text-sm font-semibold text-slate-700 whitespace-nowrap">Total spent</th>
                </tr>
              </thead>
              <tbody>
                {DAYS.map((day) => {
                  const isExpanded = expandedRows.has(day.date)
                  const subRows = MEMBER_ROWS[day.date] ?? []
                  return (
                    <>
                      <tr key={day.date} className="border-b border-slate-50 hover:bg-slate-50/60 transition-colors cursor-pointer" onClick={() => toggleRow(day.date)}>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-2">
                            {isExpanded ? <ChevronDown className="w-3.5 h-3.5 text-slate-400" /> : <ChevronRight className="w-3.5 h-3.5 text-slate-400" />}
                            <span className="text-sm text-slate-700 whitespace-nowrap">{day.dateLabel} ({day.memberCount})</span>
                          </div>
                        </td>
                        {enabledCols.has("client") && <td className="px-4 py-3.5 text-sm text-slate-500">{day.client}</td>}
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-1.5">
                            <div className="w-5 h-5 rounded-full bg-blue-100 flex items-center justify-center text-[10px] font-bold text-blue-600">{day.projectCount}</div>
                            <span className="text-sm text-slate-600">Projects</span>
                          </div>
                        </td>
                        {enabledCols.has("team") && <td className="px-4 py-3.5 text-sm text-slate-500">{day.team}</td>}
                        {enabledCols.has("todo") && <td className="px-4 py-3.5 text-sm text-slate-500">{day.todo}</td>}
                        {enabledCols.has("regular_hours") && <td className="px-4 py-3.5 text-sm text-slate-700">{day.regularHours}</td>}
                        <td className="px-4 py-3.5 text-sm font-medium text-slate-700">{day.totalHours}</td>
                        {enabledCols.has("activity_pct") && <td className="px-4 py-3.5 text-sm text-slate-700">{day.activityPct}%</td>}
                        {enabledCols.has("idle_pct") && <td className="px-4 py-3.5 text-sm text-slate-500">{day.idlePct}</td>}
                        {enabledCols.has("idle_hr") && <td className="px-4 py-3.5 text-sm text-slate-700">{day.idleHr}</td>}
                        <td className="px-4 py-3.5 text-sm text-slate-700">{day.totalSpent}</td>
                      </tr>
                      <AnimatePresence>
                        {isExpanded && subRows.map((member, mi) => (
                          <motion.tr key={`${day.date}-${member.name}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ delay: mi * 0.03 }}
                            className="border-b border-slate-50 bg-slate-50/40 hover:bg-slate-100/50 transition-colors">
                            <td className="px-5 py-3">
                              <div className="flex items-center gap-2.5 pl-6">
                                <Avatar initials={member.avatar} />
                                <span className="text-sm text-slate-700">{member.name}</span>
                              </div>
                            </td>
                            {enabledCols.has("client") && <td className="px-4 py-3 text-sm text-slate-400">-</td>}
                            <td className="px-4 py-3 text-sm text-slate-400">-</td>
                            {enabledCols.has("team") && <td className="px-4 py-3 text-sm text-slate-400">-</td>}
                            {enabledCols.has("todo") && <td className="px-4 py-3 text-sm text-slate-400">-</td>}
                            {enabledCols.has("regular_hours") && <td className="px-4 py-3 text-sm text-slate-700">{member.regularHours}</td>}
                            <td className="px-4 py-3 text-sm font-medium text-slate-700">{member.totalHours}</td>
                            {enabledCols.has("activity_pct") && (
                              <td className="px-4 py-3">
                                <div className="flex items-center gap-2">
                                  <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                    <div className="h-full rounded-full" style={{ width: `${member.activityPct}%`, backgroundColor: member.activityPct >= 70 ? "#22c55e" : member.activityPct >= 40 ? "#f59e0b" : "#ef4444" }} />
                                  </div>
                                  <span className="text-sm text-slate-700">{member.activityPct}%</span>
                                </div>
                              </td>
                            )}
                            {enabledCols.has("idle_pct") && <td className="px-4 py-3 text-sm text-slate-400">{member.idlePct}</td>}
                            {enabledCols.has("idle_hr") && <td className="px-4 py-3 text-sm text-slate-700">{member.idleHr}</td>}
                            <td className="px-4 py-3 text-sm text-slate-700">{member.totalSpent}</td>
                          </motion.tr>
                        ))}
                      </AnimatePresence>
                    </>
                  )
                })}
              </tbody>
            </table>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between px-5 py-3 border-t border-slate-50">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              Showing {DAYS.length} rows
              <div className="relative">
                <select className="appearance-none pl-2 pr-6 py-1 border border-slate-200 rounded-lg text-sm text-slate-600 bg-white focus:outline-none">
                  <option>50</option><option>100</option><option>250</option>
                </select>
                <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-400 pointer-events-none" />
              </div>
              per page
            </div>
            <button className="w-7 h-7 flex items-center justify-center rounded text-sm font-medium bg-blue-500 text-white">1</button>
          </div>
        </div>
      </div>

      {/* Filters slide-over */}
      <AnimatePresence>
        {showFilters && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 0.3 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black z-40" onClick={() => setShowFilters(false)} />
            <FiltersPanel onClose={() => setShowFilters(false)} />
          </>
        )}
      </AnimatePresence>
    </div>
  )
}
