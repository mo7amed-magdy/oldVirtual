"use client"

import { useState, useMemo, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  ChevronLeft, ChevronDown, ChevronRight, Calendar,
  Download, Play, Clock, Filter, Save, BarChart2,
  Check, X, TrendingUp, CreditCard, ChevronUp,
  Table2, LayoutGrid, Settings2,
} from "lucide-react"
import { cn } from "@/lib/utils"

// ─── Types ────────────────────────────────────────────────────────────────────

type Metric = "total_hours" | "activity" | "total_spent"
type GroupBy = "date_per_day" | "date_per_week" | "member" | "project" | "client" | "team"

interface DayRow {
  date: string
  dateLabel: string
  memberCount: number
  projectCount: number
  client: string
  team: string
  todo: string
  regularHours: string
  totalHours: string
  activityPct: number
  idlePct: string
  idleHr: string
  totalSpent: string
  trackedHours: number
  manualHours: number
}

interface MemberSubRow {
  name: string
  avatar: string
  regularHours: string
  totalHours: string
  activityPct: number
  idlePct: string
  idleHr: string
  totalSpent: string
  trackedHours: number
}

// ─── Mock data ─────────────────────────────────────────────────────────────────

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

// All columns definition with group structure for the column picker
const COLUMN_GROUPS = [
  { group: null, items: [{ key: "member", label: "Member", enabled: true }] },
  {
    group: "Info", expandable: true,
    items: [
      { group: "Identity", items: [
        { key: "employee_id", label: "Employee ID", enabled: false },
        { key: "birthday", label: "Birthday", enabled: false },
        { key: "ip_address", label: "IP address", enabled: false },
      ]},
      { group: "Work contact", items: [
        { key: "work_address", label: "Work address", enabled: false },
        { key: "work_email", label: "Work email", enabled: false },
        { key: "work_phone", label: "Work phone", enabled: false },
      ]},
      { group: "Personal contact", items: [
        { key: "personal_address", label: "Personal address", enabled: false },
        { key: "personal_email", label: "Personal email", enabled: false },
        { key: "personal_phone", label: "Personal phone", enabled: false },
      ]},
    ],
  },
  {
    group: "Employment", expandable: true,
    items: [
      { key: "client", label: "Client", enabled: true },
      { key: "project", label: "Project", enabled: false },
      { key: "todo", label: "To-do", enabled: true },
      { key: "team", label: "Team", enabled: true },
      { group: "Job details", items: [
        { key: "job_title", label: "Job title", enabled: false },
        { key: "job_type", label: "Job type", enabled: false },
        { key: "department", label: "Department", enabled: false },
      ]},
      { group: "Hiring details", items: [
        { key: "employment_type", label: "Employment type", enabled: false },
        { key: "in_office_remote", label: "In-office/Remote", enabled: false },
        { key: "employed_through", label: "Employed through", enabled: false },
        { key: "vendor_name", label: "Name of Vendor/EOR/Subsidiary", enabled: false },
      ]},
      { group: "Accounting", items: [
        { key: "tax_id", label: "Tax ID number", enabled: false },
        { key: "tax_type", label: "Tax type", enabled: false },
        { key: "account_code", label: "Account code", enabled: false },
        { key: "currency", label: "Currency", enabled: false },
      ]},
      { group: "Timeline", items: [
        { key: "start_date", label: "Start date", enabled: false },
        { key: "end_date", label: "End date", enabled: false },
        { key: "termination_reason", label: "Termination reason", enabled: false },
        { key: "employment_comment", label: "Employment comment", enabled: false },
      ]},
    ],
  },
  { group: null, items: [
    { key: "regular_hours", label: "Regular hours", enabled: false },
    { key: "break_time", label: "Break time", enabled: false },
    { key: "activity_pct", label: "Activity %", enabled: true },
    { key: "manual_hours", label: "Manual hours", enabled: false },
    { key: "total_hours", label: "Total hours", enabled: true },
    { key: "idle_pct", label: "Idle (%)", enabled: true },
    { key: "idle_hr", label: "Idle (hr)", enabled: true },
  ]},
  {
    group: "Spent", expandable: true,
    items: [
      { key: "select_all_spent", label: "Select all", enabled: false, special: "select_all" },
      { group: "Spent details", items: [
        { key: "total_spent", label: "Total spent", enabled: true },
        { key: "regular_spent", label: "Regular spent", enabled: true },
        { key: "pay_rate", label: "Pay rate", enabled: false },
      ]},
      { key: "billed_amount", label: "Billed amount", enabled: false },
      { key: "billable_time", label: "Billable time", enabled: false },
      { key: "non_billable_time", label: "Non-billable time", enabled: false },
      { key: "notes", label: "Notes", enabled: false },
    ],
  },
]

