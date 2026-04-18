"use client"

import { useState, useMemo, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  Calendar, ChevronLeft, ChevronRight, Settings, Check,
  X, ChevronDown, Upload, FileText, Users,
} from "lucide-react"
import { cn } from "@/lib/utils"

// ─── Types ──────────────────────────────────────────────────────────────────

type PayTab = "pay_hours" | "approved" | "one_time"
type OneTimeMode = "manual" | "csv"

interface PaymentRow {
  id: string
  name: string
  avatar: string
  color: string
  rate: string
  unpaidHours: string
  unpaidTotal: string
}

interface ApprovedRow {
  id: string
  name: string
  avatar: string
  color: string
  payPeriod: string
  currentRate: string
  unpaidHours: string
  unpaidTotal: string
}

// ─── Mock data ────────────────────────────────────────────────────────────────

const MEMBERS_LIST = [
  { id: "m1", name: "Sarah Johnson", avatar: "SJ", color: "#6366f1" },
  { id: "m2", name: "Mike Chen",     avatar: "MC", color: "#22c55e" },
  { id: "m3", name: "Emily Davis",   avatar: "ED", color: "#f59e0b" },
  { id: "m4", name: "Alex Thompson", avatar: "AT", color: "#ec4899" },
  { id: "m5", name: "Lisa Wang",     avatar: "LW", color: "#14b8a6" },
  { id: "m6", name: "Jordan Lee",    avatar: "JL", color: "#8b5cf6" },
]

const PROJECTS_LIST = [
  "Frontend Architecture", "API Development", "UI/UX Design System",
  "Mobile App", "Backend Services", "Data Pipeline",
]

const PAY_ROWS: PaymentRow[] = [
  { id: "p1", name: "Sarah Johnson", avatar: "SJ", color: "#6366f1", rate: "$85/hr", unpaidHours: "23:12:00", unpaidTotal: "$1,972.00" },
  { id: "p2", name: "Mike Chen",     avatar: "MC", color: "#22c55e", rate: "$70/hr", unpaidHours: "18:45:00", unpaidTotal: "$1,312.50" },
  { id: "p3", name: "Emily Davis",   avatar: "ED", color: "#f59e0b", rate: "$60/hr", unpaidHours: "21:30:00", unpaidTotal: "$1,290.00" },
  { id: "p4", name: "Alex Thompson", avatar: "AT", color: "#ec4899", rate: "$55/hr", unpaidHours: "16:00:00", unpaidTotal: "$880.00"   },
  { id: "p5", name: "Lisa Wang",     avatar: "LW", color: "#14b8a6", rate: "$65/hr", unpaidHours: "19:15:00", unpaidTotal: "$1,251.25" },
]

const APPROVED_ROWS: ApprovedRow[] = [
  { id: "a1", name: "Sarah Johnson", avatar: "SJ", color: "#6366f1", payPeriod: "Mar 1 – Mar 15, 2026", currentRate: "$85/hr", unpaidHours: "80:00:00", unpaidTotal: "$6,800.00" },
  { id: "a2", name: "Mike Chen",     avatar: "MC", color: "#22c55e", payPeriod: "Mar 1 – Mar 15, 2026", currentRate: "$70/hr", unpaidHours: "76:30:00", unpaidTotal: "$5,355.00" },
  { id: "a3", name: "Emily Davis",   avatar: "ED", color: "#f59e0b", payPeriod: "Mar 1 – Mar 15, 2026", currentRate: "$60/hr", unpaidHours: "72:00:00", unpaidTotal: "$4,320.00" },
]

// ─── Date picker ──────────────────────────────────────────────────────────────

const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"]
const DAY_NAMES = ["Mo","Tu","We","Th","Fr","Sa","Su"]

