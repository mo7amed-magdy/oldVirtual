"use client"

import { useState, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { X, Search, Info, Plus, Check, ChevronLeft, ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"
import { useTheme } from "@/components/theme-context"

// ─── shared data ──────────────────────────────────────────────────────────────

const MEMBERS = [
  { id: 1, name: "Bella Jeffery", initials: "BJ", color: "bg-sky-400" },
  { id: 2, name: "Joe Abraham",   initials: "JA", color: "bg-violet-500" },
  { id: 3, name: "Mahmoud Emad",  initials: "ME", color: "bg-sky-400" },
  { id: 4, name: "Mazen Salah",   initials: "MS", color: "bg-sky-400" },
]

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]

const TABS = [
  { k: "custom",       l: "Custom Fields"    },
  { k: "worklimits",   l: "Work Time Limits" },
  { k: "payments",     l: "Payments"         },
  { k: "achievements", l: "Achievements"     },
]

const PAGE_SIZE = 5

// ─── shared primitives ────────────────────────────────────────────────────────

function Tooltip({ text, children }: { text: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null)
  const show = () => {
    if (!ref.current) return
    const r = ref.current.getBoundingClientRect()
    setPos({ top: r.top - 8, left: r.left + r.width / 2 })
  }
  return (
    <div ref={ref} className="relative inline-flex items-center" onMouseEnter={show} onMouseLeave={() => setPos(null)}>
      {children}
      {pos && (
        <div style={{ position: "fixed", top: pos.top, left: pos.left, transform: "translate(-50%,-100%)", zIndex: 9999, pointerEvents: "none" }}
          className="w-56 bg-slate-800 text-white text-xs rounded-lg px-3 py-2 shadow-lg text-center">
          {text}
          <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 border-4 border-transparent border-t-slate-800" />
        </div>
      )}
    </div>
  )
}

function SectionLabel({ label, info, isDark }: { label: string; info?: string; isDark: boolean }) {
  return (
    <div className="flex items-center gap-1.5 mb-1">
      <span className={cn("text-[11px] font-bold tracking-widest uppercase", isDark ? "text-white/40" : "text-slate-500")}>{label}</span>
      {info && <Tooltip text={info}><Info className={cn("w-3.5 h-3.5 cursor-help", isDark ? "text-white/30" : "text-slate-400")} /></Tooltip>}
    </div>
  )
}

function BluToggle({ checked, onChange }: { checked: boolean; onChange: () => void }) {
  return (
    <button onClick={onChange}
      className={cn("relative w-10 h-5 rounded-full border-2 flex items-center px-0.5 transition-colors shrink-0",
        checked ? "bg-blue-500 border-blue-500" : "border-slate-300 bg-slate-100"
      )}>
      {!checked && <X className="w-2.5 h-2.5 text-slate-400 mx-auto" />}
      <div className={cn("absolute w-3.5 h-3.5 rounded-full bg-white shadow transition-transform flex items-center justify-center",
        checked ? "translate-x-5" : "translate-x-0"
      )}>
        {checked && <Check className="w-2.5 h-2.5 text-blue-500" />}
      </div>
    </button>
  )
}

function MemberAvatar({ m }: { m: typeof MEMBERS[0] }) {
  return (
    <div className={cn("w-8 h-8 text-xs rounded-full flex items-center justify-center text-white font-bold shrink-0", m.color)}>
      {m.initials}
    </div>
  )
}

function NumberInput({ value, onChange, placeholder, isDark }: { value: string; onChange: (v: string) => void; placeholder?: string; isDark: boolean }) {
  return (
    <input type="number" value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder ?? ""}
      className={cn("w-20 px-3 py-1.5 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-colors",
        isDark ? "bg-[#1a2235] border-white/10 text-white placeholder:text-white/20" : "bg-white border-slate-200 text-slate-700 placeholder:text-slate-300"
      )} />
  )
}

function UnitBadge({ label, isDark }: { label: string; isDark: boolean }) {
  return (
    <span className={cn("px-3 py-1.5 text-sm font-medium border rounded-lg", isDark ? "bg-white/5 border-white/10 text-white/50" : "bg-slate-50 border-slate-200 text-slate-500")}>
      {label}
    </span>
  )
}

function SearchInput({ placeholder, value, onChange, isDark }: { placeholder: string; value: string; onChange: (v: string) => void; isDark: boolean }) {
  return (
    <div className={cn("flex items-center gap-2 px-3 py-2 border rounded-full text-sm", isDark ? "bg-[#1a2235] border-white/10 text-white" : "bg-white border-slate-200 text-slate-600")}>
      <Search className="w-3.5 h-3.5 shrink-0 opacity-40" />
      <input value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} className="bg-transparent outline-none placeholder:opacity-40 w-36 text-sm" />
    </div>
  )
}

