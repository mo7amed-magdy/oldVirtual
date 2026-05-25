"use client"

import { useState, useMemo, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  Calendar, ChevronLeft, ChevronRight, ChevronDown,
  Settings, Search, X, Check, Info, Trash2,
  GripVertical, Plus,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { usePageSearch } from "@/components/Desktop-APP/page-search-context"

// ─── Types ────────────────────────────────────────────────────────────────────

type InvoiceStatus = "Open" | "Closed" | "Draft"
type InvoiceTab = "clients" | "team"
type InvoiceView = "list" | "new"

interface Invoice {
  id: string
  number: string
  client: string
  issueDate: string
  daysOld: number
  total: string
  paid: string
  status: InvoiceStatus
}

interface LineItem {
  id: string
  description: string
  note: string
  qty: string
  unitPrice: string
  tax1: boolean
  tax2: boolean
  discount: boolean
}

// ─── Mock data ────────────────────────────────────────────────────────────────

const CLIENTS_LIST = ["All Clients", "Acme Corporation", "TechStart Inc.", "Global Retail Co."]
const PROJECTS_LIST = ["Frontend Architecture", "API Development", "UI/UX Design System", "Mobile App", "Backend Services"]
const MEMBERS_LIST = ["All members", "Sarah Johnson", "Mike Chen", "Emily Davis", "Alex Thompson", "Lisa Wang"]
const TODOS_LIST = ["All to-dos", "Set up component library", "Design token system", "Auth middleware"]
const LINE_ITEMS_OPTIONS = [
  "By user, project, and date", "By project and date", "By user and project",
  "By user, to-do, and date", "By to-do and date", "By user and to-do",
  "By user and date", "By user", "By project", "By to-do", "By date",
]

const CLIENT_INVOICES: Invoice[] = [
  { id: "i1", number: "INV-001", client: "Acme Corporation", issueDate: "Mar 1, 2026",  daysOld: 21, total: "$8,500.00",  paid: "$8,500.00",  status: "Closed" },
  { id: "i2", number: "INV-002", client: "TechStart Inc.",   issueDate: "Mar 10, 2026", daysOld: 12, total: "$3,200.00",  paid: "$0.00",      status: "Open"   },
  { id: "i3", number: "INV-003", client: "Global Retail Co.",issueDate: "Mar 15, 2026", daysOld: 7,  total: "$12,750.00", paid: "$0.00",      status: "Open"   },
  { id: "i4", number: "INV-004", client: "Acme Corporation", issueDate: "Mar 18, 2026", daysOld: 4,  total: "$2,100.00",  paid: "$0.00",      status: "Draft"  },
]

const STATUS_CFG: Record<InvoiceStatus, { bg: string; text: string }> = {
  Open:   { bg: "bg-blue-50",    text: "text-blue-600"    },
  Closed: { bg: "bg-emerald-50", text: "text-emerald-700" },
  Draft:  { bg: "bg-slate-100",  text: "text-slate-500"   },
}

// ─── Single-month date picker (Mo-first, blue header) ─────────────────────────

const MONTHS_FULL = ["January","February","March","April","May","June","July","August","September","October","November","December"]
const DAY_MO = ["Mo","Tu","We","Th","Fr","Sa","Su"]

function getDIM(y: number, m: number) { return new Date(y, m + 1, 0).getDate() }
function getFDOW_MO(y: number, m: number) { const d = new Date(y, m, 1).getDay(); return d === 0 ? 6 : d - 1 }
function fmtSingle(d: Date) {
  return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" })
}

function SingleDatePicker({ value, onChange, onClose }: {
  value: Date | null; onChange: (d: Date) => void; onClose: () => void
}) {
  const [y, setY] = useState(value?.getFullYear() ?? 2026)
  const [m, setM] = useState(value?.getMonth() ?? 2)

  const dim = getDIM(y, m)
  const fdow = getFDOW_MO(y, m)
  const prevDim = getDIM(y, m === 0 ? 11 : m - 1)

  const cells: { date: Date; in: boolean }[] = []
  for (let i = 0; i < fdow; i++) {
    const d = m === 0 ? new Date(y - 1, 11, prevDim - fdow + 1 + i) : new Date(y, m - 1, prevDim - fdow + 1 + i)
    cells.push({ date: d, in: false })
  }
  for (let i = 1; i <= dim; i++) cells.push({ date: new Date(y, m, i), in: true })
  const rem = 42 - cells.length
  for (let i = 1; i <= rem; i++) cells.push({ date: m === 11 ? new Date(y + 1, 0, i) : new Date(y, m + 1, i), in: false })

  function nav(dir: -1 | 1) {
    if (dir === -1) { if (m === 0) { setY(v => v - 1); setM(11) } else setM(v => v - 1) }
    else           { if (m === 11) { setY(v => v + 1); setM(0)  } else setM(v => v + 1) }
  }

  const isSel = (d: Date) => value && d.getFullYear() === value.getFullYear() && d.getMonth() === value.getMonth() && d.getDate() === value.getDate()

  return (
    <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.14 }}
      className="absolute left-0 top-14 z-30 bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden w-[300px]">
      {/* Blue header */}
      <div className="flex items-center justify-between px-4 py-3" style={{ background: "#1e88e5" }}>
        <button onClick={() => nav(-1)} className="p-1 hover:bg-white/20 rounded transition-colors">
          <ChevronLeft className="w-4 h-4 text-white" />
        </button>
        <span className="text-sm font-bold text-white">{MONTHS_FULL[m].slice(0,3)} {y}</span>
        <button onClick={() => nav(1)} className="p-1 hover:bg-white/20 rounded transition-colors">
          <ChevronRight className="w-4 h-4 text-white" />
        </button>
      </div>
      {/* Day names */}
      <div className="grid grid-cols-7 bg-blue-500/10">
        {DAY_MO.map(n => (
          <div key={n} className={cn("text-center text-xs font-semibold py-2", n === "Su" ? "text-blue-400" : "text-blue-600")}>{n}</div>
        ))}
      </div>
      {/* Cells */}
      <div className="grid grid-cols-7 p-1">
        {cells.map((cell, i) => (
          <button key={i}
            onClick={() => { if (cell.in) { onChange(cell.date); onClose() } }}
            className={cn(
              "h-9 w-9 mx-auto flex items-center justify-center rounded-full text-sm transition-colors",
              isSel(cell.date) ? "bg-blue-500 text-white font-bold"
                : !cell.in ? "text-slate-300 cursor-default"
                : "text-slate-700 hover:bg-blue-50 cursor-pointer"
            )}>
            {cell.date.getDate()}
          </button>
        ))}
      </div>
    </motion.div>
  )
}