function getDIM(y: number, m: number) { return new Date(y, m + 1, 0).getDate() }
function getFDOW(y: number, m: number) { const d = new Date(y, m, 1).getDay(); return d === 0 ? 6 : d - 1 }
function sameDay(a: Date | null, b: Date | null) {
  return !!a && !!b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
}
function isBetween(d: Date, s: Date | null, e: Date | null) {
  if (!s || !e) return false
  const t = d.getTime(), mn = Math.min(s.getTime(), e.getTime()), mx = Math.max(s.getTime(), e.getTime())
  return t > mn && t < mx
}
function fmtDate(d: Date) { return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" }) }

function CalGrid({ year, month, onNav, start, end, hover, onSelect, onHover, accentColor = "#1da1f2" }: {
  year: number; month: number; onNav: (y: number, m: number) => void
  start: Date | null; end: Date | null; hover: Date | null
  onSelect: (d: Date) => void; onHover: (d: Date | null) => void
  accentColor?: string
}) {
  const dim = getDIM(year, month)
  const fdow = getFDOW(year, month)
  const prevDim = getDIM(year, month - 1 < 0 ? 11 : month - 1)
  const effEnd = end ?? hover

  const cells: { date: Date; in: boolean }[] = []
  for (let i = 0; i < fdow; i++) {
    const d = month === 0 ? new Date(year - 1, 11, prevDim - fdow + 1 + i) : new Date(year, month - 1, prevDim - fdow + 1 + i)
    cells.push({ date: d, in: false })
  }
  for (let i = 1; i <= dim; i++) cells.push({ date: new Date(year, month, i), in: true })
  const rem = 42 - cells.length
  for (let i = 1; i <= rem; i++) {
    const d = month === 11 ? new Date(year + 1, 0, i) : new Date(year, month + 1, i)
    cells.push({ date: d, in: false })
  }

  const prevY = month === 0 ? year - 1 : year
  const prevM = month === 0 ? 11 : month - 1
  const nextY = month === 11 ? year + 1 : year
  const nextM = month === 11 ? 0 : month + 1

  return (
    <div className="min-w-[240px]">
      <div className="flex items-center justify-between mb-2 px-1">
        <button onClick={() => onNav(prevY, prevM)} className="p-1 hover:bg-white/20 rounded transition-colors">
          <ChevronLeft className="w-4 h-4 text-white" />
        </button>
        <span className="text-sm font-bold text-white">{MONTHS[month].slice(0,3)} {year}</span>
        <button onClick={() => onNav(nextY, nextM)} className="p-1 hover:bg-white/20 rounded transition-colors">
          <ChevronRight className="w-4 h-4 text-white" />
        </button>
      </div>
      <div className="grid grid-cols-7 mb-1">
        {DAY_NAMES.map(n => (
          <div key={n} className={cn("text-center text-xs font-semibold py-1", n === "Su" ? "text-blue-200" : "text-blue-100")}>{n}</div>
        ))}
      </div>
      <div className="grid grid-cols-7">
        {cells.map((cell, i) => {
          const isS = sameDay(cell.date, start)
          const isE = sameDay(cell.date, effEnd)
          const inR = isBetween(cell.date, start, effEnd)
          const isSu = cell.date.getDay() === 0
          return (
            <div key={i}
              className={cn("relative h-9 flex items-center justify-center cursor-pointer text-sm", inR && "bg-blue-100/30")}
              onClick={() => cell.in && onSelect(cell.date)}
              onMouseEnter={() => onHover(cell.date)}
              onMouseLeave={() => onHover(null)}
            >
              <span className={cn(
                "w-8 h-8 flex items-center justify-center rounded-full text-sm transition-colors",
                isS || isE ? "text-white font-bold" : cell.in ? (isSu ? "text-blue-200 hover:bg-white/20" : "text-white hover:bg-white/20") : "text-blue-300/50"
              )}
                style={(isS || isE) ? { backgroundColor: accentColor } : undefined}>
                {cell.date.getDate()}
              </span>
            </div>
          )
        })}
      </div>
      <div className="text-center text-xs text-blue-100 pt-2 border-t border-white/10 mt-1">
        {(isS => isS ? fmtDate(isS) : "—")(start)}
      </div>
    </div>
  )
}

function DateRangePicker({ label, onApply, onCancel, accentColor = "#1da1f2" }: {
  label: string; onApply: (l: string) => void; onCancel: () => void; accentColor?: string
}) {
  const [lY, setLY] = useState(2026)
  const [lM, setLM] = useState(1) // Feb
  const [start, setStart] = useState<Date | null>(new Date(2026, 1, 19))
  const [end, setEnd] = useState<Date | null>(new Date(2026, 2, 21))
  const [hover, setHover] = useState<Date | null>(null)

  const rY = lM === 11 ? lY + 1 : lY
  const rM = lM === 11 ? 0 : lM + 1

  function select(d: Date) {
    if (!start || (start && end)) { setStart(d); setEnd(null) }
    else { if (d < start) { setEnd(start); setStart(d) } else setEnd(d) }
  }

  const PRESETS = [
    { label: "Today", action: () => { const t = new Date(); setStart(t); setEnd(t) } },
    { label: "Yesterday", action: () => { const t = new Date(); t.setDate(t.getDate()-1); setStart(t); setEnd(t) } },
    { label: "Last 7 days", action: () => { const e = new Date(); const s = new Date(); s.setDate(s.getDate()-6); setStart(s); setEnd(e) } },
    { label: "Last week", action: () => {
      const n = new Date(); const dow = n.getDay() || 7
      const s = new Date(n); s.setDate(n.getDate() - dow - 6)
      const e = new Date(n); e.setDate(n.getDate() - dow)
      setStart(s); setEnd(e)
    }},
    { label: "Last 2 weeks", action: () => { const e = new Date(); const s = new Date(); s.setDate(s.getDate()-13); setStart(s); setEnd(e) } },
    { label: "This month", action: () => { const n = new Date(); setStart(new Date(n.getFullYear(),n.getMonth(),1)); setEnd(new Date(n.getFullYear(),n.getMonth()+1,0)) } },
    { label: "Last month", action: () => { const n = new Date(); setStart(new Date(n.getFullYear(),n.getMonth()-1,1)); setEnd(new Date(n.getFullYear(),n.getMonth(),0)) } },
  ]

  function apply() {
    if (!start) return
    const s = fmtDate(start)
    const e = end ? fmtDate(end) : s
    onApply(`${s} - ${e}`)
  }

  const [activePreset, setActivePreset] = useState("Last week")

  return (
    <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.15 }}
      className="absolute left-0 top-12 z-30 rounded-2xl shadow-2xl flex overflow-hidden border border-white/10"
      style={{ background: "linear-gradient(135deg, #1e88e5 0%, #26a69a 100%)" }}>
      {/* Presets */}
      <div className="flex flex-col gap-1 p-4 border-r border-white/10 min-w-[140px]">
        {PRESETS.map(p => (
          <button key={p.label} onClick={() => { p.action(); setActivePreset(p.label) }}
            className={cn("px-3 py-2 text-sm rounded-lg text-left transition-colors font-medium",
              activePreset === p.label ? "bg-white text-blue-600" : "text-white hover:bg-white/20")}>
            {p.label}
          </button>
        ))}
        <div className="mt-auto pt-3 flex gap-2">
          <button onClick={apply} className="flex-1 py-2 rounded-xl text-sm font-bold text-white" style={{ backgroundColor: "#22b573" }}>Apply</button>
          <button onClick={onCancel} className="flex-1 py-2 rounded-xl text-sm font-medium text-white hover:bg-white/20 transition-colors">Cancel</button>
        </div>
      </div>
      {/* Dual calendars */}
      <div className="flex gap-0 p-4">
        <CalGrid year={lY} month={lM} onNav={(y,m) => { setLY(y); setLM(m) }}
          start={start} end={end} hover={hover} onSelect={select} onHover={setHover} accentColor={accentColor} />
        <div className="w-px bg-white/10 mx-3" />
        <CalGrid year={rY} month={rM} onNav={(y,m) => { setLY(m===0?y-1:y); setLM(m===0?11:m-1) }}
          start={start} end={end} hover={hover} onSelect={select} onHover={setHover} accentColor={accentColor} />
      </div>
    </motion.div>
  )
}