// Pagination footer — shown only when total > PAGE_SIZE
function Paginator({ page, total, onPage, isDark }: { page: number; total: number; onPage: (p: number) => void; isDark: boolean }) {
  const pages = Math.ceil(total / PAGE_SIZE)
  if (pages <= 1) return (
    <div className={cn("px-4 py-2.5 text-xs border-t", isDark ? "border-white/5 text-white/30" : "border-slate-100 text-slate-400")}>
      Showing {total} of {total} members
    </div>
  )
  const start = page * PAGE_SIZE + 1
  const end   = Math.min((page + 1) * PAGE_SIZE, total)
  return (
    <div className={cn("flex items-center justify-between px-4 py-2.5 border-t text-xs", isDark ? "border-white/5 text-white/30" : "border-slate-100 text-slate-400")}>
      <span>Showing {start}–{end} of {total} members</span>
      <div className="flex items-center gap-1">
        <button onClick={() => onPage(page - 1)} disabled={page === 0}
          className={cn("p-1 rounded transition-colors disabled:opacity-30", isDark ? "hover:bg-white/10" : "hover:bg-slate-100")}>
          <ChevronLeft className="w-4 h-4" />
        </button>
        {Array.from({ length: pages }, (_, i) => (
          <button key={i} onClick={() => onPage(i)}
            className={cn("w-6 h-6 rounded text-xs font-medium transition-colors",
              i === page
                ? "bg-blue-500 text-white"
                : isDark ? "hover:bg-white/10 text-white/50" : "hover:bg-slate-100 text-slate-500"
            )}>
            {i + 1}
          </button>
        ))}
        <button onClick={() => onPage(page + 1)} disabled={page === pages - 1}
          className={cn("p-1 rounded transition-colors disabled:opacity-30", isDark ? "hover:bg-white/10" : "hover:bg-slate-100")}>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}

// ─── Sub-nav layout ───────────────────────────────────────────────────────────

function SubNavLayout({ items, active, onChange, isDark, children }: {
  items: { k: string; l: string }[]
  active: string; onChange: (k: string) => void
  isDark: boolean; children: React.ReactNode
}) {
  return (
    <div className="flex flex-col md:flex-row w-full gap-0">
      <div className={cn("w-full md:w-48 md:border-r py-2 md:pr-4 space-y-0.5 shrink-0", isDark ? "border-white/5" : "border-slate-100")}>
        {items.map(i => (
          <button key={i.k} onClick={() => onChange(i.k)}
            className={cn("w-full text-left text-sm py-2 px-3 transition-colors",
              active === i.k
                ? "text-blue-500 font-semibold border-l-2 border-blue-500"
                : isDark ? "text-white/40 hover:text-white/70" : "text-slate-500 hover:text-slate-700"
            )}>
            {i.l}
          </button>
        ))}
      </div>
      <div className="flex-1 md:pl-8 py-2">
        <AnimatePresence mode="wait">
          <motion.div key={active} initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
            {children}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}

// ─── TAB 1: Custom Fields ─────────────────────────────────────────────────────

function AddCustomFieldModal({ isDark, onClose }: { isDark: boolean; onClose: () => void }) {
  const [title, setTitle] = useState("")
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={onClose}>
      <div onClick={e => e.stopPropagation()} className={cn("w-full max-w-md rounded-2xl shadow-2xl p-7 space-y-5", isDark ? "bg-[#151b2d] border border-white/10" : "bg-white")}>
        <div className="flex items-start justify-between">
          <div>
            <h2 className={cn("text-lg font-bold", isDark ? "text-white" : "text-slate-800")}>Add custom field</h2>
            <p className={cn("text-sm mt-1", isDark ? "text-white/40" : "text-slate-500")}>This field will be added to all member profiles and can be viewed in reports.</p>
          </div>
          <button onClick={onClose}><X className={cn("w-5 h-5 mt-1", isDark ? "text-white/40" : "text-slate-400")} /></button>
        </div>
        <div>
          <SectionLabel label="Field Title *" isDark={isDark} />
          <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Field title"
            className={cn("w-full px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-colors",
              isDark ? "bg-[#1a2235] border-white/10 text-white placeholder:text-white/20" : "bg-white border-slate-200 text-slate-700 placeholder:text-slate-300"
            )} />
        </div>
        <div className={cn("flex items-start gap-3 p-4 rounded-xl", isDark ? "bg-white/5 border border-white/10" : "bg-slate-50 border border-slate-100")}>
          <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center shrink-0">
            <span className="text-white text-xs font-bold">H</span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className={cn("text-sm font-bold", isDark ? "text-white" : "text-slate-800")}>Hubstaff People</span>
              <span className="px-1.5 py-0.5 text-[9px] font-bold tracking-wider uppercase bg-blue-500 text-white rounded">BETA</span>
            </div>
            <p className={cn("text-xs mt-0.5", isDark ? "text-white/40" : "text-slate-500")}>Try custom fields for free while the Hubstaff People add-on is in free BETA</p>
          </div>
        </div>
        <div className="flex justify-end gap-3">
          <button onClick={onClose} className={cn("px-5 py-2 text-sm font-medium border rounded-lg transition-colors", isDark ? "border-white/10 text-white/60 hover:bg-white/5" : "border-slate-200 text-slate-600 hover:bg-slate-50")}>Cancel</button>
          <button className="px-5 py-2 text-sm font-semibold bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors">Save</button>
        </div>
      </div>
    </div>
  )
}

function ProfileFields({ isDark }: { isDark: boolean }) {
  const [modal, setModal] = useState(false)
  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between">
        <div>
          <SectionLabel label="Member Profiles" isDark={isDark} />
          <p className={cn("text-sm", isDark ? "text-white/40" : "text-slate-500")}>Add or edit custom fields that appear on member profiles</p>
        </div>
        <button onClick={() => setModal(true)} className="flex items-center gap-1.5 px-4 py-2 text-sm font-semibold bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors shrink-0">
          <Plus className="w-4 h-4" /> Add custom field
        </button>
      </div>
      <div className={cn("border rounded-xl overflow-hidden", isDark ? "border-white/5" : "border-slate-100")}>
        <div className={cn("grid px-4 py-3 text-sm font-semibold", isDark ? "text-white/70" : "text-slate-700")}
          style={{ gridTemplateColumns: "1fr 1fr 1fr" }}>
          <span>Field</span><span>Created by</span><span>Created on</span>
        </div>
        <div className={cn("border-t", isDark ? "border-white/5" : "border-slate-100")}>
          <div className="flex flex-col items-center py-14 gap-3">
            <div className={cn("w-16 h-16 rounded-full flex items-center justify-center", isDark ? "bg-white/5" : "bg-slate-100")}>
              <div className={cn("w-8 h-5 rounded border-2", isDark ? "border-white/20" : "border-slate-300")} />
            </div>
            <p className={cn("text-base font-bold", isDark ? "text-white/60" : "text-slate-700")}>Add custom profile fields</p>
            <p className={cn("text-sm text-center", isDark ? "text-white/30" : "text-slate-400")}>Create new fields to add to member profiles</p>
          </div>
        </div>
      </div>
      {modal && <AddCustomFieldModal isDark={isDark} onClose={() => setModal(false)} />}
    </div>
  )
}

