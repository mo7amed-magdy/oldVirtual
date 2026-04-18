"use client"

import { useState, useMemo, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  Calendar, ChevronLeft, ChevronRight, ChevronDown,
  Download, Table2, SlidersHorizontal, X, Check, Settings,
  CreditCard,
} from "lucide-react"
import { cn } from "@/lib/utils"

// ─── Types ────────────────────────────────────────────────────────────────────

interface PaymentRecord {
  id: string
  name: string
  dateRange: string
  members: number
  amount: string
  status: "Paid" | "Pending" | "Failed" | "Processing"
  paidOn: string
  createdOn: string
  createdBy: string
}

// ─── Mock data ────────────────────────────────────────────────────────────────

const TEAMS_LIST  = ["All teams",  "Engineering", "Design", "Backend", "Mobile", "DevOps"]
const MEMBERS_LIST = ["All members","Sarah Johnson","Mike Chen","Emily Davis","Alex Thompson","Lisa Wang","Jordan Lee"]

const PAYMENT_RECORDS: PaymentRecord[] = [
  { id: "PR-001", name: "March payroll – Engineering",   dateRange: "Mar 1–15, 2026",  members: 3, amount: "$14,084.50", status: "Paid",       paidOn: "Mar 16, 2026", createdOn: "Mar 16, 2026", createdBy: "Sarah Johnson" },
  { id: "PR-002", name: "March payroll – Design",        dateRange: "Mar 1–15, 2026",  members: 2, amount: "$7,610.00",  status: "Paid",       paidOn: "Mar 16, 2026", createdOn: "Mar 16, 2026", createdBy: "Sarah Johnson" },
  { id: "PR-003", name: "Q1 bonus payment",              dateRange: "Jan–Mar 2026",    members: 5, amount: "$25,000.00", status: "Processing", paidOn: "—",            createdOn: "Mar 18, 2026", createdBy: "Mike Chen"     },
  { id: "PR-004", name: "Contractor – one-time",         dateRange: "Mar 10, 2026",    members: 1, amount: "$3,200.00",  status: "Pending",    paidOn: "—",            createdOn: "Mar 19, 2026", createdBy: "Sarah Johnson" },
  { id: "PR-005", name: "Feb payroll – Backend",         dateRange: "Feb 1–28, 2026",  members: 2, amount: "$10,253.00", status: "Paid",       paidOn: "Mar 1, 2026",  createdOn: "Mar 1, 2026",  createdBy: "Mike Chen"     },
  { id: "PR-006", name: "Failed payment – Mobile team",  dateRange: "Feb 15–28, 2026", members: 2, amount: "$4,890.00",  status: "Failed",     paidOn: "—",            createdOn: "Mar 2, 2026",  createdBy: "Sarah Johnson" },
]

const STATUS_CFG: Record<PaymentRecord["status"], { bg: string; text: string }> = {
  Paid:       { bg: "bg-emerald-50", text: "text-emerald-700" },
  Pending:    { bg: "bg-amber-50",   text: "text-amber-700"   },
  Failed:     { bg: "bg-red-50",     text: "text-red-600"     },
  Processing: { bg: "bg-blue-50",    text: "text-blue-600"    },
}

const ALL_COLS = [
  { key: "id",          label: "ID"                  },
  { key: "name",        label: "Payment record name" },
  { key: "dateRange",   label: "Date range"          },
  { key: "members",     label: "Members"             },
  { key: "amount",      label: "Amount"              },
  { key: "status",      label: "Status"              },
  { key: "paidOn",      label: "Paid on"             },
  { key: "createdOn",   label: "Created on"          },
  { key: "createdBy",   label: "Created by"          },
]

// ─── Date picker (Su-first, white card style) ─────────────────────────────────

const MONTHS_FULL = ["January","February","March","April","May","June","July","August","September","October","November","December"]
const DAY_NAMES_SU = ["Su","Mo","Tu","We","Th","Fr","Sa"]

function getDIM(y: number, m: number) { return new Date(y, m + 1, 0).getDate() }
function getFDOW_SU(y: number, m: number) { return new Date(y, m, 1).getDay() } // 0=Su