const METRIC_OPTIONS = [
  { value: "total_hours" as Metric, label: "Total hours" },
  { value: "activity" as Metric, label: "Activity %" },
  { value: "total_spent" as Metric, label: "Total spent" },
]

const GROUP_BY_OPTIONS = [
  { value: "date_per_day" as GroupBy, label: "Date per day" },
  { value: "date_per_week" as GroupBy, label: "Date per week" },
  { value: "member" as GroupBy, label: "Member" },
  { value: "project" as GroupBy, label: "Project" },
  { value: "client" as GroupBy, label: "Client" },
  { value: "team" as GroupBy, label: "Team" },
]

// ─── Small reusable components ─────────────────────────────────────────────────

function Avatar({ initials }: { initials: string }) {
  const colors: Record<string, string> = {
    SJ: "#6366f1", MC: "#22c55e", ED: "#f59e0b",
    AT: "#ec4899", LW: "#14b8a6", JL: "#8b5cf6",
  }
  return (
    <div className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold text-white shrink-0" style={{ backgroundColor: colors[initials] ?? "#94a3b8" }}>
      {initials}
    </div>
  )
}

function ActivityBar({ pct }: { pct: number }) {
  const color = pct >= 70 ? "#22c55e" : pct >= 40 ? "#f59e0b" : "#ef4444"
  return (
    <div className="flex items-center gap-2">
      <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden">
        <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: color }} />
      </div>
      <span className="text-sm text-slate-700">{pct}%</span>
    </div>
  )
}

function ProjectBadge({ count }: { count: number }) {
  return (
    <div className="flex items-center gap-1.5">
      <div className="w-5 h-5 rounded-full bg-blue-100 flex items-center justify-center text-[10px] font-bold text-blue-600">{count}</div>
      <span className="text-sm text-slate-600">Projects</span>
    </div>
  )
}

function SimpleDropdown({ value, onChange, options, width = "w-44" }: {
  value: string; onChange: (v: string) => void
  options: { value: string; label: string }[]; width?: string
}) {
  const [open, setOpen] = useState(false)
  const label = options.find(o => o.value === value)?.label ?? value
  return (
    <div className="relative">
      <button
        onClick={() => setOpen(v => !v)}
        className="flex items-center gap-2 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-sm text-slate-700 hover:bg-slate-50 transition-colors"
      >
        <span className="w-0.5 h-5 bg-blue-400 rounded-full mr-1" />
        {label}
        <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
      </button>
      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: -4 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -4 }}
              transition={{ duration: 0.12 }}
              className={cn("absolute left-0 top-9 z-20 bg-white rounded-xl border border-slate-100 shadow-lg py-1", width)}
            >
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

// ─── Column picker panel ───────────────────────────────────────────────────────

function flattenColumns(groups: typeof COLUMN_GROUPS): { key: string; label: string; enabled: boolean }[] {
  const result: { key: string; label: string; enabled: boolean }[] = []
  function walk(items: any[]) {
    for (const item of items) {
      if (item.key && !item.special) result.push({ key: item.key, label: item.label, enabled: item.enabled })
      if (item.items) walk(item.items)
    }
  }
  for (const g of groups) {
    if ((g as any).items) walk((g as any).items)
  }
  return result
}