function EmailNotifications({ isDark }: { isDark: boolean }) {
  const [allowed, setAllowed] = useState(false)
  return (
    <div className="space-y-5">
      <div className={cn("flex items-center justify-between p-4 rounded-xl border", isDark ? "bg-blue-500/10 border-blue-500/20" : "bg-blue-50 border-blue-100")}>
        <div className="flex items-center gap-2">
          <div className={cn("w-6 h-6 rounded-full flex items-center justify-center", isDark ? "bg-blue-500/20" : "bg-blue-100")}>
            <span className="text-blue-500 text-xs">🔒</span>
          </div>
          <span className={cn("text-sm", isDark ? "text-blue-300" : "text-blue-700")}>This feature can be purchased by upgrading to the Enterprise plan.</span>
        </div>
        <button className="px-4 py-1.5 text-sm font-semibold bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors shrink-0">View plans & add-ons</button>
      </div>
      <div>
        <SectionLabel label="Email Notifications" isDark={isDark} />
        <p className={cn("text-sm mb-1", isDark ? "text-white/40" : "text-slate-500")}>
          When creating new accounts, this sets whether the members will receive ANY email communication from Hubstaff. This includes notifications about their own work as well as anyone they might manage.
        </p>
        <p className={cn("text-sm mb-4", isDark ? "text-white/40" : "text-slate-500")}>
          This setting can be altered when creating the accounts or individually overridden afterwards in the table below.
        </p>
        <SectionLabel label="Default" info="Global default for all new members" isDark={isDark} />
        <label className="flex items-center gap-3 cursor-pointer">
          <BluToggle checked={allowed} onChange={() => setAllowed(p => !p)} />
          <span className={cn("text-sm", isDark ? "text-white/70" : "text-slate-700")}>Allow members to receive Hubstaff emails</span>
        </label>
      </div>
    </div>
  )
}