function sameDay(a: Date | null, b: Date | null) {
  return !!a && !!b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
}
function isBetween(d: Date, s: Date | null, e: Date | null) {
  if (!s || !e) return false
  const t = d.getTime()
  return t > Math.min(s.getTime(), e.getTime()) && t < Math.max(s.getTime(), e.getTime())
}
function fmtShort(d: Date) {
  return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" })
}

function WhiteCalGrid({ year, month, onPrev, onNext, start, end, hover, onSelect, onHover }: {
  year: number; month: number
  onPrev: () => void; onNext: () => void
  start: Date | null; end: Date | null; hover: Date | null
  onSelect: (d: Date) => void; onHover: (d: Date | null) => void
}) {
  const dim = getDIM(year, month)
  const fdow = getFDOW_SU(year, month)
  const prevDim = getDIM(year, month === 0 ? 11 : month - 1)
  const effEnd = end ?? hover

  const cells: { date: Date; in: boolean }[] = []
  for (let i = 0; i < fdow; i++) {
    const d = month === 0 ? new Date(year - 1, 11, prevDim - fdow + 1 + i) : new Date(year, month - 1, prevDim - fdow + 1 + i)
    cells.push({ date: d, in: false })
  }
  for (let i = 1; i <= dim; i++) cells.push({ date: new Date(year, month, i), in: true })
  const rem = 42 - cells.length
  for (let i = 1; i <= rem; i++) {
    cells.push({ date: month === 11 ? new Date(year + 1, 0, i) : new Date(year, month + 1, i), in: false })
  }

  return (
    <div className="w-[280px]">
      {/* Month nav */}
      <div className="flex items-center justify-between mb-3">
        <button onClick={onPrev} className="p-1 hover:bg-slate-100 rounded transition-colors">
          <ChevronLeft className="w-4 h-4 text-slate-500" />
        </button>
        <span className="text-sm font-semibold">
          <span className="text-blue-500">{MONTHS_FULL[month]}</span>{" "}
          <span className="text-slate-600">{year}</span>
        </span>
        <button onClick={onNext} className="p-1 hover:bg-slate-100 rounded transition-colors">
          <ChevronRight className="w-4 h-4 text-slate-500" />
        </button>
      </div>
      {/* Day headers */}
      <div className="grid grid-cols-7 mb-1">
        {DAY_NAMES_SU.map(n => (
          <div key={n} className={cn("text-center text-xs font-semibold py-1", n === "Su" || n === "Sa" ? "text-slate-400" : "text-slate-500")}>
            {n}
          </div>
        ))}
      </div>
      {/* Cells */}
      <div className="grid grid-cols-7">
        {cells.map((cell, i) => {
          const isS   = sameDay(cell.date, start)
          const isE   = sameDay(cell.date, effEnd)
          const inR   = isBetween(cell.date, start, effEnd)
          const isSuSa = cell.date.getDay() === 0 || cell.date.getDay() === 6
          return (
            <div
              key={i}
              className={cn("h-9 flex items-center justify-center cursor-pointer relative", inR && "bg-blue-50")}
              onClick={() => onSelect(cell.date)}
              onMouseEnter={() => onHover(cell.date)}
              onMouseLeave={() => onHover(null)}
            >
              <span className={cn(
                "w-8 h-8 flex items-center justify-center rounded-full text-sm transition-colors",
                isS || isE
                  ? "bg-blue-500 text-white font-bold"
                  : !cell.in
                  ? "text-slate-300"
                  : isSuSa
                  ? "text-slate-400 hover:bg-slate-100"
                  : "text-slate-700 hover:bg-slate-100"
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

function DateRangePicker({ onApply, onClose }: {
  onApply: (label: string) => void
  onClose: () => void
}) {
  const [lY, setLY] = useState(2026)
  const [lM, setLM] = useState(1) // Feb
  const [start, setStart] = useState<Date | null>(new Date(2026, 1, 21))
  const [end,   setEnd]   = useState<Date | null>(new Date(2026, 2, 21))
  const [hover, setHover] = useState<Date | null>(null)

  const rY = lM === 11 ? lY + 1 : lY
  const rM = lM === 11 ? 0 : lM + 1

  function select(d: Date) {
    if (!start || (start && end)) { setStart(d); setEnd(null) }
    else { setEnd(d < start ? (() => { setEnd(start); return d })() : d) }
  }

  function navLeft()  { if (lM === 0) { setLY(y => y - 1); setLM(11) } else setLM(m => m - 1) }
  function navRight() { if (lM === 11) { setLY(y => y + 1); setLM(0) } else setLM(m => m + 1) }

  const PRESETS = [
    { label: "Today",       fn: () => { const t = new Date(); setStart(t); setEnd(t) } },
    { label: "Yesterday",   fn: () => { const t = new Date(); t.setDate(t.getDate()-1); setStart(t); setEnd(t) } },
    { label: "Last 7 days", fn: () => { const e = new Date(); const s = new Date(); s.setDate(s.getDate()-6); setStart(s); setEnd(e) } },
    { label: "Last week",   fn: () => {
      const n = new Date(), dow = n.getDay() || 7
      const s = new Date(n); s.setDate(n.getDate()-dow-6)
      const e = new Date(n); e.setDate(n.getDate()-dow)
      setStart(s); setEnd(e)
    }},
    { label: "Last 2 weeks",fn: () => { const e = new Date(); const s = new Date(); s.setDate(s.getDate()-13); setStart(s); setEnd(e) } },
    { label: "This month",  fn: () => { const n = new Date(); setStart(new Date(n.getFullYear(),n.getMonth(),1)); setEnd(new Date(n.getFullYear(),n.getMonth()+1,0)) } },
    { label: "Last month",  fn: () => { const n = new Date(); setStart(new Date(n.getFullYear(),n.getMonth()-1,1)); setEnd(new Date(n.getFullYear(),n.getMonth(),0)) } },
    { label: "All dates",   fn: () => { setStart(null); setEnd(null) } },
  ]

  function apply() {
    if (!start && !end) { onApply("All dates"); return }
    const s = start ? fmtShort(start) : "—"
    const e = end   ? fmtShort(end)   : s
    onApply(`${s} - ${e}`)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: -8, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -8, scale: 0.97 }}
      transition={{ duration: 0.15 }}
      className="absolute right-0 top-12 z-30 bg-white rounded-2xl border border-slate-200 shadow-2xl flex overflow-hidden"
      style={{ minWidth: 700 }}
    >
      {/* Presets */}
      <div className="flex flex-col gap-1 p-4 border-r border-slate-100 min-w-[130px]">
        {PRESETS.map(p => (
          <button key={p.label} onClick={p.fn}
            className="px-3 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg text-left transition-colors whitespace-nowrap font-medium">
            {p.label}
          </button>
        ))}
      </div>
      {/* Dual calendars */}
      <div className="p-5 flex gap-6">
        <WhiteCalGrid year={lY} month={lM} onPrev={navLeft} onNext={navRight}
          start={start} end={end} hover={hover} onSelect={select} onHover={setHover} />
        <div className="w-px bg-slate-100" />
        <WhiteCalGrid year={rY} month={rM}
          onPrev={() => { if (rM === 0) { setLY(y=>y-1); setLM(11) } else setLM(m=>m-1) }}
          onNext={() => { if (rM === 11) { setLY(y=>y+1); setLM(0) } else setLM(m=>m+1) }}
          start={start} end={end} hover={hover} onSelect={select} onHover={setHover} />
      </div>
    </motion.div>
  )
}

// ─── Filters panel ────────────────────────────────────────────────────────────

const FILTER_FIELDS = [
  { key: "types",   label: "PAYMENT TYPES",   placeholder: "All payment types",   options: ["All payment types","Pay for hours","Approved timesheets","One-time amount"] },
  { key: "integrations", label: "INTEGRATIONS", placeholder: "All integrations", options: ["All integrations","PayPal","Stripe","Wise","Bank transfer"] },
  { key: "status",  label: "PAYMENT STATUS",  placeholder: "All payment statuses",options: ["All payment statuses","Paid","Pending","Failed","Processing"] },
  { key: "details", label: "PAYMENT DETAILS", placeholder: "All payment details", options: ["All payment details","With notes","Without notes","High value (>$10k)","Low value (<$1k)"] },
]

function FiltersPanel({ onClose }: { onClose: () => void }) {
  const [values, setValues] = useState<Record<string, string>>({})
  const [openKey, setOpenKey] = useState<string | null>(null)

  return (
    <motion.div
      initial={{ x: "100%" }}
      animate={{ x: 0 }}
      exit={{ x: "100%" }}
      transition={{ type: "spring", stiffness: 320, damping: 34 }}
      className="fixed right-0 top-0 h-full w-[360px] bg-white shadow-2xl z-50 flex flex-col border-l border-slate-100"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100">
        <h2 className="text-lg font-bold text-slate-800">Filters</h2>
        <button onClick={onClose} className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors">
          <X className="w-5 h-5 text-slate-400" />
        </button>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
        {FILTER_FIELDS.map(field => (
          <div key={field.key}>
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">{field.label}</div>
            <div className="relative">
              <button
                onClick={() => setOpenKey(openKey === field.key ? null : field.key)}
                className={cn("w-full flex items-center justify-between px-4 py-3 border rounded-xl text-sm bg-white transition-colors hover:border-blue-400",
                  openKey === field.key ? "border-blue-400 ring-1 ring-blue-400" : "border-slate-200")}
              >
                <span className="text-slate-600">{values[field.key] ?? field.placeholder}</span>
                <ChevronDown className={cn("w-4 h-4 text-slate-400 transition-transform", openKey === field.key && "rotate-180")} />
              </button>
              <AnimatePresence>
                {openKey === field.key && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setOpenKey(null)} />
                    <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.1 }}
                      className="absolute left-0 top-full mt-1 z-20 w-full bg-white rounded-xl border border-slate-100 shadow-lg py-1">
                      {field.options.map(opt => (
                        <button key={opt} onClick={() => { setValues(v => ({ ...v, [field.key]: opt })); setOpenKey(null) }}
                          className="w-full flex items-center justify-between px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-50 transition-colors">
                          {opt}
                          {(values[field.key] ?? field.placeholder) === opt && <Check className="w-3.5 h-3.5 text-blue-500" />}
                        </button>
                      ))}
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="px-6 py-4 border-t border-slate-100">
        <button
          onClick={() => { setValues({}); onClose() }}
          className="w-full py-3 border border-slate-300 text-sm font-semibold text-slate-700 rounded-xl hover:bg-slate-50 transition-colors"
        >
          Clear filters
        </button>
      </div>
    </motion.div>
  )
}

// ─── Team / Member dropdowns ──────────────────────────────────────────────────

function SimpleFilterDrop({ options, value, onChange }: {
  options: string[]; value: string; onChange: (v: string) => void
}) {
  const [open, setOpen] = useState(false)
  return (
    <div className="relative">
      <button
        onClick={() => setOpen(v => !v)}
        className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-700 hover:bg-slate-50 transition-colors min-w-[130px]"
      >
        <span className="flex-1 text-left">{value}</span>
        <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
      </button>
      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
            <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.1 }}
              className="absolute left-0 top-10 z-20 w-48 bg-white rounded-xl border border-slate-100 shadow-lg py-1">
              {options.map(o => (
                <button key={o} onClick={() => { onChange(o); setOpen(false) }}
                  className="w-full flex items-center justify-between px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 transition-colors">
                  {o}
                  {o === value && <Check className="w-3.5 h-3.5 text-blue-500" />}
                </button>
              ))}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}

// ─── Column picker ────────────────────────────────────────────────────────────

function ColumnPicker({ enabled, onToggle, onClose }: {
  enabled: Set<string>; onToggle: (k: string) => void; onClose: () => void
}) {
  return (
    <motion.div initial={{ opacity: 0, scale: 0.95, y: -4 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: -4 }} transition={{ duration: 0.12 }}
      className="absolute right-0 top-10 z-20 bg-white rounded-xl border border-slate-100 shadow-xl w-56 py-1">
      {ALL_COLS.map(col => (
        <button key={col.key} onClick={() => onToggle(col.key)}
          className="w-full flex items-center justify-between px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors">
          {col.label}
          {enabled.has(col.key) && <Check className="w-4 h-4 text-slate-500" />}
        </button>
      ))}
    </motion.div>
  )
}

// ─── Main page ────────────────────────────────────────────────────────────────

export function PaymentRecordsPage() {
  const [team,    setTeam]    = useState("All teams")
  const [member,  setMember]  = useState("All members")
  const [dateLabel, setDateLabel] = useState("Sat, Feb 21, 2026 - Sat, Mar 21, 2026")
  const [showDate,   setShowDate]   = useState(false)
  const [showFilters, setShowFilters] = useState(false)
  const [showColPicker, setShowColPicker] = useState(false)
  const [perPage, setPerPage] = useState("10")
  const [enabledCols, setEnabledCols] = useState<Set<string>>(
    new Set(["id","name","dateRange","members","amount","status","paidOn","createdOn","createdBy"])
  )

  // Filter records based on team/member (simple demo filtering)
  const records = useMemo(() => {
    return PAYMENT_RECORDS.filter(r => {
      if (member !== "All members" && !r.createdBy.includes(member.split(" ")[0])) return false
      return true
    })
  }, [member])

  function toggleCol(k: string) {
    setEnabledCols(prev => { const s = new Set(prev); s.has(k) ? s.delete(k) : s.add(k); return s })
  }

  const visibleCols = ALL_COLS.filter(c => enabledCols.has(c.key))

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-[1400px] mx-auto px-8 py-8 space-y-6">

        {/* Header */}
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-light text-slate-800">Payment records</h1>
          <button className="w-9 h-9 flex items-center justify-center border border-slate-200 rounded-lg text-slate-500 hover:bg-slate-50 transition-colors bg-white">
            <Settings className="w-4 h-4" />
          </button>
        </div>

        {/* Filter bar */}
        <div className="flex items-center gap-3 flex-wrap">
          {/* Team */}
          <SimpleFilterDrop options={TEAMS_LIST} value={team} onChange={setTeam} />

          {/* Members */}
          <SimpleFilterDrop options={MEMBERS_LIST} value={member} onChange={setMember} />

          {/* Filters button */}
          <button
            onClick={() => setShowFilters(true)}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <SlidersHorizontal className="w-4 h-4 text-slate-500" />
            Filters
          </button>

          {/* Date range — right side */}
          <div className="ml-auto relative">
            <button
              onClick={() => setShowDate(v => !v)}
              className={cn(
                "flex items-center gap-3 px-4 py-2 bg-white border rounded-lg text-sm transition-colors whitespace-nowrap",
                showDate ? "border-blue-400 ring-1 ring-blue-400 text-slate-700" : "border-slate-200 text-slate-700 hover:border-blue-300"
              )}
            >
              <span>{dateLabel}</span>
              <Calendar className="w-5 h-5 text-blue-500 shrink-0" />
            </button>
            <AnimatePresence>
              {showDate && (
                <>
                  <div className="fixed inset-0 z-20" onClick={() => setShowDate(false)} />
                  <DateRangePicker
                    onApply={l => { setDateLabel(l); setShowDate(false) }}
                    onClose={() => setShowDate(false)}
                  />
                </>
              )}
            </AnimatePresence>
          </div>

          {/* Timezone label */}
          <span className="text-sm text-slate-500 whitespace-nowrap">America, Denver (GMT-07:00)</span>
        </div>

        {/* Table card */}
        <div className="bg-white border border-slate-100 rounded-xl shadow-sm overflow-hidden">
          {/* Toolbar */}
          <div className="flex items-center justify-end gap-2 px-4 pt-3 pb-2">
            <button className="w-8 h-8 flex items-center justify-center border border-slate-200 rounded-lg text-slate-500 hover:bg-slate-50 transition-colors">
              <Download className="w-4 h-4" />
            </button>
            <div className="relative">
              <button
                onClick={() => setShowColPicker(v => !v)}
                className="w-8 h-8 flex items-center justify-center border border-slate-200 rounded-lg text-slate-500 hover:bg-slate-50 transition-colors"
              >
                <Table2 className="w-4 h-4" />
              </button>
              <AnimatePresence>
                {showColPicker && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setShowColPicker(false)} />
                    <ColumnPicker enabled={enabledCols} onToggle={toggleCol} onClose={() => setShowColPicker(false)} />
                  </>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-y border-slate-100">
                  {visibleCols.map((col, i) => (
                    <th key={col.key} className="text-left px-5 py-3 text-sm font-semibold text-slate-700 whitespace-nowrap">
                      <div className="flex items-center gap-1">
                        {col.label}
                        {col.key === "createdOn" && <ChevronDown className="w-3.5 h-3.5 text-slate-400" />}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {records.length === 0 ? (
                  <tr>
                    <td colSpan={visibleCols.length} className="px-5 py-20 text-center">
                      <div className="flex flex-col items-center gap-4">
                        {/* Box icon illustration */}
                        <div className="relative w-20 h-20">
                          <div className="absolute inset-0 rounded-full bg-blue-50/80" />
                          <div className="absolute inset-0 flex items-center justify-center">
                            <div className="relative">
                              <div className="w-12 h-9 bg-slate-200 rounded-sm" />
                              <div className="absolute -top-2 left-0 right-0 h-3 bg-slate-300 rounded-sm" style={{ clipPath: "polygon(0 100%, 50% 0, 100% 100%)" }} />
                            </div>
                          </div>
                        </div>
                        <div className="space-y-1">
                          <p className="text-base font-bold text-slate-700">There are no payment records</p>
                          <p className="text-sm text-slate-400">Adjust the date range or create a payment</p>
                        </div>
                        <button className="px-6 py-2.5 bg-blue-500 text-white text-sm font-semibold rounded-lg hover:bg-blue-600 transition-colors">
                          Create a payment
                        </button>
                      </div>
                    </td>
                  </tr>
                ) : records.map((rec, i) => (
                  <motion.tr
                    key={rec.id}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04 }}
                    className="hover:bg-slate-50/60 transition-colors cursor-pointer"
                  >
                    {enabledCols.has("id")        && <td className="px-5 py-3.5 text-sm text-slate-400 font-mono">{rec.id}</td>}
                    {enabledCols.has("name")       && <td className="px-5 py-3.5 text-sm font-medium text-slate-700">{rec.name}</td>}
                    {enabledCols.has("dateRange")  && <td className="px-5 py-3.5 text-sm text-slate-600 whitespace-nowrap">{rec.dateRange}</td>}
                    {enabledCols.has("members")    && <td className="px-5 py-3.5 text-sm text-slate-600">{rec.members}</td>}
                    {enabledCols.has("amount")     && <td className="px-5 py-3.5 text-sm font-semibold text-slate-700">{rec.amount}</td>}
                    {enabledCols.has("status")     && (
                      <td className="px-5 py-3.5">
                        <span className={cn("px-2.5 py-1 rounded-full text-xs font-semibold", STATUS_CFG[rec.status].bg, STATUS_CFG[rec.status].text)}>
                          {rec.status}
                        </span>
                      </td>
                    )}
                    {enabledCols.has("paidOn")     && <td className="px-5 py-3.5 text-sm text-slate-600 whitespace-nowrap">{rec.paidOn}</td>}
                    {enabledCols.has("createdOn")  && <td className="px-5 py-3.5 text-sm text-slate-600 whitespace-nowrap">{rec.createdOn}</td>}
                    {enabledCols.has("createdBy")  && <td className="px-5 py-3.5 text-sm text-slate-600">{rec.createdBy}</td>}
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Footer */}
          <div className="flex items-center gap-3 px-5 py-3 border-t border-slate-50">
            <span className="text-sm text-slate-500">Showing {records.length} items</span>
            <div className="relative">
              <select
                value={perPage}
                onChange={e => setPerPage(e.target.value)}
                className="appearance-none pl-2 pr-6 py-1 border border-slate-200 rounded-lg text-sm text-slate-600 bg-white focus:outline-none cursor-pointer"
              >
                {["10","25","50","100"].map(n => <option key={n}>{n}</option>)}
              </select>
              <ChevronDown className="absolute right-1.5 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-400 pointer-events-none" />
            </div>
            <span className="text-sm text-slate-500">per page</span>
          </div>
        </div>
      </div>

      {/* Filters slide-over */}
      <AnimatePresence>
        {showFilters && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 0.25 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black z-40" onClick={() => setShowFilters(false)} />
            <FiltersPanel onClose={() => setShowFilters(false)} />
          </>
        )}
      </AnimatePresence>
    </div>
  )
}