function ColumnPicker({ enabledCols, onToggle, onClose }: {
  enabledCols: Set<string>
  onToggle: (key: string) => void
  onClose: () => void
}) {
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set())
  const [flyout, setFlyout] = useState<string | null>(null)

  function toggleGroup(g: string) {
    setExpandedGroups(prev => { const s = new Set(prev); s.has(g) ? s.delete(g) : s.add(g); return s })
  }

  // Build flat sub-items for a flyout group
  function getFlyoutItems(groupName: string) {
    const grp = COLUMN_GROUPS.find(g => g.group === groupName) as any
    if (!grp) return []
    return (grp.items ?? []).flatMap((item: any) => item.key ? [item] : (item.items ?? []))
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95, y: -4 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95, y: -4 }}
      transition={{ duration: 0.14 }}
      className="absolute right-0 top-10 z-30 bg-white rounded-xl border border-slate-100 shadow-xl w-64 max-h-[500px] overflow-y-auto"
    >
      {COLUMN_GROUPS.map((grp: any, gi) => {
        const isExpandable = grp.expandable
        const isExpanded = expandedGroups.has(grp.group ?? "")
        const hasFlyout = flyout === grp.group

        if (!grp.group && grp.items) {
          return (
            <div key={gi}>
              {grp.items.map((item: any) => (
                <button
                  key={item.key}
                  onClick={() => onToggle(item.key)}
                  className="w-full flex items-center justify-between px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  {item.label}
                  {enabledCols.has(item.key) && <Check className="w-4 h-4 text-slate-500" />}
                </button>
              ))}
            </div>
          )
        }

        if (isExpandable && grp.group) {
          const flyoutItems = getFlyoutItems(grp.group)
          return (
            <div key={gi} className="relative">
              {grp.group && (
                <div className="px-4 pt-3 pb-1 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  {grp.group}
                </div>
              )}
              <div className="relative">
                <button
                  onMouseEnter={() => setFlyout(grp.group)}
                  onMouseLeave={() => setFlyout(null)}
                  onClick={() => toggleGroup(grp.group)}
                  className="w-full flex items-center justify-between px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <ChevronLeft className="w-4 h-4 text-slate-400" />
                    {grp.group}
                  </div>
                </button>

                <AnimatePresence>
                  {flyout === grp.group && flyoutItems.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, x: 4 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 4 }}
                      onMouseEnter={() => setFlyout(grp.group)}
                      onMouseLeave={() => setFlyout(null)}
                      className="absolute left-full top-0 ml-1 z-40 bg-white rounded-xl border border-slate-100 shadow-xl w-56 max-h-80 overflow-y-auto py-1"
                    >
                      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-slate-50">
                        <ChevronLeft className="w-4 h-4 text-slate-500" />
                        <span className="text-sm font-semibold text-slate-700">{grp.group}</span>
                      </div>
                      {flyoutItems.map((item: any) => (
                        <button
                          key={item.key}
                          onClick={() => onToggle(item.key)}
                          className="w-full flex items-center justify-between px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                        >
                          {item.label}
                          {enabledCols.has(item.key) && <Check className="w-4 h-4 text-slate-500" />}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {isExpanded && grp.items && grp.items.map((item: any, ii: number) => {
                if (item.group) {
                  return (
                    <div key={ii}>
                      <div className="px-4 pt-2 pb-1 text-xs font-semibold text-slate-400 uppercase tracking-wider">{item.group}</div>
                      {item.items?.map((sub: any) => (
                        <button key={sub.key} onClick={() => onToggle(sub.key)} className="w-full flex items-center justify-between px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors">
                          {sub.label}
                          {enabledCols.has(sub.key) && <Check className="w-4 h-4 text-slate-500" />}
                        </button>
                      ))}
                    </div>
                  )
                }
                return (
                  <button key={item.key ?? ii} onClick={() => item.key && onToggle(item.key)} className="w-full flex items-center justify-between px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors">
                    {item.label}
                    {item.key && enabledCols.has(item.key) && <Check className="w-4 h-4 text-slate-500" />}
                  </button>
                )
              })}
            </div>
          )
        }

        // Plain group header + items
        return (
          <div key={gi}>
            {grp.group && (
              <div className="px-4 pt-3 pb-1 text-xs font-semibold text-slate-400 uppercase tracking-wider border-t border-slate-50 mt-1">{grp.group}</div>
            )}
            {(grp.items ?? []).map((item: any) =>
              item.key ? (
                <button key={item.key} onClick={() => onToggle(item.key)} className={cn("w-full flex items-center justify-between px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors", item.special && "bg-slate-50/80")}>
                  {item.label}
                  {enabledCols.has(item.key) && <Check className="w-4 h-4 text-slate-500" />}
                </button>
              ) : item.group ? (
                <div key={item.group}>
                  <div className="px-4 pt-2 pb-1 text-xs text-slate-400">{item.group}</div>
                  {item.items?.map((sub: any) => (
                    <button key={sub.key} onClick={() => onToggle(sub.key)} className="w-full flex items-center justify-between px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors">
                      {sub.label}
                      {enabledCols.has(sub.key) && <Check className="w-4 h-4 text-slate-500" />}
                    </button>
                  ))}
                </div>
              ) : null
            )}
          </div>
        )
      })}
    </motion.div>
  )
}