const CUSTOM_SUBNAV = [
  { k: "profile", l: "Profile fields"      },
  { k: "email",   l: "Email notifications" },
]

function CustomFields({ isDark }: { isDark: boolean }) {
  const [sub, setSub] = useState("profile")
  return (
    <SubNavLayout items={CUSTOM_SUBNAV} active={sub} onChange={setSub} isDark={isDark}>
      {sub === "profile" && <ProfileFields isDark={isDark} />}
      {sub === "email"   && <EmailNotifications isDark={isDark} />}
    </SubNavLayout>
  )
}

// ─── TAB 2: Work Time Limits ──────────────────────────────────────────────────
// Whole tab scrolls naturally. Table uses prev/next pagination instead of inner scroll.

function WorkTimeLimits({ isDark }: { isDark: boolean }) {
  const [activeDays, setActiveDays] = useState(["Mon", "Tue", "Wed", "Thu", "Fri"])
  const [disableSpecific, setDisableSpecific] = useState(false)
  const [expectedHrs, setExpectedHrs] = useState("40")
  const [weeklyLimit, setWeeklyLimit] = useState("")
  const [dailyLimit, setDailyLimit] = useState("")
  const [page, setPage] = useState(0)
  const [memberSettings, setMemberSettings] = useState(
    MEMBERS.map(m => ({ id: m.id, expectedHrs: m.id === 1 || m.id === 4 ? "40" : "", weeklyLimit: "", dailyLimit: "" }))
  )

  const toggleDay = (d: string) =>
    setActiveDays(p => p.includes(d) ? p.filter(x => x !== d) : [...p, d])

  const expectedDaysLabel = () => {
    const wkdays = ["Mon", "Tue", "Wed", "Thu", "Fri"]
    if (activeDays.length === 5 && wkdays.every(d => activeDays.includes(d))) return "Mon - Fri"
    return activeDays.join(", ") || "None"
  }

  const pageSlice = memberSettings.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE)

  return (
    <div className="space-y-8">
      {/* header row with save/cancel at top-right */}
      <div className="flex items-center justify-between">
        <h3 className={cn("text-lg font-bold", isDark ? "text-white" : "text-slate-800")}>Default settings</h3>
        <div className="flex items-center gap-2">
          <button className={cn("px-4 py-1.5 text-sm font-medium transition-colors", isDark ? "text-white/50 hover:text-white/80" : "text-slate-500 hover:text-slate-700")}>Cancel</button>
          <button className="px-4 py-1.5 text-sm font-semibold bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors">Save</button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        <div className="space-y-3">
          <SectionLabel label="Weekly Work Days" isDark={isDark} />
          <p className={cn("text-sm", isDark ? "text-white/40" : "text-slate-500")}>
            Set the week days members are expected to work. You can also set which days members are not allowed to track time.
          </p>
          <p className={cn("text-sm", isDark ? "text-white/60" : "text-slate-600")}>
            Expected work days: <strong>{expectedDaysLabel()}</strong>
          </p>
          <div className="flex gap-2 flex-wrap">
            {DAYS.map(d => (
              <button key={d} onClick={() => toggleDay(d)}
                className={cn("w-12 h-12 rounded-full text-sm font-semibold transition-colors",
                  activeDays.includes(d)
                    ? "bg-blue-500 text-white"
                    : isDark ? "bg-white/5 text-white/50 hover:bg-white/10" : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                )}>
                {d}
              </button>
            ))}
          </div>
          <label className="flex items-center gap-3 cursor-pointer mt-2">
            <BluToggle checked={disableSpecific} onChange={() => setDisableSpecific(p => !p)} />
            <span className={cn("text-sm", isDark ? "text-white/70" : "text-slate-700")}>Disable time tracking on specific days</span>
          </label>
        </div>

        <div className="space-y-5">
          <div>
            <SectionLabel label="Expected Weekly Work Hours" isDark={isDark} />
            <p className={cn("text-sm mb-2", isDark ? "text-white/40" : "text-slate-500")}>Set the hours members are expected to work weekly</p>
            <div className="flex items-center gap-2">
              <NumberInput value={expectedHrs} onChange={setExpectedHrs} isDark={isDark} />
              <UnitBadge label="hrs/wk" isDark={isDark} />
            </div>
            <button className="mt-1 text-sm text-blue-500 hover:underline">Remove</button>
          </div>
          <div>
            <SectionLabel label="Weekly Limit" isDark={isDark} />
            <p className={cn("text-sm mb-2", isDark ? "text-white/40" : "text-slate-500")}>Set the hours members are allowed to work weekly</p>
            <div className="flex items-center gap-2">
              <NumberInput value={weeklyLimit} onChange={setWeeklyLimit} placeholder="No weekly limit" isDark={isDark} />
              <UnitBadge label="hrs/wk" isDark={isDark} />
            </div>
          </div>
          <div>
            <SectionLabel label="Daily Limit" isDark={isDark} />
            <p className={cn("text-sm mb-2", isDark ? "text-white/40" : "text-slate-500")}>Set the hours members are allowed to work daily</p>
            <div className="flex items-center gap-2">
              <NumberInput value={dailyLimit} onChange={setDailyLimit} placeholder="No daily limit" isDark={isDark} />
              <UnitBadge label="hrs/day" isDark={isDark} />
            </div>
          </div>
        </div>
      </div>

      {/* individual settings — paginated, no inner scroll */}
      <div className={cn("border-t pt-6", isDark ? "border-white/5" : "border-slate-100")}>
        <h3 className={cn("text-base font-bold mb-1", isDark ? "text-white" : "text-slate-800")}>Individual settings</h3>
        <p className={cn("text-sm mb-4", isDark ? "text-white/40" : "text-slate-500")}>Override the organization default for specific members</p>
        <div className={cn("border rounded-xl overflow-hidden", isDark ? "border-white/5" : "border-slate-100")}>
          <div className={cn("grid items-center px-4 py-3 text-sm font-semibold gap-4", isDark ? "bg-white/5 text-white/50" : "bg-slate-50 text-slate-600")}
            style={{ gridTemplateColumns: "1fr 2fr 1fr 1fr 1fr" }}>
            <span>Name</span>
            <span>Weekly work days</span>
            <span>Expected work hours</span>
            <span>Weekly limit</span>
            <span>Daily limit</span>
          </div>
          {pageSlice.map((ms, i) => {
            const m = MEMBERS.find(x => x.id === ms.id)!
            const globalIdx = memberSettings.findIndex(x => x.id === ms.id)
            const setMs = (field: string, val: string) =>
              setMemberSettings(prev => prev.map((p, j) => j !== globalIdx ? p : { ...p, [field]: val }))
            return (
              <div key={ms.id} className={cn("grid items-center px-4 py-4 gap-4", i < pageSlice.length - 1 && (isDark ? "border-b border-white/5" : "border-b border-slate-100"))}
                style={{ gridTemplateColumns: "1fr 2fr 1fr 1fr 1fr" }}>
                <div className="flex items-center gap-2">
                  <MemberAvatar m={m} />
                  <span className={cn("text-sm font-medium", isDark ? "text-white/80" : "text-slate-700")}>{m.name}</span>
                </div>
                <div className={cn("text-sm", isDark ? "text-white/50" : "text-slate-500")}>
                  <div>Expected work days: <strong className={isDark ? "text-white/70" : "text-slate-700"}>Mon - Fri</strong></div>
                  <div>Not allowed to track on: <strong className={isDark ? "text-white/70" : "text-slate-700"}>-</strong></div>
                </div>
                <div className="flex items-center gap-1">
                  <NumberInput value={ms.expectedHrs} onChange={v => setMs("expectedHrs", v)} isDark={isDark} />
                  <UnitBadge label="wk" isDark={isDark} />
                </div>
                <div className="flex items-center gap-1">
                  <NumberInput value={ms.weeklyLimit} onChange={v => setMs("weeklyLimit", v)} isDark={isDark} />
                  <UnitBadge label="wk" isDark={isDark} />
                </div>
                <div className="flex items-center gap-1">
                  <NumberInput value={ms.dailyLimit} onChange={v => setMs("dailyLimit", v)} isDark={isDark} />
                  <UnitBadge label="day" isDark={isDark} />
                </div>
              </div>
            )
          })}
          <Paginator page={page} total={memberSettings.length} onPage={setPage} isDark={isDark} />
        </div>
      </div>
    </div>
  )
}