// ─── Shared UI ────────────────────────────────────────────────────────────────

function Avatar({ av, color, size = "sm" }: { av: string; color: string; size?: "sm" | "md" }) {
  return (
    <div className={cn("rounded-full flex items-center justify-center font-bold text-white shrink-0", size === "sm" ? "w-7 h-7 text-[10px]" : "w-8 h-8 text-xs")}
      style={{ backgroundColor: color }}>{av}</div>
  )
}

function MemberDropdown({ label, members, selected, onSelect }: {
  label: string
  members: { id: string; name: string }[]
  selected: string | null
  onSelect: (id: string | null) => void
}) {
  const [open, setOpen] = useState(false)
  const sel = members.find(m => m.id === selected)
  return (
    <div className="relative">
      <div onClick={() => setOpen(v => !v)}
        className={cn("w-full flex items-center justify-between px-3 py-2.5 border rounded-lg cursor-pointer hover:border-blue-400 transition-colors bg-white text-sm",
          open ? "border-blue-400 ring-1 ring-blue-400" : "border-slate-200")}>
        <span className={sel ? "text-slate-700" : "text-slate-400"}>{sel?.name ?? label}</span>
        <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
      </div>
      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
            <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.1 }}
              className="absolute left-0 top-full mt-1 z-20 w-full bg-white rounded-xl border border-slate-100 shadow-lg overflow-hidden max-h-56 overflow-y-auto">
              <div className="px-3 py-2 text-xs font-semibold text-slate-400 uppercase tracking-wider border-b border-slate-50">Members</div>
              {selected && (
                <button onClick={() => { onSelect(null); setOpen(false) }}
                  className="w-full text-left px-3 py-2.5 text-sm text-slate-400 hover:bg-slate-50 transition-colors italic">All members</button>
              )}
              {members.map(m => (
                <button key={m.id} onClick={() => { onSelect(m.id); setOpen(false) }}
                  className={cn("w-full flex items-center justify-between px-3 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors", selected === m.id && "bg-slate-50 font-medium")}>
                  {m.name}
                  {selected === m.id && <Check className="w-3.5 h-3.5 text-blue-500" />}
                </button>
              ))}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}