// ─── Chart ─────────────────────────────────────────────────────────────────────

function ReportChart({ metric, data }: { metric: Metric; data: DayRow[] }) {
  const [open, setOpen] = useState(true)
  const [hovered, setHovered] = useState<number | null>(null)

  const maxVal = Math.max(...data.map(d => d.trackedHours)) * 1.15
  const ySteps = [0, 5, 10, 15, 20, 25, 30, 35].filter(s => s <= Math.ceil(maxVal / 5) * 5)

  function formatYLabel(h: number) { return `${h}:00` }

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
            <div className="px-6 pt-4 pb-2">
              <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-2">Metric</div>
              <SimpleDropdown value={metric} onChange={() => {}} options={METRIC_OPTIONS} width="w-40" />
            </div>

            {/* Legend */}
            <div className="flex justify-end gap-4 px-6 pb-2">
              <div className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                <span className="text-xs text-slate-500">Tracked</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-blue-200" />
                <span className="text-xs text-slate-500">Manual</span>
              </div>
            </div>

            {/* Chart area */}
            <div className="px-6 pb-6">
              <div className="flex">
                {/* Y axis */}
                <div className="flex flex-col-reverse justify-between pr-3 pb-6" style={{ height: 260 }}>
                  {ySteps.map(s => (
                    <span key={s} className="text-[11px] text-slate-400">{formatYLabel(s)}</span>
                  ))}
                </div>

                {/* Bars */}
                <div className="flex-1 relative" style={{ height: 260 }}>
                  {/* Grid lines */}
                  {ySteps.map((s, i) => (
                    <div
                      key={s}
                      className="absolute left-0 right-0 border-t border-slate-100"
                      style={{ bottom: `${(s / (Math.ceil(maxVal / 5) * 5)) * 100}%` }}
                    />
                  ))}

                  {/* Bar columns */}
                  <div className="absolute inset-0 flex items-end justify-around gap-4 px-4 pb-6">
                    {data.map((d, i) => {
                      const pct = (d.trackedHours / (Math.ceil(maxVal / 5) * 5)) * 100
                      const isHovered = hovered === i
                      return (
                        <div
                          key={d.date}
                          className="flex flex-col items-center gap-2 cursor-pointer group relative"
                          style={{ flex: 1 }}
                          onMouseEnter={() => setHovered(i)}
                          onMouseLeave={() => setHovered(null)}
                        >
                          {isHovered && (
                            <div className="absolute bottom-full mb-2 bg-slate-800 text-white text-xs rounded-lg px-2.5 py-1.5 whitespace-nowrap z-10 shadow-lg">
                              <div className="font-semibold">{d.dateLabel}</div>
                              <div className="text-slate-300">Tracked: {d.totalHours}</div>
                            </div>
                          )}
                          <motion.div
                            initial={{ scaleY: 0 }}
                            animate={{ scaleY: 1 }}
                            transition={{ delay: i * 0.08, duration: 0.4, ease: "easeOut" }}
                            style={{ height: `${pct}%`, transformOrigin: "bottom" }}
                            className={cn("w-full rounded-t-md transition-opacity", isHovered ? "bg-blue-600" : "bg-blue-500")}
                          />
                        </div>
                      )
                    })}
                  </div>

                  {/* X axis labels */}
                  <div className="absolute bottom-0 left-0 right-0 flex justify-around px-4">
                    {data.map((d, i) => (
                      <div key={d.date} className="flex-1 text-center">
                        <span className="text-[11px] text-slate-400">{d.dateLabel.split(",")[0] + ", " + d.dateLabel.split(", ")[1]}</span>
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

// ─── Main page ─────────────────────────────────────────────────────────────────

export function TimeAndActivityReport() {
  const [metric, setMetric] = useState<Metric>("total_hours")
  const [groupBy, setGroupBy] = useState<GroupBy>("date_per_day")
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set())
  const [showColumnPicker, setShowColumnPicker] = useState(false)
  const [enabledCols, setEnabledCols] = useState<Set<string>>(
    new Set(flattenColumns(COLUMN_GROUPS).filter(c => c.enabled).map(c => c.key))
  )

  const totals = useMemo(() => {
    const totalSecs = DAYS.reduce((acc, d) => {
      const [h, m, s] = d.totalHours.split(":").map(Number)
      return acc + h * 3600 + m * 60 + s
    }, 0)
    const h = Math.floor(totalSecs / 3600)
    const m = Math.floor((totalSecs % 3600) / 60)
    const s = totalSecs % 60
    const avgActivity = Math.round(DAYS.reduce((acc, d) => acc + d.activityPct, 0) / DAYS.length)
    return {
      time: `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`,
      activity: avgActivity,
      spent: "$0.00",
    }
  }, [])

  function toggleRow(date: string) {
    setExpandedRows(prev => { const s = new Set(prev); s.has(date) ? s.delete(date) : s.add(date); return s })
  }

  function toggleCol(key: string) {
    setEnabledCols(prev => { const s = new Set(prev); s.has(key) ? s.delete(key) : s.add(key); return s })
  }

  // Build visible columns for table header/cells
  const visibleTableCols = useMemo(() => {
    const all = [
      { key: "client", label: "Client" },
      { key: "project", label: "Project" },
      { key: "team", label: "Team" },
      { key: "todo", label: "To-do" },
      { key: "regular_hours", label: "Regular hours" },
      { key: "total_hours", label: "Total hours" },
      { key: "activity_pct", label: "Activity %" },
      { key: "idle_pct", label: "Idle (%)" },
      { key: "idle_hr", label: "Idle (hr)" },
      { key: "total_spent", label: "Total spent" },
    ]
    return all.filter(c => enabledCols.has(c.key))
  }, [enabledCols])

  const STAT_CARDS = [
    { icon: <Clock className="w-5 h-5 text-blue-500" />, label: "Total time", value: totals.time },
    { icon: <TrendingUp className="w-5 h-5 text-blue-500" />, label: "Average activity", value: `${totals.activity}%` },
    { icon: <CreditCard className="w-5 h-5 text-blue-500" />, label: "Total spent", value: totals.spent },
  ]

  return (
    <div className="min-h-screen bg-slate-50/50">
      <div className="max-w-[1400px] mx-auto p-6 space-y-6">

        {/* Back nav */}
        <div className="flex items-center gap-1.5 text-blue-500 hover:text-blue-600 cursor-pointer w-fit">
          <ChevronLeft className="w-4 h-4" />
          <span className="text-sm font-medium">Reports</span>
        </div>

        {/* Page title */}
        <h1 className="text-3xl font-light text-slate-800">Time and activity report</h1>

        {/* Controls row */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Members dropdown */}
          <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-700 hover:bg-slate-50 transition-colors">
            All members
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {/* Date range */}
          <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-700 hover:bg-slate-50 transition-colors">
            Mon, Mar 16, 2026 – Sun, Mar 22, 2026
            <Calendar className="w-4 h-4 text-blue-500 ml-1" />
          </button>

          {/* Timezone */}
          <span className="text-sm font-semibold text-slate-700">MDT</span>

          <div className="ml-auto flex items-center gap-2">
            {/* Icon buttons */}
            {[
              { icon: <Download className="w-4 h-4" />, title: "Export" },
              { icon: <Play className="w-4 h-4" />, title: "Share" },
              { icon: <Clock className="w-4 h-4" />, title: "Schedule" },
            ].map((btn) => (
              <button key={btn.title} title={btn.title} className="w-9 h-9 flex items-center justify-center bg-white border border-slate-200 rounded-lg text-blue-500 hover:bg-blue-50 transition-colors">
                {btn.icon}
              </button>
            ))}
            <button className="flex items-center gap-1.5 px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-blue-500 hover:bg-blue-50 transition-colors">
              <Filter className="w-3.5 h-3.5" />Filter
            </button>
            <button className="flex items-center gap-1.5 px-4 py-2 bg-blue-500 text-white rounded-lg text-sm font-medium hover:bg-blue-600 transition-colors">
              <Save className="w-3.5 h-3.5" />Save
            </button>
          </div>
        </div>

        {/* Data grouped by */}
        <div>
          <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-2">Data grouped by</div>
          <SimpleDropdown value={groupBy} onChange={(v) => setGroupBy(v as GroupBy)} options={GROUP_BY_OPTIONS} width="w-44" />
        </div>

        <div className="border-t border-slate-200" />

        {/* Stat cards */}
        <div className="grid grid-cols-3 gap-4">
          {STAT_CARDS.map((card) => (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-xl border border-slate-100 shadow-sm px-5 py-4 flex items-center gap-4"
            >
              <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center shrink-0">
                {card.icon}
              </div>
              <div>
                <div className="text-sm text-slate-500">{card.label}</div>
                <div className="text-2xl font-bold text-slate-800 mt-0.5">{card.value}</div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Chart */}
        <ReportChart metric={metric} data={DAYS} />

        {/* Data table */}
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
          {/* Column picker trigger */}
          <div className="flex justify-end px-4 pt-3 pb-0 relative">
            <div className="relative">
              <button
                onClick={() => setShowColumnPicker(v => !v)}
                className="w-8 h-8 flex items-center justify-center bg-white border border-slate-200 rounded-lg text-slate-500 hover:bg-slate-50 transition-colors"
                title="Choose columns"
              >
                <Table2 className="w-4 h-4" />
              </button>
              <AnimatePresence>
                {showColumnPicker && (
                  <>
                    <div className="fixed inset-0 z-20" onClick={() => setShowColumnPicker(false)} />
                    <ColumnPicker enabledCols={enabledCols} onToggle={toggleCol} onClose={() => setShowColumnPicker(false)} />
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
                {DAYS.map((day, di) => {
                  const isExpanded = expandedRows.has(day.date)
                  const subRows = MEMBER_ROWS[day.date] ?? []
                  return (
                    <>
                      <tr
                        key={day.date}
                        className="border-b border-slate-50 hover:bg-slate-50/60 transition-colors cursor-pointer"
                        onClick={() => toggleRow(day.date)}
                      >
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-2">
                            <button className="w-4 h-4 flex items-center justify-center text-slate-400">
                              {isExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                            </button>
                            <span className="text-sm text-slate-700 whitespace-nowrap">{day.dateLabel} ({day.memberCount})</span>
                          </div>
                        </td>
                        {enabledCols.has("client") && <td className="px-4 py-3.5 text-sm text-slate-500">{day.client}</td>}
                        <td className="px-4 py-3.5"><ProjectBadge count={day.projectCount} /></td>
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
                          <motion.tr
                            key={`${day.date}-${member.name}`}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ delay: mi * 0.03 }}
                            className="border-b border-slate-50 bg-slate-50/40 hover:bg-slate-50 transition-colors"
                          >
                            <td className="px-5 py-3">
                              <div className="flex items-center gap-2.5 pl-6">
                                <Avatar initials={member.avatar} />
                                <span className="text-sm text-slate-700">{member.name}</span>
                              </div>
                            </td>
                            {enabledCols.has("client") && <td className="px-4 py-3 text-sm text-slate-500">-</td>}
                            <td className="px-4 py-3 text-sm text-slate-500">-</td>
                            {enabledCols.has("team") && <td className="px-4 py-3 text-sm text-slate-500">-</td>}
                            {enabledCols.has("todo") && <td className="px-4 py-3 text-sm text-slate-500">-</td>}
                            {enabledCols.has("regular_hours") && <td className="px-4 py-3 text-sm text-slate-700">{member.regularHours}</td>}
                            <td className="px-4 py-3 text-sm font-medium text-slate-700">{member.totalHours}</td>
                            {enabledCols.has("activity_pct") && (
                              <td className="px-4 py-3">
                                <ActivityBar pct={member.activityPct} />
                              </td>
                            )}
                            {enabledCols.has("idle_pct") && <td className="px-4 py-3 text-sm text-slate-500">{member.idlePct}</td>}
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

          {/* Table footer */}
          <div className="flex items-center justify-between px-5 py-3 border-t border-slate-50">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              Showing {DAYS.length} rows
              <div className="relative">
                <select className="appearance-none pl-2 pr-6 py-1 border border-slate-200 rounded-lg text-sm text-slate-600 bg-white focus:outline-none">
                  <option>50</option>
                  <option>100</option>
                  <option>250</option>
                </select>
                <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-400 pointer-events-none" />
              </div>
              per page
            </div>
            <div className="flex items-center gap-1">
              <button className="w-7 h-7 flex items-center justify-center rounded text-sm font-medium bg-blue-500 text-white">1</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