// ─── TAB 3: Payments ─────────────────────────────────────────────────────────
// Save/Cancel is at top-right — no need to scroll to reach it.

function Payments({ isDark, onNavigate }: { isDark: boolean; onNavigate: (id: string) => void }) {
  const [processMode, setProcessMode] = useState<"Manually" | "Automatically">("Manually")
  const [delayDays, setDelayDays] = useState("0")
  const [proofOn, setProofOn] = useState(true)

  return (
    <div className="space-y-8 max-w-xl">
      {/* top-right save/cancel */}
      <div className="flex items-center justify-between">
        <h3 className={cn("text-lg font-bold", isDark ? "text-white" : "text-slate-800")}>Payment Settings</h3>
        <div className="flex items-center gap-2">
          <button className={cn("px-4 py-1.5 text-sm font-medium transition-colors", isDark ? "text-white/50 hover:text-white/80" : "text-slate-500 hover:text-slate-700")}>Cancel</button>
          <button className="px-4 py-1.5 text-sm font-semibold bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors">Save</button>
        </div>
      </div>

      <div>
        <h3 className={cn("text-base font-bold mb-1 flex items-center gap-1.5", isDark ? "text-white" : "text-slate-800")}>
          Process Payments
          <Tooltip text="Choose how payments are sent to members">
            <Info className="w-4 h-4 text-blue-400 cursor-help" />
          </Tooltip>
        </h3>
        <p className={cn("text-sm mb-3", isDark ? "text-white/40" : "text-slate-500")}>Choose whether you want to manually send payments or have them automatically processed.</p>
        <div className={cn("inline-flex rounded-full border p-0.5", isDark ? "border-white/10 bg-white/5" : "border-slate-200 bg-slate-50")}>
          {(["Manually", "Automatically"] as const).map(opt => (
            <button key={opt} onClick={() => setProcessMode(opt)}
              className={cn("px-5 py-1.5 text-sm font-medium rounded-full transition-colors",
                processMode === opt
                  ? isDark ? "bg-white/10 text-white" : "bg-white text-slate-800 shadow-sm"
                  : isDark ? "text-white/40 hover:text-white/60" : "text-slate-500 hover:text-slate-700"
              )}>
              {opt}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className={cn("text-base font-bold mb-1 flex items-center gap-1.5", isDark ? "text-white" : "text-slate-800")}>
          Delay payroll
          <Tooltip text="Set a delay before payments are processed">
            <Info className="w-4 h-4 text-blue-400 cursor-help" />
          </Tooltip>
        </h3>
        <p className={cn("text-sm mb-3", isDark ? "text-white/40" : "text-slate-500")}>Set a payroll delay so that all payments can be made at one time</p>
        <SectionLabel label="Send Payments After" info="Number of days to delay after the pay period ends" isDark={isDark} />
        <div className="flex items-center gap-2">
          <NumberInput value={delayDays} onChange={setDelayDays} isDark={isDark} />
          <UnitBadge label="days" isDark={isDark} />
        </div>
      </div>

      <div>
        <h3 className={cn("text-base font-bold mb-1 flex items-center gap-2", isDark ? "text-white" : "text-slate-800")}>
          Proof of Payment PDF
          <span className={cn("px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase rounded-full", isDark ? "bg-white/10 text-white/60" : "bg-slate-200 text-slate-600")}>New</span>
          <Tooltip text="Members receive a PDF with payment details">
            <Info className="w-4 h-4 text-blue-400 cursor-help" />
          </Tooltip>
        </h3>
        <p className={cn("text-sm mb-3", isDark ? "text-white/40" : "text-slate-500")}>
          Choose whether you want members paid through payroll integrations (Wise, PayPal or Payoneer) to receive emails with PDF attachments (amounts listed in organization currency).
        </p>
        <div className={cn("inline-flex rounded-full border p-0.5 mb-4", isDark ? "border-white/10 bg-white/5" : "border-slate-200 bg-slate-50")}>
          {(["Off", "On"] as const).map(opt => (
            <button key={opt} onClick={() => setProofOn(opt === "On")}
              className={cn("px-6 py-1.5 text-sm font-medium rounded-full transition-colors",
                (proofOn ? opt === "On" : opt === "Off")
                  ? isDark ? "bg-white/10 text-white" : "bg-white text-slate-800 shadow-sm"
                  : isDark ? "text-white/40 hover:text-white/60" : "text-slate-500 hover:text-slate-700"
              )}>
              {opt}
            </button>
          ))}
        </div>
        {proofOn && (
          <div className={cn("p-4 rounded-xl border text-sm space-y-1", isDark ? "bg-blue-500/10 border-blue-500/20 text-blue-300" : "bg-blue-50 border-blue-100 text-blue-800")}>
            <div className="flex items-start gap-2">
              <Info className="w-4 h-4 mt-0.5 shrink-0" />
              <p>Member and organization details will be included in the PDF attachment</p>
            </div>
            <div className="pl-6 space-y-0.5">
              <p>• Update fields in the <button onClick={() => onNavigate("people-members")} className="text-blue-500 hover:underline">Member profiles</button></p>
              <p>• Update fields in the <button onClick={() => onNavigate("settings-organization")} className="text-blue-500 hover:underline">Organization setting</button></p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

// ─── TAB 4: Achievements ──────────────────────────────────────────────────────

type AchievementKey = "efficiency" | "productivity" | "timehero"

const ACHIEVEMENT_META: Record<AchievementKey, {
  label: string; desc: string; subtext: string
  goalLabel: string; goalUnit: string; defaultGoal: string
  badgeBg: string; badgeIcon: string
}> = {
  efficiency: {
    label: "Efficiency pro", desc: "This achievement badge is given to members every day their activity meets the activity goal. They can win this badge multiple days in a row to create hot streaks.",
    subtext: "Reach the goal for activity each day",
    goalLabel: "Activity Goal", goalUnit: "%", defaultGoal: "50",
    badgeBg: "bg-red-500", badgeIcon: "🔥",
  },
  productivity: {
    label: "Productivity champ", desc: "This achievement badge is given to members every week they meet the weekly to-dos goal. They can win this badge multiple weeks in a row to create hot streaks.",
    subtext: "Reach the goal for completed to-dos each week",
    goalLabel: "Weekly To-Dos Goal", goalUnit: "to-dos", defaultGoal: "5",
    badgeBg: "bg-green-600", badgeIcon: "✅",
  },
  timehero: {
    label: "Time hero", desc: "This achievement badge is given to members every week their hours meet the weekly hours goal. They can win this badge multiple weeks in a row to create hot streaks.",
    subtext: "Reach the goal for total hours worked each week",
    goalLabel: "Weekly Hours Goal", goalUnit: "hours", defaultGoal: "40",
    badgeBg: "bg-blue-500", badgeIcon: "⏱",
  },
}

const ACHIEVEMENT_SUBNAV: { k: AchievementKey; l: string }[] = [
  { k: "efficiency",   l: "Efficiency pro"     },
  { k: "productivity", l: "Productivity champ" },
  { k: "timehero",     l: "Time hero"          },
]

function AchievementPanel({ type, isDark }: { type: AchievementKey; isDark: boolean }) {
  const meta = ACHIEVEMENT_META[type]
  const [enabled, setEnabled] = useState(true)
  const [goal, setGoal] = useState(meta.defaultGoal)
  const [search, setSearch] = useState("")
  const [page, setPage] = useState(0)
  const [memberGoals, setMemberGoals] = useState(MEMBERS.map(m => ({ id: m.id, enabled: true, goal: meta.defaultGoal })))

  const filtered = MEMBERS.filter(m => m.name.toLowerCase().includes(search.toLowerCase()))
  const pageSlice = filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE)
  const applyToAll = () => setMemberGoals(p => p.map(m => ({ ...m, goal })))

  return (
    <div className="space-y-6">
      <div>
        <SectionLabel label={meta.label} info={meta.desc} isDark={isDark} />
        <p className={cn("text-sm mb-4", isDark ? "text-white/40" : "text-slate-500")}>{meta.desc}</p>
        <SectionLabel label="Default" info="Applied to all members unless overridden" isDark={isDark} />
        <div className="flex items-start gap-4 mt-2">
          <BluToggle checked={enabled} onChange={() => setEnabled(p => !p)} />
          <div className={cn("flex items-center gap-4 p-4 rounded-xl border flex-1", isDark ? "border-white/5 bg-white/5" : "border-slate-100 bg-slate-50")}>
            <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center text-xl", meta.badgeBg)}>
              {meta.badgeIcon}
            </div>
            <div className="flex-1">
              <p className={cn("text-sm font-bold", isDark ? "text-white" : "text-slate-800")}>{meta.label}</p>
              <p className={cn("text-xs", isDark ? "text-white/40" : "text-slate-500")}>{meta.subtext}</p>
              <div className="mt-2">
                <SectionLabel label={meta.goalLabel} isDark={isDark} />
                <div className="flex items-center gap-2">
                  <NumberInput value={goal} onChange={setGoal} isDark={isDark} />
                  <UnitBadge label={meta.goalUnit} isDark={isDark} />
                  <button onClick={applyToAll} className="px-3 py-1.5 text-sm font-semibold bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors">Apply to all</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div>
        <div className="flex items-end justify-between mb-3">
          <div>
            <h3 className={cn("text-base font-bold", isDark ? "text-white" : "text-slate-800")}>Individual settings</h3>
            <p className={cn("text-sm", isDark ? "text-white/40" : "text-slate-500")}>Override the organization default for specific members</p>
          </div>
          <SearchInput placeholder="Search members" value={search} onChange={v => { setSearch(v); setPage(0) }} isDark={isDark} />
        </div>
        <div className={cn("border rounded-xl overflow-hidden", isDark ? "border-white/5" : "border-slate-100")}>
          <div className={cn("grid items-center px-4 py-3 text-sm font-semibold gap-4", isDark ? "bg-white/5 text-white/50" : "bg-slate-50 text-slate-600")}
            style={{ gridTemplateColumns: "1fr 1fr 1fr" }}>
            <span>Name</span>
            <span>{meta.label}</span>
            <span className="text-right">{meta.goalLabel}</span>
          </div>
          {pageSlice.map((m, i) => {
            const ms = memberGoals.find(x => x.id === m.id)!
            const idx = memberGoals.findIndex(x => x.id === m.id)
            return (
              <div key={m.id} className={cn("grid items-center px-4 py-3 gap-4", i < pageSlice.length - 1 && (isDark ? "border-b border-white/5" : "border-b border-slate-100"))}
                style={{ gridTemplateColumns: "1fr 1fr 1fr" }}>
                <div className="flex items-center gap-2">
                  <MemberAvatar m={m} />
                  <span className={cn("text-sm font-medium", isDark ? "text-white/80" : "text-slate-700")}>{m.name}</span>
                </div>
                <BluToggle checked={ms.enabled} onChange={() =>
                  setMemberGoals(p => p.map((x, j) => j !== idx ? x : { ...x, enabled: !x.enabled }))
                } />
                <div className="flex items-center gap-2 justify-end">
                  <NumberInput value={ms.goal} onChange={v =>
                    setMemberGoals(p => p.map((x, j) => j !== idx ? x : { ...x, goal: v }))
                  } isDark={isDark} />
                  <UnitBadge label={meta.goalUnit} isDark={isDark} />
                </div>
              </div>
            )
          })}
          <Paginator page={page} total={filtered.length} onPage={setPage} isDark={isDark} />
        </div>
      </div>
    </div>
  )
}

function AchievementsTab({ isDark }: { isDark: boolean }) {
  const [sub, setSub] = useState<AchievementKey>("efficiency")
  return (
    <SubNavLayout items={ACHIEVEMENT_SUBNAV} active={sub} onChange={k => setSub(k as AchievementKey)} isDark={isDark}>
      <AchievementPanel type={sub} isDark={isDark} />
    </SubNavLayout>
  )
}

// ─── Main export ──────────────────────────────────────────────────────────────

export default function MembersSettings({ onNavigate }: { onNavigate: (id: string) => void }) {
  const { isDark } = useTheme()
  const [tab, setTab] = useState("custom")

  return (
    <div className="flex flex-col h-full w-full">
      {/* top 4 tabs — pinned, never scroll */}
      <div className={cn("border-b w-full overflow-x-auto flex shrink-0", isDark ? "border-white/5" : "border-slate-100")}>
        {TABS.map(t => (
          <button key={t.k} onClick={() => setTab(t.k)}
            className={cn("px-6 py-3 text-[11px] font-bold uppercase tracking-widest border-b-2 whitespace-nowrap transition-colors",
              tab === t.k
                ? "text-blue-500 border-blue-500"
                : isDark ? "text-white/30 border-transparent hover:text-white/60" : "text-slate-400 border-transparent hover:text-slate-600"
            )}>
            {t.l}
          </button>
        ))}
      </div>

      {/* content scrolls naturally — no scrollbar tricks, just overflow-y-auto */}
      <div className="flex-1 overflow-y-auto pt-6 min-h-0 scrollbar-hide">
        <AnimatePresence mode="wait">
          <motion.div key={tab} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
            {tab === "custom"       && <CustomFields isDark={isDark} />}
            {tab === "worklimits"   && <WorkTimeLimits isDark={isDark} />}
            {tab === "payments"     && <Payments isDark={isDark} onNavigate={onNavigate} />}
            {tab === "achievements" && <AchievementsTab isDark={isDark} />}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}