// ─── Dual-month date range picker (Mo-first, blue header) ────────────────────

const DAY_MO2 = ["Mo","Tu","We","Th","Fr","Sa","Su"]

function sameDay2(a: Date | null, b: Date | null) {
  return !!a && !!b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
}
function isBetween2(d: Date, s: Date | null, e: Date | null) {
  if (!s || !e) return false
  const t = d.getTime(); return t > Math.min(s.getTime(), e.getTime()) && t < Math.max(s.getTime(), e.getTime())
}
function fmtRange(d: Date) { return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" }) }

function BlueCalGrid({ year, month, onNav, start, end, hover, onSelect, onHover, showFooter }: {
  year: number; month: number; onNav: (y: number, m: number) => void
  start: Date | null; end: Date | null; hover: Date | null
  onSelect: (d: Date) => void; onHover: (d: Date | null) => void; showFooter?: boolean
}) {
  const dim = getDIM(year, month)
  const fdow = getFDOW_MO(year, month)
  const prevDim = getDIM(year, month === 0 ? 11 : month - 1)
  const effEnd = end ?? hover

  const cells: { date: Date; in: boolean }[] = []
  for (let i = 0; i < fdow; i++) {
    const d = month === 0 ? new Date(year - 1, 11, prevDim - fdow + 1 + i) : new Date(year, month - 1, prevDim - fdow + 1 + i)
    cells.push({ date: d, in: false })
  }
  for (let i = 1; i <= dim; i++) cells.push({ date: new Date(year, month, i), in: true })
  const rem = 42 - cells.length
  for (let i = 1; i <= rem; i++) cells.push({ date: month === 11 ? new Date(year + 1, 0, i) : new Date(year, month + 1, i), in: false })

  const prevY = month === 0 ? year - 1 : year
  const prevM = month === 0 ? 11 : month - 1
  const nextY = month === 11 ? year + 1 : year
  const nextM = month === 11 ? 0 : month + 1

  return (
    <div className="min-w-[230px]">
      <div className="flex items-center justify-between px-2 py-2" style={{ background: "#1e88e5" }}>
        <button onClick={() => onNav(prevY, prevM)} className="p-1 hover:bg-white/20 rounded transition-colors">
          <ChevronLeft className="w-4 h-4 text-white" />
        </button>
        <span className="text-sm font-bold text-white">{MONTHS_FULL[month].slice(0,3)} {year}</span>
        <button onClick={() => onNav(nextY, nextM)} className="p-1 hover:bg-white/20 rounded transition-colors">
          <ChevronRight className="w-4 h-4 text-white" />
        </button>
      </div>
      <div className="grid grid-cols-7" style={{ background: "#e3f2fd" }}>
        {DAY_MO2.map(n => (
          <div key={n} className={cn("text-center text-xs font-semibold py-2", n === "Su" ? "text-blue-300" : "text-blue-500")}>{n}</div>
        ))}
      </div>
      <div className="grid grid-cols-7 bg-white">
        {cells.map((cell, i) => {
          const isS = sameDay2(cell.date, start)
          const isE = sameDay2(cell.date, effEnd)
          const inR = isBetween2(cell.date, start, effEnd)
          return (
            <div key={i} className={cn("h-9 flex items-center justify-center cursor-pointer", inR && "bg-blue-50")}
              onClick={() => onSelect(cell.date)}
              onMouseEnter={() => onHover(cell.date)}
              onMouseLeave={() => onHover(null)}>
              <span className={cn(
                "w-8 h-8 flex items-center justify-center rounded-full text-sm transition-colors",
                isS || isE ? "bg-blue-500 text-white font-bold"
                  : !cell.in ? "text-slate-300"
                  : "text-slate-700 hover:bg-blue-100"
              )}>{cell.date.getDate()}</span>
            </div>
          )
        })}
      </div>
      {showFooter && (
        <div className="text-center text-xs text-slate-500 py-2 border-t border-slate-100 bg-white">
          {start ? fmtRange(start) : "—"}
        </div>
      )}
    </div>
  )
}

function DualDatePicker({ onApply, onCancel }: { onApply: (l: string) => void; onCancel: () => void }) {
  const [lY, setLY] = useState(2026)
  const [lM, setLM] = useState(2) // Mar
  const [start, setStart] = useState<Date | null>(null)
  const [end, setEnd]     = useState<Date | null>(null)
  const [hover, setHover] = useState<Date | null>(null)
  const [activePreset, setActivePreset] = useState<string | null>("Today")

  const rY = lM === 11 ? lY + 1 : lY
  const rM = lM === 11 ? 0 : lM + 1

  function select(d: Date) {
    setActivePreset(null)
    if (!start || (start && end)) { setStart(d); setEnd(null) }
    else { if (d < start) { setEnd(start); setStart(d) } else setEnd(d) }
  }

  function navLeft()  { if (lM === 0) { setLY(y => y - 1); setLM(11) } else setLM(m => m - 1) }
  function navRight() { if (lM === 11) { setLY(y => y + 1); setLM(0) } else setLM(m => m + 1) }

  const PRESETS = [
    { label: "Today",       fn: () => { const t = new Date(); setStart(t); setEnd(t) } },
    { label: "Yesterday",   fn: () => { const t = new Date(); t.setDate(t.getDate()-1); setStart(t); setEnd(t) } },
    { label: "Last 7 days", fn: () => { const e = new Date(), s = new Date(); s.setDate(s.getDate()-6); setStart(s); setEnd(e) } },
    { label: "Last week",   fn: () => {
      const n = new Date(), dow = n.getDay() || 7
      const s = new Date(n); s.setDate(n.getDate()-dow-6)
      const e = new Date(n); e.setDate(n.getDate()-dow)
      setStart(s); setEnd(e)
    }},
    { label: "Last 2 weeks",fn: () => { const e = new Date(), s = new Date(); s.setDate(s.getDate()-13); setStart(s); setEnd(e) } },
    { label: "This month",  fn: () => { const n = new Date(); setStart(new Date(n.getFullYear(),n.getMonth(),1)); setEnd(new Date(n.getFullYear(),n.getMonth()+1,0)) } },
    { label: "Last month",  fn: () => { const n = new Date(); setStart(new Date(n.getFullYear(),n.getMonth()-1,1)); setEnd(new Date(n.getFullYear(),n.getMonth(),0)) } },
  ]

  function apply() {
    if (!start) return
    const s = fmtRange(start), e = end ? fmtRange(end) : s
    onApply(`${s} - ${e}`)
  }

  const effEnd = end ?? hover

  return (
    <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.15 }}
      className="absolute left-0 top-14 z-30 bg-white rounded-2xl border border-slate-200 shadow-2xl flex overflow-hidden" style={{ minWidth: 680 }}>
      {/* Presets */}
      <div className="flex flex-col gap-1 p-4 border-r border-slate-100 min-w-[130px]">
        {PRESETS.map(p => (
          <button key={p.label} onClick={() => { p.fn(); setActivePreset(p.label) }}
            className={cn("px-3 py-2 text-sm rounded-lg text-left transition-colors font-medium",
              activePreset === p.label ? "bg-blue-500 text-white" : "text-slate-600 hover:bg-slate-100")}>
            {p.label}
          </button>
        ))}
        <div className="mt-auto pt-3 flex gap-2">
          <button onClick={apply} className="flex-1 py-2 rounded-xl text-sm font-bold text-white" style={{ backgroundColor: "#22b573" }}>Apply</button>
          <button onClick={onCancel} className="flex-1 py-2 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100 transition-colors border border-slate-200">Cancel</button>
        </div>
      </div>
      {/* Calendars */}
      <div className="flex">
        <BlueCalGrid year={lY} month={lM} onNav={(y,m) => { setLY(y); setLM(m) }} start={start} end={end} hover={hover} onSelect={select} onHover={setHover} showFooter />
        <BlueCalGrid year={rY} month={rM} onNav={(y,m) => { setLY(m===0?y-1:y); setLM(m===0?11:m-1) }} start={start} end={end} hover={hover} onSelect={select} onHover={setHover} showFooter />
      </div>
    </motion.div>
  )
}