function ProjectDropdown({ selected, onSelect }: { selected: string | null; onSelect: (v: string | null) => void }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="relative">
      <div onClick={() => setOpen(v => !v)}
        className={cn("w-full flex items-center justify-between px-3 py-2.5 border rounded-lg cursor-pointer hover:border-blue-400 transition-colors bg-white text-sm",
          open ? "border-blue-400 ring-1 ring-blue-400" : "border-slate-200")}>
        <span className={selected ? "text-slate-700" : "text-slate-400"}>{selected ?? "All projects"}</span>
        <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
      </div>
      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
            <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.1 }}
              className="absolute left-0 top-full mt-1 z-20 w-full bg-white rounded-xl border border-slate-100 shadow-lg py-1 max-h-56 overflow-y-auto">
              {selected && (
                <button onClick={() => { onSelect(null); setOpen(false) }}
                  className="w-full text-left px-3 py-2.5 text-sm text-slate-400 hover:bg-slate-50 italic">All projects</button>
              )}
              {PROJECTS_LIST.map(p => (
                <button key={p} onClick={() => { onSelect(p); setOpen(false) }}
                  className={cn("w-full flex items-center justify-between px-3 py-2.5 text-sm text-slate-700 hover:bg-slate-50", selected === p && "font-medium bg-slate-50")}>
                  {p}
                  {selected === p && <Check className="w-3.5 h-3.5 text-blue-500" />}
                </button>
              ))}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}

function SmallToggle({ checked, onChange }: { checked: boolean; onChange: () => void }) {
  return (
    <button type="button" role="switch" aria-checked={checked} onClick={onChange}
      className={cn("relative inline-flex h-5 w-9 shrink-0 rounded-full border-2 border-transparent transition-colors duration-200", checked ? "bg-emerald-400" : "bg-slate-200")}>
      <span className={cn("inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform", checked ? "translate-x-4" : "translate-x-0")} />
    </button>
  )
}

// ─── Tab: Pay for Hours ───────────────────────────────────────────────────────