// ─── Status dropdown ──────────────────────────────────────────────────────────

function StatusDropdown({ value, onChange }: { value: InvoiceStatus | "All"; onChange: (v: InvoiceStatus | "All") => void }) {
  const [open, setOpen] = useState(false)
  const opts: (InvoiceStatus | "All")[] = ["All", "Open", "Closed", "Draft"]
  return (
    <div className="relative">
      <button onClick={() => setOpen(v => !v)}
        className={cn("w-full flex items-center justify-between px-4 py-2.5 border rounded-lg text-sm bg-white transition-colors",
          open ? "border-blue-400 ring-1 ring-blue-400" : "border-slate-200 hover:border-slate-300")}>
        <span className="text-slate-700">{value}</span>
        <ChevronDown className={cn("w-4 h-4 text-slate-400 transition-transform", open && "rotate-180")} />
      </button>
      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
            <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.1 }}
              className="absolute left-0 top-full mt-1 z-20 w-full bg-white rounded-xl border border-slate-200 shadow-lg overflow-hidden">
              {opts.map(opt => (
                <button key={opt} onClick={() => { onChange(opt); setOpen(false) }}
                  className={cn("w-full text-left px-4 py-2.5 text-sm transition-colors", opt === value ? "bg-blue-500 text-white font-semibold" : "text-slate-700 hover:bg-slate-50")}>
                  {opt}
                </button>
              ))}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}

// ─── Generate Line Items Modal ────────────────────────────────────────────────