function PayForHours() {
  const [dateLabel, setDateLabel] = useState("Mon, Mar 9, 2026 - Sun, Mar 15, 2026")
  const [showDate, setShowDate] = useState(false)
  const [selectedProject, setSelectedProject] = useState<string | null>(null)
  const [selectedMember, setSelectedMember] = useState<string | null>(null)
  const [includeArchived, setIncludeArchived] = useState(false)
  const [includeNoRate, setIncludeNoRate] = useState(false)
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [applied, setApplied] = useState(false)

  const rows = applied
    ? PAY_ROWS.filter(r => !selectedMember || MEMBERS_LIST.find(m => m.id === selectedMember)?.name === r.name)
    : []
  const allSel = rows.length > 0 && rows.every(r => selected.has(r.id))

  return (
    <div className="space-y-5">
      {/* Filter row — 3 equal columns */}
      <div className="grid grid-cols-3 gap-6 items-start">
        {/* Date */}
        <div>
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">DATE RANGE</div>
          <div className="relative">
            <div
              onClick={() => setShowDate(v => !v)}
              className={cn(
                "flex items-center justify-between px-3 py-2.5 border rounded-lg cursor-pointer hover:border-blue-400 transition-colors bg-white",
                showDate ? "border-blue-400 ring-1 ring-blue-400" : "border-slate-200"
              )}
            >
              <span className="text-sm text-slate-700 truncate pr-2">{dateLabel}</span>
              <Calendar className="w-5 h-5 text-blue-500 shrink-0" />
            </div>
            <p className="text-xs text-slate-400 mt-1.5">(GMT-07:00) America/Denver</p>
            <AnimatePresence>
              {showDate && (
                <>
                  <div className="fixed inset-0 z-20" onClick={() => setShowDate(false)} />
                  <DateRangePicker
                    label={dateLabel}
                    onApply={l => { setDateLabel(l); setShowDate(false) }}
                    onCancel={() => setShowDate(false)}
                    accentColor="#1da1f2"
                  />
                </>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Projects */}
        <div>
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">PROJECTS</div>
          <ProjectDropdown selected={selectedProject} onSelect={setSelectedProject} />
          <div className="flex items-center gap-2 mt-2.5">
            <SmallToggle checked={includeArchived} onChange={() => setIncludeArchived(v => !v)} />
            <span className="text-xs text-slate-500">Include archived projects</span>
          </div>
        </div>

        {/* Members */}
        <div>
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">MEMBERS</div>
          <MemberDropdown label="All members" members={MEMBERS_LIST} selected={selectedMember} onSelect={setSelectedMember} />
          <div className="flex items-center gap-2 mt-2.5">
            <SmallToggle checked={includeNoRate} onChange={() => setIncludeNoRate(v => !v)} />
            <span className="text-xs text-slate-500">Including members with no pay rate</span>
          </div>
        </div>
      </div>

      {/* Action buttons — right-aligned, full width row */}
      <div className="flex justify-end gap-3 pt-1">
        <button
          onClick={() => setApplied(true)}
          className="px-7 py-2.5 text-sm font-semibold text-white rounded-lg transition-colors"
          style={{ background: "linear-gradient(90deg, #22b573 0%, #26a69a 100%)" }}
        >
          Apply filters
        </button>
        <button
          onClick={() => setApplied(true)}
          className="px-7 py-2.5 text-sm font-semibold text-white rounded-lg transition-colors"
          style={{ background: "linear-gradient(90deg, #29b6f6 0%, #1e88e5 100%)" }}
        >
          Create payment
        </button>
      </div>

      {/* Overview row */}
      <div className="flex items-center gap-4 pt-1">
        <button className="flex items-center gap-2 text-sm font-semibold text-blue-500 hover:text-blue-600 transition-colors">
          <div className="flex flex-col gap-0.5">
            <div className="w-4 h-0.5 bg-blue-500 rounded-full" />
            <div className="w-4 h-0.5 bg-blue-500 rounded-full" />
            <div className="w-3 h-0.5 bg-blue-500 rounded-full" />
          </div>
          Overview <ChevronDown className="w-4 h-4" />
        </button>
        <span className="text-sm text-slate-500">{selected.size}/{rows.length} selected</span>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
        <table className="w-full table-fixed">
          <colgroup>
            <col className="w-12" />
            <col className="w-[38%]" />
            <col className="w-[16%]" />
            <col className="w-[20%]" />
            <col className="w-[20%]" />
          </colgroup>
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/50">
              <th className="px-5 py-3">
                <input
                  type="checkbox"
                  checked={allSel}
                  onChange={() => allSel ? setSelected(new Set()) : setSelected(new Set(rows.map(r => r.id)))}
                  className="w-4 h-4 rounded border-slate-300 accent-blue-500 cursor-pointer"
                />
              </th>
              {["Team member", "Rate", "Unpaid hours", "Unpaid total"].map(h => (
                <th key={h} className="text-left px-4 py-3 text-sm font-semibold text-slate-700">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {rows.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-5 py-14 text-center text-sm text-slate-400 font-medium">
                  No paid or unpaid time
                </td>
              </tr>
            ) : rows.map((row, i) => (
              <motion.tr
                key={row.id}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                className={cn("hover:bg-slate-50/60 transition-colors", selected.has(row.id) && "bg-blue-50/40")}
              >
                <td className="px-5 py-3.5">
                  <input
                    type="checkbox"
                    checked={selected.has(row.id)}
                    onChange={() => setSelected(prev => { const s = new Set(prev); s.has(row.id) ? s.delete(row.id) : s.add(row.id); return s })}
                    className="w-4 h-4 rounded border-slate-300 accent-blue-500 cursor-pointer"
                  />
                </td>
                <td className="px-4 py-3.5">
                  <div className="flex items-center gap-2.5">
                    <Avatar av={row.avatar} color={row.color} />
                    <span className="text-sm font-medium text-slate-700 truncate">{row.name}</span>
                  </div>
                </td>
                <td className="px-4 py-3.5 text-sm text-slate-600">{row.rate}</td>
                <td className="px-4 py-3.5 text-sm text-slate-600">{row.unpaidHours}</td>
                <td className="px-4 py-3.5 text-sm font-semibold text-slate-700">{row.unpaidTotal}</td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

// ─── Tab: Approved Timesheets ─────────────────────────────────────────────────

function ApprovedTimesheets() {
  const [dateLabel, setDateLabel] = useState("Thu, Feb 19, 2026 - Sat, Mar 21, 2026")
  const [showDate, setShowDate] = useState(false)
  const [selectedMember, setSelectedMember] = useState<string | null>(null)
  const [applied, setApplied] = useState(false)

  const rows = applied
    ? APPROVED_ROWS.filter(r => !selectedMember || MEMBERS_LIST.find(m => m.id === selectedMember)?.name === r.name)
    : []

  return (
    <div className="space-y-6">
      {/* Filter row */}
      <div className="flex items-end gap-4">
        {/* Date — fixed wide enough for full date string */}
        <div className="shrink-0" style={{ width: 320 }}>
          <div className="relative">
            <div
              onClick={() => setShowDate(v => !v)}
              className={cn(
                "flex items-center justify-between px-3 py-2.5 border rounded-lg cursor-pointer hover:border-blue-400 transition-colors bg-white",
                showDate ? "border-blue-400 ring-1 ring-blue-400" : "border-slate-200"
              )}
            >
              <span className="text-sm text-slate-700 whitespace-nowrap">{dateLabel}</span>
              <Calendar className="w-5 h-5 text-blue-500 shrink-0 ml-3" />
            </div>
            <AnimatePresence>
              {showDate && (
                <>
                  <div className="fixed inset-0 z-20" onClick={() => setShowDate(false)} />
                  <DateRangePicker
                    label={dateLabel}
                    onApply={l => { setDateLabel(l); setShowDate(false) }}
                    onCancel={() => setShowDate(false)}
                    accentColor="#1da1f2"
                  />
                </>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Members — fills remaining space */}
        <div className="flex-1 min-w-0">
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">MEMBERS</div>
          <MemberDropdown label="All members" members={MEMBERS_LIST} selected={selectedMember} onSelect={setSelectedMember} />
        </div>

        {/* Apply button — fixed width */}
        <button
          onClick={() => setApplied(true)}
          className="shrink-0 px-8 py-2.5 text-sm font-semibold text-white rounded-lg"
          style={{ background: "linear-gradient(90deg, #22b573 0%, #26a69a 100%)" }}
        >
          Apply
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
        <table className="w-full table-fixed">
          <colgroup>
            <col className="w-[28%]" />
            <col className="w-[24%]" />
            <col className="w-[16%]" />
            <col className="w-[16%]" />
            <col className="w-[16%]" />
          </colgroup>
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/50">
              {["Team member", "Pay period", "Current rate", "Unpaid hours", "Unpaid total"].map(h => (
                <th key={h} className="text-left px-5 py-3 text-sm font-semibold text-slate-700">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {rows.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-5 py-16 text-center">
                  <div className="flex flex-col items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-amber-50 flex items-center justify-center">
                      <FileText className="w-6 h-6 text-amber-400" />
                    </div>
                    <p className="text-sm text-slate-400">Apply filters to see approved timesheets</p>
                  </div>
                </td>
              </tr>
            ) : rows.map((row, i) => (
              <motion.tr
                key={row.id}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                className="hover:bg-slate-50/60 transition-colors"
              >
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-2.5">
                    <Avatar av={row.avatar} color={row.color} />
                    <span className="text-sm font-medium text-slate-700 truncate">{row.name}</span>
                  </div>
                </td>
                <td className="px-5 py-3.5 text-sm text-slate-600">{row.payPeriod}</td>
                <td className="px-5 py-3.5 text-sm text-slate-600">{row.currentRate}</td>
                <td className="px-5 py-3.5 text-sm text-slate-600">{row.unpaidHours}</td>
                <td className="px-5 py-3.5 text-sm font-semibold text-slate-700">{row.unpaidTotal}</td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

// ─── Tab: One-Time Amount ─────────────────────────────────────────────────────

function OneTimeAmount() {
  const [mode, setMode] = useState<OneTimeMode>("manual")
  const [selectedMembers, setSelectedMembers] = useState<string[]>([])
  const [amount, setAmount] = useState("")
  const [note, setNote] = useState("")
  const [csvFile, setCsvFile] = useState<string | null>(null)
  const [dragging, setDragging] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  function toggleMember(id: string) {
    setSelectedMembers(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])
  }

  const [memberOpen, setMemberOpen] = useState(false)

  return (
    <div className="space-y-5">
      {/* Mode toggle */}
      <div className="inline-flex bg-slate-100 rounded-xl p-1 gap-1">
        {(["Manual", "Import CSV"] as const).map((m, i) => (
          <button key={m} onClick={() => setMode(i === 0 ? "manual" : "csv")}
            className={cn("px-5 py-2 rounded-lg text-sm font-semibold transition-all", (i === 0 ? mode === "manual" : mode === "csv") ? "bg-white shadow-sm text-slate-800" : "text-slate-500 hover:text-slate-700")}>
            {m}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {mode === "manual" ? (
          <motion.div key="manual" initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 8 }} transition={{ duration: 0.15 }} className="space-y-5 max-w-2xl">
            {/* Members */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">MEMBERS*</label>
                <button onClick={() => setSelectedMembers(MEMBERS_LIST.map(m => m.id))} className="text-sm text-blue-500 hover:underline font-medium">Select all</button>
              </div>
              <div className="relative">
                <div onClick={() => setMemberOpen(v => !v)}
                  className={cn("w-full min-h-[44px] flex flex-wrap gap-1 items-center px-3 py-2 border rounded-lg cursor-pointer hover:border-blue-400 transition-colors bg-white",
                    memberOpen ? "border-blue-400 ring-1 ring-blue-400" : "border-slate-200")}>
                  {selectedMembers.length === 0
                    ? <span className="text-sm text-slate-400">Select members</span>
                    : selectedMembers.map(id => {
                        const m = MEMBERS_LIST.find(x => x.id === id)!
                        return (
                          <span key={id} className="flex items-center gap-1 px-2 py-0.5 bg-blue-50 text-blue-600 rounded-full text-xs font-medium">
                            {m.name}
                            <button type="button" onClick={e => { e.stopPropagation(); toggleMember(id) }}><X className="w-3 h-3" /></button>
                          </span>
                        )
                      })
                  }
                </div>
                <AnimatePresence>
                  {memberOpen && (
                    <>
                      <div className="fixed inset-0 z-10" onClick={() => setMemberOpen(false)} />
                      <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.1 }}
                        className="absolute left-0 top-full mt-1 z-20 w-full bg-white rounded-xl border border-slate-100 shadow-lg py-1 max-h-48 overflow-y-auto">
                        {MEMBERS_LIST.map(m => (
                          <button key={m.id} onClick={() => toggleMember(m.id)}
                            className="w-full flex items-center gap-2.5 px-3 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors">
                            <div className={cn("w-4 h-4 rounded border-2 flex items-center justify-center shrink-0", selectedMembers.includes(m.id) ? "bg-blue-500 border-blue-500" : "border-slate-300")}>
                              {selectedMembers.includes(m.id) && <Check className="w-2.5 h-2.5 text-white" />}
                            </div>
                            <Avatar av={m.avatar} color={m.color} size="sm" />
                            {m.name}
                          </button>
                        ))}
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Amount — full width with USD suffix */}
            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 block">AMOUNT PER MEMBER*</label>
              <div className="flex w-full">
                <input type="number" value={amount} onChange={e => setAmount(e.target.value)} placeholder="0"
                  className="flex-1 min-w-0 px-3 py-2.5 border border-r-0 border-slate-200 rounded-l-lg text-sm text-slate-700 focus:outline-none focus:border-blue-400 transition-colors" />
                <span className="px-4 py-2.5 bg-slate-100 border border-slate-200 rounded-r-lg text-sm text-slate-500 font-medium shrink-0">USD</span>
              </div>
            </div>

            {/* Note — full width */}
            <div>
              <textarea value={note} onChange={e => setNote(e.target.value)} placeholder="Enter a note about the payment" rows={4}
                className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm text-slate-700 placeholder:text-slate-400 resize-none focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400 transition-colors" />
              <p className="text-sm text-red-500 mt-1 font-medium">Notes are visible to members.</p>
            </div>

            <div className="flex justify-end">
              <button className="px-6 py-2.5 text-sm font-semibold text-white rounded-xl transition-colors" style={{ background: "linear-gradient(90deg, #29b6f6 0%, #1e88e5 100%)" }}>
                Create payment
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.div key="csv" initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -8 }} transition={{ duration: 0.15 }} className="space-y-4 max-w-2xl">
            <p className="text-sm text-slate-600 leading-relaxed">
              To create multiple one time payments, download the template and add each member email and payment amount. Then upload the completed file and click Create payment to proceed to the next step.
            </p>
            <p className="text-sm text-red-500 font-medium">Notes are visible to members.</p>
            <button className="text-sm text-blue-500 hover:underline font-medium">Download the template</button>

            {/* Drop zone — full width */}
            <div
              onDragOver={e => { e.preventDefault(); setDragging(true) }}
              onDragLeave={() => setDragging(false)}
              onDrop={e => { e.preventDefault(); setDragging(false); const f = e.dataTransfer.files[0]; if (f) setCsvFile(f.name) }}
              className={cn("w-full border-2 border-dashed rounded-xl p-10 text-center transition-colors cursor-pointer", dragging ? "border-blue-400 bg-blue-50" : "border-slate-200 bg-slate-50/50 hover:border-blue-300")}
              onClick={() => fileRef.current?.click()}
            >
              <input ref={fileRef} type="file" accept=".csv,.xls,.xlsx" className="hidden" onChange={e => { const f = e.target.files?.[0]; if (f) setCsvFile(f.name) }} />
              {csvFile ? (
                <div className="flex flex-col items-center gap-2">
                  <FileText className="w-8 h-8 text-blue-500" />
                  <p className="text-sm font-medium text-slate-700">{csvFile}</p>
                  <button type="button" onClick={e => { e.stopPropagation(); setCsvFile(null) }} className="text-xs text-red-400 hover:text-red-500">Remove</button>
                </div>
              ) : (
                <>
                  <button type="button" className="px-5 py-2 border border-blue-400 text-blue-500 text-sm font-semibold rounded-lg hover:bg-blue-50 transition-colors mb-2">
                    Browse files
                  </button>
                  <p className="text-xs text-slate-500 mt-2">Accepted file formats: <strong>.CSV, .XLS, .XLSX</strong></p>
                </>
              )}
            </div>

            <div className="flex justify-end">
              <button disabled={!csvFile}
                className="px-6 py-2.5 text-sm font-semibold text-white rounded-xl transition-colors disabled:opacity-50"
                style={{ background: "linear-gradient(90deg, #29b6f6 0%, #1e88e5 100%)" }}>
                Create payment
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// ─── Page titles per tab ──────────────────────────────────────────────────────

const TAB_TITLES: Record<PayTab, string> = {
  pay_hours: "Create payments",
  approved:  "Team payments",
  one_time:  "Send payments",
}

const TABS: { key: PayTab; label: string }[] = [
  { key: "pay_hours", label: "PAY FOR HOURS" },
  { key: "approved",  label: "APPROVED TIMESHEETS" },
  { key: "one_time",  label: "ONE-TIME AMOUNT" },
]

// ─── Main export ──────────────────────────────────────────────────────────────

export function CreatePaymentsPage() {
  const [tab, setTab] = useState<PayTab>("pay_hours")

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-[1300px] mx-auto px-8 py-8 space-y-6">

        {/* Header */}
        <div className="flex items-center justify-between">
          <motion.h1 key={tab} initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}
            className="text-3xl font-light text-slate-800">
            {TAB_TITLES[tab]}
          </motion.h1>
          <button className="flex items-center gap-1.5 text-sm text-blue-500 font-medium hover:text-blue-600 transition-colors">
            <Settings className="w-4 h-4" />Settings
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-200 gap-6">
          {TABS.map(t => (
            <button key={t.key} onClick={() => setTab(t.key)}
              className={cn("pb-3 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap",
                tab === t.key ? "border-blue-500 text-blue-500" : "border-transparent text-slate-400 hover:text-slate-600")}>
              {t.label}
            </button>
          ))}
        </div>

        {/* Tab content */}
        <AnimatePresence mode="wait">
          <motion.div key={tab} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
            {tab === "pay_hours" && <PayForHours />}
            {tab === "approved"  && <ApprovedTimesheets />}
            {tab === "one_time"  && <OneTimeAmount />}
          </motion.div>
        </AnimatePresence>

      </div>
    </div>
  )
}