function GenerateLineItemsModal({ onClose, onGenerate }: { onClose: () => void; onGenerate: () => void }) {
  const [dateRange, setDateRange] = useState("")
  const [showDatePicker, setShowDatePicker] = useState(false)
  const [lineItems, setLineItems] = useState(LINE_ITEMS_OPTIONS[0])
  const [lineItemsOpen, setLineItemsOpen] = useState(false)
  const [includeNonBillable, setIncludeNonBillable] = useState(false)
  const [includeExpenses, setIncludeExpenses] = useState(false)

  const inputCls = "w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm text-slate-400 placeholder:text-slate-400 focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400"

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-6" onClick={onClose}>
      <motion.div initial={{ scale: 0.96, y: 8 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.96 }} transition={{ duration: 0.18 }}
        className="bg-white rounded-2xl w-full max-w-[520px] shadow-2xl" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between px-7 pt-6 pb-5">
          <h2 className="text-xl font-bold text-slate-800">Generate line items</h2>
          <button onClick={onClose} className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors"><X className="w-5 h-5 text-slate-400" /></button>
        </div>

        <div className="px-7 pb-7 space-y-4">
          {/* Date range */}
          <div className="relative">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 block">DATE RANGE*</label>
            <div onClick={() => setShowDatePicker(v => !v)}
              className={cn("flex items-center justify-between px-3 py-2.5 border rounded-lg cursor-pointer hover:border-blue-400 transition-colors bg-white",
                showDatePicker ? "border-blue-400 ring-1 ring-blue-400" : "border-slate-200")}>
              <span className="text-sm text-slate-400">{dateRange || ""}</span>
              <Calendar className="w-5 h-5 text-blue-500" />
            </div>
            <AnimatePresence>
              {showDatePicker && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setShowDatePicker(false)} />
                  <DualDatePicker onApply={l => { setDateRange(l); setShowDatePicker(false) }} onCancel={() => setShowDatePicker(false)} />
                </>
              )}
            </AnimatePresence>
          </div>

          {/* Projects */}
          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 block">PROJECTS</label>
            <input type="text" placeholder="All projects" className={inputCls} readOnly />
          </div>

          {/* Members */}
          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 block">MEMBERS</label>
            <input type="text" placeholder="All members" className={inputCls} readOnly />
          </div>

          {/* To-do */}
          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 block">TO-DO</label>
            <input type="text" placeholder="All to-dos" className={inputCls} readOnly />
          </div>

          {/* Line items */}
          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 block">LINE ITEMS*</label>
            <div className="relative">
              <button onClick={() => setLineItemsOpen(v => !v)}
                className={cn("w-full flex items-center justify-between px-3 py-2.5 border rounded-lg text-sm bg-white transition-colors",
                  lineItemsOpen ? "border-blue-400 ring-1 ring-blue-400" : "border-slate-200 hover:border-slate-300")}>
                <span className="text-slate-700">{lineItems}</span>
                <ChevronDown className="w-4 h-4 text-slate-400" />
              </button>
              <AnimatePresence>
                {lineItemsOpen && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setLineItemsOpen(false)} />
                    <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.1 }}
                      className="absolute left-0 top-full mt-1 z-20 w-full bg-white rounded-xl border border-slate-100 shadow-lg py-1 max-h-48 overflow-y-auto">
                      {LINE_ITEMS_OPTIONS.map(opt => (
                        <button key={opt} onClick={() => { setLineItems(opt); setLineItemsOpen(false) }}
                          className="w-full flex items-center justify-between px-3 py-2.5 text-sm text-slate-600 hover:bg-slate-50 transition-colors">
                          {opt}{opt === lineItems && <Check className="w-3.5 h-3.5 text-blue-500" />}
                        </button>
                      ))}
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Toggles */}
          <div className="space-y-3 pt-1">
            {[
              { label: "Include non-billable time", val: includeNonBillable, set: setIncludeNonBillable },
              { label: "Include expenses",          val: includeExpenses,    set: setIncludeExpenses    },
            ].map(item => (
              <label key={item.label} className="flex items-center gap-3 cursor-pointer">
                <button type="button" role="switch" aria-checked={item.val} onClick={() => item.set(v => !v)}
                  className={cn("relative inline-flex h-5 w-9 shrink-0 rounded-full border-2 border-transparent transition-colors", item.val ? "bg-blue-500" : "bg-slate-200")}>
                  <span className={cn("inline-block h-4 w-4 rounded-full bg-white shadow-sm transform transition-transform", item.val ? "translate-x-4" : "translate-x-0")} />
                </button>
                <span className="text-sm text-slate-600">{item.label}</span>
              </label>
            ))}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <button onClick={onClose} className="px-5 py-2 text-sm text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors">Cancel</button>
            <button onClick={() => { onGenerate(); onClose() }}
              className="px-6 py-2 bg-blue-500 text-white text-sm font-semibold rounded-lg hover:bg-blue-600 transition-colors">Generate</button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}

// ─── New Invoice page ─────────────────────────────────────────────────────────

function NewInvoicePage({ onCancel }: { onCancel: () => void }) {
  const [client, setClient] = useState("")
  const [clientOpen, setClientOpen] = useState(false)
  const [issueDate, setIssueDate] = useState<Date>(new Date(2026, 2, 21))
  const [dueDate, setDueDate] = useState<Date>(new Date(2026, 3, 20))
  const [showIssue, setShowIssue] = useState(false)
  const [showDue, setShowDue] = useState(false)
  const [invoiceNum, setInvoiceNum] = useState("TV1000")
  const [poNumber, setPoNumber] = useState("")
  const [logoFile, setLogoFile] = useState<string | null>(null)
  const [logoHover, setLogoHover] = useState(false)
  const logoRef = useRef<HTMLInputElement>(null)
  const [lineItems, setLineItems] = useState<LineItem[]>([
    { id: "li1", description: "", note: "", qty: "", unitPrice: "", tax1: true, tax2: true, discount: true },
  ])
  const [notes, setNotes] = useState("")
  const [tax1, setTax1] = useState("")
  const [tax2, setTax2] = useState("")
  const [discount, setDiscount] = useState("")
  const [showGenerate, setShowGenerate] = useState(false)

  function addItem() {
    setLineItems(prev => [...prev, { id: `li${Date.now()}`, description: "", note: "", qty: "", unitPrice: "", tax1: true, tax2: true, discount: true }])
  }

  function removeItem(id: string) { setLineItems(prev => prev.filter(l => l.id !== id)) }

  function updateItem(id: string, field: keyof LineItem, val: any) {
    setLineItems(prev => prev.map(l => l.id === id ? { ...l, [field]: val } : l))
  }

  const total = lineItems.reduce((sum, l) => {
    const qty = parseFloat(l.qty) || 0
    const price = parseFloat(l.unitPrice) || 0
    return sum + qty * price
  }, 0)

  const tax1Amt = tax1 ? total * (parseFloat(tax1) / 100) : 0
  const tax2Amt = tax2 ? total * (parseFloat(tax2) / 100) : 0
  const discountAmt = discount ? total * (parseFloat(discount) / 100) : 0
  const grandTotal = total + tax1Amt + tax2Amt - discountAmt

  const inputCls = "w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400 transition-colors"
  const labelCls = "text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 block"

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-light text-slate-800">New Invoice</h1>

      {/* Top section */}
      <div className="grid grid-cols-2 gap-10 items-start">
        {/* Left: FROM + LOGO */}
        <div className="space-y-4">
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">FROM</span>
            <p className="text-sm font-semibold text-slate-700 mt-1">TVC</p>
          </div>
          <div>
            <div className="flex items-center gap-1.5 mb-1.5">
              <span className={labelCls}>LOGO</span>
              <Info className="w-3.5 h-3.5 text-slate-400 mb-1.5" />
            </div>
            <div
              onDragOver={e => { e.preventDefault(); setLogoHover(true) }}
              onDragLeave={() => setLogoHover(false)}
              onDrop={e => { e.preventDefault(); setLogoHover(false); const f = e.dataTransfer.files[0]; if (f) setLogoFile(f.name) }}
              onClick={() => logoRef.current?.click()}
              className={cn("w-64 h-40 border-2 border-dashed rounded-xl flex flex-col items-center justify-center cursor-pointer transition-colors text-center px-4",
                logoHover ? "border-blue-400 bg-blue-50" : "border-slate-200 bg-slate-50/50 hover:border-blue-300")}
            >
              <input ref={logoRef} type="file" accept="image/*" className="hidden" onChange={e => { const f = e.target.files?.[0]; if (f) setLogoFile(f.name) }} />
              {logoFile ? (
                <p className="text-sm text-blue-500 font-medium">{logoFile}</p>
              ) : (
                <p className="text-sm text-slate-400">
                  Drag and drop your image here<br />or <span className="text-blue-500">browse files</span>
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Right: client, dates, numbers */}
        <div className="space-y-4">
          {/* Client */}
          <div>
            <label className={labelCls}>CLIENT*</label>
            <div className="relative">
              <button onClick={() => setClientOpen(v => !v)}
                className={cn("w-full flex items-center justify-between px-3 py-2.5 border rounded-lg text-sm bg-white transition-colors",
                  clientOpen ? "border-blue-400 ring-1 ring-blue-400" : "border-slate-200 hover:border-slate-300")}>
                <span className={client ? "text-slate-700" : "text-slate-400"}>{client || "Select a client"}</span>
                <ChevronDown className="w-4 h-4 text-slate-400" />
              </button>
              <AnimatePresence>
                {clientOpen && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setClientOpen(false)} />
                    <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.1 }}
                      className="absolute left-0 top-full mt-1 z-20 w-full bg-white rounded-xl border border-slate-100 shadow-lg py-1">
                      {CLIENTS_LIST.slice(1).map(c => (
                        <button key={c} onClick={() => { setClient(c); setClientOpen(false) }}
                          className="w-full flex items-center justify-between px-3 py-2.5 text-sm text-slate-600 hover:bg-slate-50">
                          {c}{c === client && <Check className="w-3.5 h-3.5 text-blue-500" />}
                        </button>
                      ))}
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Dates */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>ISSUE DATE*</label>
              <div className="relative">
                <div onClick={() => { setShowIssue(v => !v); setShowDue(false) }}
                  className={cn("flex items-center justify-between px-3 py-2.5 border rounded-lg cursor-pointer hover:border-blue-400 transition-colors bg-white",
                    showIssue ? "border-blue-400 ring-1 ring-blue-400" : "border-slate-200")}>
                  <span className="text-sm text-slate-700">{fmtSingle(issueDate)}</span>
                  <Calendar className="w-5 h-5 text-blue-500 ml-2 shrink-0" />
                </div>
                <AnimatePresence>
                  {showIssue && (
                    <>
                      <div className="fixed inset-0 z-20" onClick={() => setShowIssue(false)} />
                      <SingleDatePicker value={issueDate} onChange={d => { setIssueDate(d) }} onClose={() => setShowIssue(false)} />
                    </>
                  )}
                </AnimatePresence>
              </div>
            </div>
            <div>
              <label className={labelCls}>DUE DATE</label>
              <div className="relative">
                <div onClick={() => { setShowDue(v => !v); setShowIssue(false) }}
                  className={cn("flex items-center justify-between px-3 py-2.5 border rounded-lg cursor-pointer hover:border-blue-400 transition-colors bg-white",
                    showDue ? "border-blue-400 ring-1 ring-blue-400" : "border-slate-200")}>
                  <span className="text-sm text-slate-700">{fmtSingle(dueDate)}</span>
                  <Calendar className="w-5 h-5 text-blue-500 ml-2 shrink-0" />
                </div>
                <AnimatePresence>
                  {showDue && (
                    <>
                      <div className="fixed inset-0 z-20" onClick={() => setShowDue(false)} />
                      <SingleDatePicker value={dueDate} onChange={d => setDueDate(d)} onClose={() => setShowDue(false)} />
                    </>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>

          {/* Invoice number + PO */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>INVOICE NUMBER*</label>
              <input value={invoiceNum} onChange={e => setInvoiceNum(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>PO NUMBER</label>
              <input value={poNumber} onChange={e => setPoNumber(e.target.value)} placeholder="Enter the PO number" className={inputCls} />
            </div>
          </div>
        </div>
      </div>

      {/* Line items table */}
      <div className="overflow-x-auto rounded-xl border border-slate-100">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-100">
              <th className="w-8 px-2 py-3" />
              <th className="text-left px-3 py-3 text-sm font-semibold text-slate-700 w-[28%]">Description</th>
              <th className="text-left px-3 py-3 text-sm font-semibold text-slate-700 w-[16%]">Total hours (qty)</th>
              <th className="text-left px-3 py-3 text-sm font-semibold text-slate-700 w-[14%]">Unit price</th>
              <th className="text-left px-3 py-3 text-sm font-semibold text-slate-700 w-[10%]">Amount</th>
              <th className="text-center px-3 py-3 text-sm font-semibold text-slate-700 w-[10%]">Tax 1</th>
              <th className="text-center px-3 py-3 text-sm font-semibold text-slate-700 w-[10%]">Tax 2</th>
              <th className="text-center px-3 py-3 text-sm font-semibold text-slate-700 w-[10%]">Discount</th>
              <th className="w-8 px-2 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {lineItems.map((item, idx) => {
              const amt = (parseFloat(item.qty) || 0) * (parseFloat(item.unitPrice) || 0)
              return (
                <motion.tr key={item.id} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}
                  className="group bg-slate-50/30 hover:bg-slate-50 transition-colors">
                  <td className="px-2 py-3">
                    <GripVertical className="w-4 h-4 text-slate-300 cursor-grab" />
                  </td>
                  <td className="px-3 py-3">
                    <div className="space-y-1">
                      <input value={item.description} onChange={e => updateItem(item.id, "description", e.target.value)}
                        placeholder="Description"
                        className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400 bg-white" />
                      {!item.note ? (
                        <button onClick={() => updateItem(item.id, "note", " ")} className="text-xs text-blue-500 hover:underline">Add note</button>
                      ) : (
                        <input value={item.note.trim()} onChange={e => updateItem(item.id, "note", e.target.value)}
                          placeholder="Add note"
                          className="w-full px-2.5 py-1.5 border border-slate-100 rounded-lg text-xs text-slate-500 placeholder:text-slate-300 focus:outline-none focus:border-blue-400 bg-white" />
                      )}
                    </div>
                  </td>
                  <td className="px-3 py-3">
                    <input value={item.qty} onChange={e => updateItem(item.id, "qty", e.target.value)} placeholder="Qty"
                      className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:border-blue-400 bg-white text-center" />
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex">
                      <input value={item.unitPrice} onChange={e => updateItem(item.id, "unitPrice", e.target.value)} placeholder="USD"
                        className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:border-blue-400 bg-white" />
                    </div>
                  </td>
                  <td className="px-3 py-3 text-sm text-slate-700 text-center">${amt.toFixed(2)}</td>
                  {(["tax1","tax2","discount"] as const).map(field => (
                    <td key={field} className="px-3 py-3 text-center">
                      <button type="button" role="switch" aria-checked={item[field] as boolean}
                        onClick={() => updateItem(item.id, field, !item[field])}
                        className={cn("relative inline-flex h-6 w-11 shrink-0 rounded-full border-2 border-transparent transition-colors mx-auto", (item[field] as boolean) ? "bg-blue-500" : "bg-slate-200")}>
                        {(item[field] as boolean) && <span className="absolute left-1 top-1/2 -translate-y-1/2"><Check className="w-3 h-3 text-white" /></span>}
                        <span className={cn("inline-block h-5 w-5 rounded-full bg-white shadow-sm transform transition-transform", (item[field] as boolean) ? "translate-x-5" : "translate-x-0")} />
                      </button>
                    </td>
                  ))}
                  <td className="px-2 py-3">
                    <button onClick={() => removeItem(item.id)} className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-red-50 rounded">
                      <Trash2 className="w-4 h-4 text-red-400" />
                    </button>
                  </td>
                </motion.tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Add item + Generate */}
      <div className="flex items-center gap-3">
        <button onClick={addItem}
          className="px-5 py-2.5 bg-blue-500 text-white text-sm font-semibold rounded-lg hover:bg-blue-600 transition-colors flex items-center gap-2">
          Add item
        </button>
        <div className="relative flex items-center gap-1.5">
          <button onClick={() => setShowGenerate(true)} className="px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100 rounded-lg transition-colors">
            Generate line items
          </button>
          <div className="group relative">
            <Info className="w-4 h-4 text-slate-400 cursor-default" />
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-52 bg-slate-700 text-white text-xs rounded-lg px-3 py-2 text-center leading-relaxed opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
              Generate invoice line items from time tracked in Hubstaff.
            </div>
          </div>
        </div>
      </div>

      {/* Notes + Summary */}
      <div className="grid grid-cols-2 gap-10 items-start">
        <div>
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 block">NOTES (SHOWN ON INVOICES)</label>
          <textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="Enter notes to client" rows={5}
            className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm text-slate-700 placeholder:text-slate-400 resize-y focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400 transition-colors" />
        </div>

        <div className="space-y-0 border border-slate-100 rounded-xl overflow-hidden">
          {[
            { label: "Total", value: `$${total.toFixed(2)}`, bold: false },
          ].map(row => (
            <div key={row.label} className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100">
              <span className="text-sm font-semibold text-slate-700">{row.label}</span>
              <span className="text-sm text-slate-700">{row.value}</span>
            </div>
          ))}
          <div className="flex items-center justify-between px-5 py-3 border-b border-slate-100">
            <span className="text-sm font-semibold text-slate-700">Tax 1</span>
            <input value={tax1} onChange={e => setTax1(e.target.value)} placeholder="Enter tax %" type="number" min={0}
              className="w-36 px-3 py-1.5 border border-slate-200 rounded-lg text-sm text-right focus:outline-none focus:border-blue-400 transition-colors" />
          </div>
          <div className="flex items-center justify-between px-5 py-3 border-b border-slate-100">
            <span className="text-sm font-semibold text-slate-700">Tax 2</span>
            <input value={tax2} onChange={e => setTax2(e.target.value)} placeholder="Enter tax %" type="number" min={0}
              className="w-36 px-3 py-1.5 border border-slate-200 rounded-lg text-sm text-right focus:outline-none focus:border-blue-400 transition-colors" />
          </div>
          <div className="flex items-center justify-between px-5 py-3 border-b border-slate-100">
            <span className="text-sm font-semibold text-slate-700">Discount</span>
            <input value={discount} onChange={e => setDiscount(e.target.value)} placeholder="Enter discount %" type="number" min={0}
              className="w-36 px-3 py-1.5 border border-slate-200 rounded-lg text-sm text-right focus:outline-none focus:border-blue-400 transition-colors" />
          </div>
          <div className="flex items-center justify-between px-5 py-4 bg-slate-50/50">
            <span className="text-base font-bold text-slate-800">Grand total</span>
            <span className="text-base font-bold text-slate-800">${grandTotal.toFixed(2)}</span>
          </div>
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
        <button onClick={onCancel} className="px-5 py-2.5 text-sm font-medium text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors">Cancel</button>
        <button className="px-6 py-2.5 text-sm font-semibold text-white rounded-lg transition-colors" style={{ background: "linear-gradient(90deg,#22b573,#26a69a)" }}>Save as draft</button>
        <button className="px-6 py-2.5 text-sm font-semibold text-white bg-blue-500 rounded-lg hover:bg-blue-600 transition-colors">Save and send</button>
      </div>

      {/* Generate modal */}
      <AnimatePresence>
        {showGenerate && <GenerateLineItemsModal onClose={() => setShowGenerate(false)} onGenerate={() => {}} />}
      </AnimatePresence>
    </div>
  )
}

// ─── Invoice List ─────────────────────────────────────────────────────────────

function InvoiceList({ invoices, onNew }: { invoices: Invoice[]; onNew: () => void }) {
  const [dateLabel, setDateLabel] = useState("All Dates")
  const [showDate, setShowDate] = useState(false)
  const [clientFilter, setClientFilter] = useState("")
  const [status, setStatus] = useState<InvoiceStatus | "All">("Open")
  const { query: search, setQuery: setSearch } = usePageSearch()
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [exportOpen, setExportOpen] = useState(false)

  const filtered = useMemo(() => invoices.filter(inv => {
    if (status !== "All" && inv.status !== status) return false
    if (clientFilter && !inv.client.toLowerCase().includes(clientFilter.toLowerCase())) return false
    if (search && !inv.number.toLowerCase().includes(search.toLowerCase()) && !inv.client.toLowerCase().includes(search.toLowerCase())) return false
    return true
  }), [invoices, status, clientFilter, search])

  const outstanding = filtered.filter(i => i.status !== "Closed").reduce((s, i) => s + parseFloat(i.total.replace(/[$,]/g,"")), 0)
  const paid        = filtered.filter(i => i.status === "Closed").reduce((s, i) => s + parseFloat(i.paid.replace(/[$,]/g,"")), 0)
  const allSel      = filtered.length > 0 && filtered.every(i => selected.has(i.id))

  return (
    <div className="space-y-5">
      {/* Top filter row */}
      <div className="flex items-start justify-between">
        <div className="relative">
          <div onClick={() => setShowDate(v => !v)}
            className={cn("flex items-center justify-between gap-3 px-4 py-2.5 border rounded-lg cursor-pointer hover:border-blue-300 transition-colors bg-white w-72",
              showDate ? "border-blue-400 ring-1 ring-blue-400" : "border-slate-200")}>
            <span className="text-sm text-slate-500">{dateLabel}</span>
            <Calendar className="w-5 h-5 text-blue-500 shrink-0" />
          </div>
          <AnimatePresence>
            {showDate && (
              <>
                <div className="fixed inset-0 z-20" onClick={() => setShowDate(false)} />
                <DualDatePicker onApply={l => { setDateLabel(l); setShowDate(false) }} onCancel={() => setShowDate(false)} />
              </>
            )}
          </AnimatePresence>
        </div>

        {/* Outstanding / Paid */}
        <div className="flex items-start gap-8 text-right">
          <div>
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">OUTSTANDING</div>
            <div className="text-xl font-bold text-slate-800">${outstanding.toLocaleString("en-US",{minimumFractionDigits:2})}</div>
          </div>
          <div>
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">PAID</div>
            <div className="text-xl font-bold text-emerald-500">${paid.toLocaleString("en-US",{minimumFractionDigits:2})}</div>
          </div>
        </div>
      </div>

      {/* Filter row 2 */}
      <div className="flex items-end gap-4">
        <div className="flex-1 max-w-xs">
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Clients</label>
          <input value={clientFilter} onChange={e => setClientFilter(e.target.value)} placeholder="All Clients"
            className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400 transition-colors" />
        </div>
        <div className="flex-1 max-w-xs">
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Status</label>
          <StatusDropdown value={status} onChange={setStatus} />
        </div>
        <button onClick={() => {}} className="px-6 py-2.5 text-sm font-semibold text-white rounded-lg shrink-0" style={{ background: "linear-gradient(90deg,#22b573,#26a69a)" }}>
          Apply
        </button>
      </div>

      {/* Search row */}
      <div className="flex items-center justify-between">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search invoices"
            className="w-64 pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-blue-400/20 focus:border-blue-400 transition-colors" />
        </div>
        <div className="flex items-center gap-2">
          <button onClick={onNew} className="px-5 py-2.5 bg-blue-500 text-white text-sm font-semibold rounded-lg hover:bg-blue-600 transition-colors">New invoice</button>
          <div className="relative">
            <button onClick={() => setExportOpen(v => !v)}
              className="flex items-center gap-1.5 px-4 py-2.5 border border-slate-200 rounded-lg text-sm text-blue-500 hover:bg-blue-50 transition-colors font-medium">
              Export <ChevronDown className="w-4 h-4" />
            </button>
            <AnimatePresence>
              {exportOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setExportOpen(false)} />
                  <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.1 }}
                    className="absolute right-0 top-10 z-20 bg-white rounded-xl border border-slate-100 shadow-lg py-1 w-36">
                    {["CSV","PDF","Excel"].map(f => (
                      <button key={f} onClick={() => setExportOpen(false)} className="w-full text-left px-3 py-2 text-sm text-slate-600 hover:bg-slate-50">{f}</button>
                    ))}
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Table */}
      <div>
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-200">
              <th className="w-10 pb-3">
                <input type="checkbox" checked={allSel} onChange={() => allSel ? setSelected(new Set()) : setSelected(new Set(filtered.map(i => i.id)))}
                  className="w-4 h-4 rounded border-slate-300 accent-blue-500 cursor-pointer" />
              </th>
              {["Invoice","Client","Issue date","Days old","Total","Paid","Status"].map(h => (
                <th key={h} className="text-left pb-3 text-sm font-semibold text-slate-700 pr-4">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.length === 0 ? (
              <tr><td colSpan={8} className="py-8 text-sm text-slate-400">{filtered.length === 0 ? `${filtered.length} invoices` : ""}</td></tr>
            ) : filtered.map((inv, i) => (
              <motion.tr key={inv.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }}
                className={cn("hover:bg-slate-50/60 transition-colors cursor-pointer", selected.has(inv.id) && "bg-blue-50/40")}>
                <td className="py-3.5 pr-2">
                  <input type="checkbox" checked={selected.has(inv.id)} onChange={() => setSelected(prev => { const s = new Set(prev); s.has(inv.id) ? s.delete(inv.id) : s.add(inv.id); return s })}
                    className="w-4 h-4 rounded border-slate-300 accent-blue-500 cursor-pointer" />
                </td>
                <td className="py-3.5 pr-4 text-sm font-medium text-blue-500 hover:underline">{inv.number}</td>
                <td className="py-3.5 pr-4 text-sm text-slate-600">{inv.client}</td>
                <td className="py-3.5 pr-4 text-sm text-slate-600 whitespace-nowrap">{inv.issueDate}</td>
                <td className="py-3.5 pr-4 text-sm text-slate-600">{inv.daysOld}</td>
                <td className="py-3.5 pr-4 text-sm font-semibold text-slate-700">{inv.total}</td>
                <td className="py-3.5 pr-4 text-sm text-slate-600">{inv.paid}</td>
                <td className="py-3.5">
                  <span className={cn("px-2.5 py-1 rounded-full text-xs font-semibold", STATUS_CFG[inv.status].bg, STATUS_CFG[inv.status].text)}>
                    {inv.status}
                  </span>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <p className="text-sm text-slate-400 mt-2">0 invoices</p>
        )}
      </div>
    </div>
  )
}

// ─── Main export ──────────────────────────────────────────────────────────────

export function InvoicesPage() {
  const [tab, setTab]   = useState<InvoiceTab>("clients")
  const [view, setView] = useState<InvoiceView>("list")

  const clientInvoices = CLIENT_INVOICES
  const teamInvoices: Invoice[] = []

  const counts = { clients: clientInvoices.length, team: teamInvoices.length }

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-[1300px] mx-auto px-8 py-8 space-y-6">

        {/* Header */}
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-light text-slate-800">Invoices</h1>
          <button className="flex items-center gap-1.5 text-sm text-blue-500 font-medium hover:text-blue-600 transition-colors">
            <Settings className="w-4 h-4" />Settings
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-200 gap-6">
          {([["clients","CLIENTS"], ["team","TEAM"]] as const).map(([key, label]) => (
            <button key={key} onClick={() => { setTab(key); setView("list") }}
              className={cn("pb-3 text-sm font-semibold border-b-2 transition-colors",
                tab === key ? "border-blue-500 text-blue-500" : "border-transparent text-slate-400 hover:text-slate-600")}>
              {label} ({counts[key]})
            </button>
          ))}
        </div>

        {/* Content */}
        <AnimatePresence mode="wait">
          <motion.div key={view} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
            {view === "list" ? (
              <InvoiceList
                invoices={tab === "clients" ? clientInvoices : teamInvoices}
                onNew={() => setView("new")}
              />
            ) : (
              <NewInvoicePage onCancel={() => setView("list")} />
            )}
          </motion.div>
        </AnimatePresence>

      </div>
    </div>
  )
}

