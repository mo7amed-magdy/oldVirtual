"use client"

import { useEffect, useState, useMemo } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { addDoc, collection, deleteDoc, doc, onSnapshot, serverTimestamp } from "firebase/firestore"
import {
  Search, Download, Upload, Plus, Filter, ChevronDown, ChevronUp,
  X, Check, Settings, Users, Mail, Info, Send, MoreHorizontal,
  Pencil, Trash2, AlertCircle, ExternalLink, Table2, UserPlus,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { db } from "@/lib/firebase/client"

// ─── Types ──────────────────────────────────────────────────────────────────

type MemberStatus = "active" | "inactive" | "paused"
type MemberRole = "Admin" | "Manager" | "User" | "Viewer"
type TrackingStatus = "tracking" | "idle" | "offline"
type InviteStatus = "Pending" | "Expired"

interface Member {
  id: string
  name: string
  email: string
  avatar: string
  avatarColor: string
  status: MemberStatus
  role: MemberRole
  projects: number
  payment: string
  limits: string
  trackingStatus: TrackingStatus
  dateAdded: string
  teams: string[]
  weeklyLimit: string
}

interface Invite {
  id: string
  email: string
  role: MemberRole
  teams: string
  projects: number
  payment: string
  weeklyLimit: string
  status: InviteStatus
}

interface OnboardingMember {
  email: string
  createdAccount: boolean
  downloadedApp: boolean
  trackedTime: boolean
}

type InviteFormRow = { email: string; payRate: string }
type AccountFormRow = { name: string; email: string; password: string; payRate: string }

type AddMembersSubmission =
  | {
      mode: "invites"
      rows: InviteFormRow[]
      role: MemberRole
      projects: string[]
    }
  | {
      mode: "accounts"
      rows: AccountFormRow[]
      role: MemberRole
      projects: string[]
    }

// ─── Data ────────────────────────────────────────────────────────────────────

const INVITES: Invite[] = [
  { id: "i1", email: "newdev@startup.io", role: "User", teams: "None", projects: 2, payment: "No rate set", weeklyLimit: "No weekly limit", status: "Pending" },
]

const ONBOARDING: OnboardingMember[] = [
  { email: "sarah@acme.com", createdAccount: true, downloadedApp: true, trackedTime: true },
  { email: "mike@acme.com", createdAccount: true, downloadedApp: true, trackedTime: true },
  { email: "emily@acme.com", createdAccount: true, downloadedApp: true, trackedTime: true },
  { email: "alex@acme.com", createdAccount: true, downloadedApp: true, trackedTime: true },
  { email: "lisa@acme.com", createdAccount: true, downloadedApp: true, trackedTime: true },
  { email: "jordan@acme.com", createdAccount: true, downloadedApp: false, trackedTime: false },
  { email: "newdev@startup.io", createdAccount: false, downloadedApp: false, trackedTime: false },
]

const PROJECTS_LIST = ["Frontend Architecture", "API Development", "UI/UX Design System", "Mobile App", "Backend Services", "Data Pipeline"]
const ROLES: MemberRole[] = ["Admin", "Manager", "User", "Viewer"]

function formatFirestoreDate(value: unknown): string {
  if (
    typeof value === "object" &&
    value !== null &&
    "toDate" in value &&
    typeof (value as { toDate: () => Date }).toDate === "function"
  ) {
    return (value as { toDate: () => Date }).toDate().toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    })
  }
  return new Date().toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

function buildInitials(name: string): string {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("")

  return initials || "NA"
}

// ─── Shared helpers ───────────────────────────────────────────────────────────

function Avatar({ initials, color, size = "md" }: { initials: string; color: string; size?: "sm" | "md" | "lg" }) {
  const dim = size === "sm" ? "w-7 h-7 text-[10px]" : size === "lg" ? "w-10 h-10 text-sm" : "w-8 h-8 text-xs"
  return (
    <div className={cn("rounded-full flex items-center justify-center font-bold text-white shrink-0", dim)} style={{ backgroundColor: color }}>
      {initials}
    </div>
  )
}

function StatusDot({ status }: { status: TrackingStatus }) {
  const colors = { tracking: "bg-emerald-500", idle: "bg-amber-400", offline: "bg-slate-300" }
  const labels = { tracking: "Tracking", idle: "Idle", offline: "Offline" }
  return (
    <div className="flex items-center gap-1.5">
      <div className={cn("w-2 h-2 rounded-full", colors[status])} />
      <span className="text-sm text-slate-600">{labels[status]}</span>
    </div>
  )
}

function MemberStatusBadge({ status }: { status: MemberStatus }) {
  const cfg = { active: "bg-emerald-50 text-emerald-700", inactive: "bg-slate-100 text-slate-500", paused: "bg-amber-50 text-amber-700" }
  return <span className={cn("px-2.5 py-0.5 rounded-full text-xs font-medium capitalize", cfg[status])}>{status}</span>
}

function Toggle({ checked, onChange }: { checked: boolean; onChange: () => void }) {
  return (
    <button type="button" role="switch" aria-checked={checked} onClick={onChange}
      className={cn("relative inline-flex h-5 w-9 shrink-0 rounded-full border-2 border-transparent transition-colors duration-200", checked ? "bg-blue-500" : "bg-slate-200")}>
      <span className={cn("inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform duration-200", checked ? "translate-x-4" : "translate-x-0")} />
    </button>
  )
}

function SimpleSelect({ value, onChange, options }: { value: string; onChange: (v: string) => void; options: string[] }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="relative">
      <button onClick={() => setOpen(v => !v)} className="w-full flex items-center justify-between px-3 py-2.5 bg-white border border-slate-200 rounded-lg text-sm text-slate-700 hover:border-blue-400 transition-colors">
        {value}<ChevronDown className="w-3.5 h-3.5 text-slate-400" />
      </button>
      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
            <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.1 }}
              className="absolute left-0 top-full mt-1 z-20 w-full bg-white rounded-xl border border-slate-100 shadow-lg py-1">
              {options.map(o => (
                <button key={o} onClick={() => { onChange(o); setOpen(false) }}
                  className="w-full flex items-center justify-between px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 transition-colors">
                  {o}{o === value && <Check className="w-3.5 h-3.5 text-blue-500" />}
                </button>
              ))}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}

// ─── Add Members Modal ────────────────────────────────────────────────────────

function AddMembersModal({
  onClose,
  onAdd,
}: {
  onClose: () => void
  onAdd: (payload: AddMembersSubmission) => Promise<void>
}) {
  const [mode, setMode] = useState<"invites" | "accounts">("invites")
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Send invites state
  const [inviteRows, setInviteRows] = useState([{ email: "", payRate: "" }])
  const [role, setRole] = useState<MemberRole>("User")
  const [selectedProjects, setSelectedProjects] = useState<string[]>([])
  const [showProjectList, setShowProjectList] = useState(false)

  // Create accounts state
  const [accountRows, setAccountRows] = useState([{ name: "", email: "", password: "", payRate: "" }])
  const [accountRole, setAccountRole] = useState<MemberRole>("User")
  const [accountProjects, setAccountProjects] = useState<string[]>([])
  const [showAccountProjectList, setShowAccountProjectList] = useState(false)

  function addInviteRow() { setInviteRows(prev => [...prev, { email: "", payRate: "" }]) }
  function updateInvite(i: number, field: "email" | "payRate", val: string) {
    setInviteRows(prev => prev.map((e, idx) => idx === i ? { ...e, [field]: val } : e))
  }
  function addAccountRow() { setAccountRows(prev => [...prev, { name: "", email: "", password: "", payRate: "" }]) }
  function updateAccount(i: number, field: "name" | "email" | "password" | "payRate", val: string) {
    setAccountRows(prev => prev.map((e, idx) => idx === i ? { ...e, [field]: val } : e))
  }

  async function handleSend() {
    if (isSubmitting) return

    if (mode === "invites") {
      const rows = inviteRows
        .map((row) => ({ email: row.email.trim(), payRate: row.payRate.trim() }))
        .filter((row) => row.email.length > 0)
      if (rows.length === 0) return

      setIsSubmitting(true)
      try {
        await onAdd({
          mode: "invites",
          rows,
          role,
          projects: selectedProjects,
        })
        onClose()
      } finally {
        setIsSubmitting(false)
      }
      return
    }

    const rows = accountRows
      .map((row) => ({
        name: row.name.trim(),
        email: row.email.trim(),
        password: row.password,
        payRate: row.payRate.trim(),
      }))
      .filter((row) => row.email.length > 0 && row.name.length > 0)

    if (rows.length === 0) return

    setIsSubmitting(true)
    try {
      await onAdd({
        mode: "accounts",
        rows,
        role: accountRole,
        projects: accountProjects,
      })
      onClose()
    } finally {
      setIsSubmitting(false)
    }
  }

  function ProjectSelector({ selected, setSelected }: { selected: string[]; setSelected: (v: string[]) => void }) {
    const [showList, setShowList] = useState(false)
    return (
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <div className="flex items-center gap-1.5">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">PROJECTS</label>
            <Info className="w-3.5 h-3.5 text-slate-400" />
          </div>
          <button type="button" className="text-sm text-blue-500 hover:underline" onClick={() => setSelected(PROJECTS_LIST)}>Select all</button>
        </div>
        <div className="relative">
          <div onClick={() => setShowList(v => !v)}
            className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm cursor-pointer hover:border-blue-400 transition-colors min-h-[42px] flex items-start flex-wrap gap-1">
            {selected.length === 0
              ? <span className="text-slate-400">Select projects you want to add team members to</span>
              : selected.map(p => (
                <span key={p} className="flex items-center gap-1 px-2 py-0.5 bg-blue-50 text-blue-600 rounded-full text-xs font-medium">
                  {p}
                  <button type="button" onClick={e => { e.stopPropagation(); setSelected(selected.filter(x => x !== p)) }}><X className="w-3 h-3" /></button>
                </span>
              ))
            }
          </div>
          <AnimatePresence>
            {showList && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setShowList(false)} />
                <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.1 }}
                  className="absolute left-0 top-full mt-1 z-20 w-full bg-white rounded-xl border border-slate-100 shadow-lg py-1 max-h-44 overflow-y-auto">
                  {PROJECTS_LIST.map(p => (
                    <button key={p} type="button"
                      onClick={() => setSelected(selected.includes(p) ? selected.filter(x => x !== p) : [...selected, p])}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 transition-colors">
                      <div className={cn("w-4 h-4 rounded border-2 flex items-center justify-center shrink-0", selected.includes(p) ? "bg-blue-500 border-blue-500" : "border-slate-300")}>
                        {selected.includes(p) && <Check className="w-2.5 h-2.5 text-white" />}
                      </div>
                      {p}
                    </button>
                  ))}
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>
      </div>
    )
  }

  const inputCls = "w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400 transition-colors"

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-6"
      onClick={onClose}>
      <motion.div
        initial={{ scale: 0.96, y: 12, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.96, y: 12, opacity: 0 }}
        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
        className="bg-white rounded-2xl w-full max-w-[560px] max-h-[90vh] flex flex-col shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        {/* Header — fixed */}
        <div className="flex items-center justify-between px-7 pt-6 pb-5 border-b border-slate-100 shrink-0">
          <h2 className="text-xl font-bold text-slate-800">Add members</h2>
          <button onClick={onClose} className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors">
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>

        {/* Mode toggle — fixed */}
        <div className="px-7 pt-4 pb-3 shrink-0">
          <div className="inline-flex bg-slate-100 rounded-xl p-1 gap-1">
            {(["Send invites", "Create accounts"] as const).map((m, i) => {
              const active = (i === 0 && mode === "invites") || (i === 1 && mode === "accounts")
              return (
                <button key={m}
                  onClick={() => setMode(i === 0 ? "invites" : "accounts")}
                  className={cn("px-5 py-2 rounded-lg text-sm font-semibold transition-all", active ? "bg-white shadow-sm text-slate-800" : "text-slate-500 hover:text-slate-700")}>
                  {m}
                </button>
              )
            })}
          </div>
        </div>

        {/* Info banner — fixed */}
        <div className="mx-7 mb-1 flex gap-2.5 p-3.5 bg-blue-50 border border-blue-200 rounded-xl shrink-0">
          <Info className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
          <p className="text-sm text-slate-600 leading-relaxed">
            {mode === "invites"
              ? <>You have <strong>3 open seats</strong>. Adding more than 3 members will increase the number of paid seats on your plan. New seats are charged for the entire month no matter when they're added within the billing period. <span className="text-blue-500 hover:underline cursor-pointer font-medium">Learn more</span></>
              : <>Creating accounts will immediately occupy a seat on your plan. The member can log in right away without needing to accept an invitation. <span className="text-blue-500 hover:underline cursor-pointer font-medium">Learn more</span></>
            }
          </p>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-7 py-5 space-y-5">
          <AnimatePresence mode="wait">
            {mode === "invites" ? (
              <motion.div key="invites" initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 8 }} transition={{ duration: 0.15 }} className="space-y-5">
                {/* Section header */}
                <p className="text-base font-semibold text-slate-800">Invite via email</p>

                {/* Email rows */}
                <div className="space-y-2">
                  {inviteRows.map((row, i) => (
                    <div key={i} className="flex gap-3">
                      <div className="flex-1 min-w-0">
                        {i === 0 && <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 block">EMAIL*</label>}
                        <input type="email" value={row.email} onChange={e => updateInvite(i, "email", e.target.value)}
                          placeholder="Add an email" className={inputCls} />
                      </div>
                      <div className="w-[168px] shrink-0">
                        {i === 0 && <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 block">PAY RATE</label>}
                        <div className="flex">
                          <input type="number" value={row.payRate} onChange={e => updateInvite(i, "payRate", e.target.value)}
                            placeholder="Rate"
                            className="flex-1 min-w-0 px-3 py-2.5 border border-r-0 border-slate-200 rounded-l-lg text-sm placeholder:text-slate-400 focus:outline-none focus:border-blue-400 transition-colors" />
                          <span className="px-3 py-2.5 bg-slate-100 border border-slate-200 rounded-r-lg text-sm text-slate-500 whitespace-nowrap">USD/hr</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <button type="button" onClick={addInviteRow} className="text-sm text-blue-500 hover:text-blue-600 font-semibold transition-colors">+ Invite another</button>

                {/* Role */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">ROLE*</label>
                    <span className="text-sm text-blue-500 hover:underline cursor-pointer">Learn more</span>
                  </div>
                  <SimpleSelect value={role} onChange={v => setRole(v as MemberRole)} options={ROLES} />
                </div>

                {/* Projects */}
                <ProjectSelector selected={selectedProjects} setSelected={setSelectedProjects} />
              </motion.div>
            ) : (
              <motion.div key="accounts" initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -8 }} transition={{ duration: 0.15 }} className="space-y-5">
                {/* Section header */}
                <p className="text-base font-semibold text-slate-800">Create member accounts</p>

                {/* Account rows */}
                <div className="space-y-4">
                  {accountRows.map((row, i) => (
                    <div key={i} className="p-4 bg-slate-50 rounded-xl border border-slate-100 space-y-3">
                      {accountRows.length > 1 && (
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs font-semibold text-slate-400">Member {i + 1}</span>
                          <button type="button" onClick={() => setAccountRows(prev => prev.filter((_, idx) => idx !== i))} className="text-xs text-red-400 hover:text-red-500 transition-colors">Remove</button>
                        </div>
                      )}
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 block">FULL NAME*</label>
                          <input type="text" value={row.name} onChange={e => updateAccount(i, "name", e.target.value)}
                            placeholder="Jane Smith" className={inputCls} />
                        </div>
                        <div>
                          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 block">EMAIL*</label>
                          <input type="email" value={row.email} onChange={e => updateAccount(i, "email", e.target.value)}
                            placeholder="jane@company.com" className={inputCls} />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 block">TEMPORARY PASSWORD*</label>
                          <input type="password" value={row.password} onChange={e => updateAccount(i, "password", e.target.value)}
                            placeholder="••••••••" className={inputCls} />
                        </div>
                        <div>
                          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 block">PAY RATE</label>
                          <div className="flex">
                            <input type="number" value={row.payRate} onChange={e => updateAccount(i, "payRate", e.target.value)}
                              placeholder="Rate"
                              className="flex-1 min-w-0 px-3 py-2.5 border border-r-0 border-slate-200 rounded-l-lg text-sm placeholder:text-slate-400 focus:outline-none focus:border-blue-400 transition-colors" />
                            <span className="px-3 py-2.5 bg-slate-100 border border-slate-200 rounded-r-lg text-sm text-slate-500 whitespace-nowrap">USD/hr</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <button type="button" onClick={addAccountRow} className="text-sm text-blue-500 hover:text-blue-600 font-semibold transition-colors">+ Add another member</button>

                {/* Role */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">ROLE*</label>
                    <span className="text-sm text-blue-500 hover:underline cursor-pointer">Learn more</span>
                  </div>
                  <SimpleSelect value={accountRole} onChange={v => setAccountRole(v as MemberRole)} options={ROLES} />
                </div>

                {/* Projects */}
                <ProjectSelector selected={accountProjects} setSelected={setAccountProjects} />

                {/* Extra option */}
                <label className="flex items-start gap-3 cursor-pointer group">
                  <div className="w-4 h-4 rounded border-2 border-slate-300 group-hover:border-blue-400 flex items-center justify-center shrink-0 mt-0.5 transition-colors">
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-700">Send welcome email</p>
                    <p className="text-xs text-slate-400 mt-0.5">Notify the member with their login credentials</p>
                  </div>
                </label>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer — fixed */}
        <div className="flex items-center justify-between px-7 py-4 border-t border-slate-100 bg-slate-50/50 shrink-0 rounded-b-2xl">
          {mode === "invites"
            ? <button type="button" className="text-sm text-blue-500 hover:underline font-semibold">Or invite via link</button>
            : <div />
          }
          <div className="flex items-center gap-2.5">
            <button type="button" onClick={onClose} disabled={isSubmitting} className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-200 rounded-lg transition-colors disabled:opacity-60">
              Cancel
            </button>
            <button type="button" onClick={handleSend} disabled={isSubmitting}
              className="px-6 py-2 bg-blue-500 text-white text-sm font-semibold rounded-lg hover:bg-blue-600 transition-colors disabled:cursor-not-allowed disabled:opacity-60">
              {isSubmitting ? "Saving..." : mode === "invites" ? "Send" : "Create accounts"}
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}

// ─── Filters Panel ────────────────────────────────────────────────────────────

function MemberFiltersPanel({ onClose }: { onClose: () => void }) {
  const filterSections = [
    { section: "Organization", fields: [
      { label: "ROLE", options: ["All", "Admin", "Manager", "User", "Viewer"] },
      { label: "PROJECTS", options: ["All", ...PROJECTS_LIST] },
      { label: "DEPARTMENT", options: ["All", "Engineering", "Design", "Backend", "Mobile", "DevOps"], badge: "HS People Beta" },
    ]},
    { section: "Location", fields: [
      { label: "WORK COUNTRY / REGION", options: ["All", "United States", "United Kingdom", "Germany", "Canada", "Australia"] },
      { label: "WORK STATE / PROVINCE", options: ["All", "California", "New York", "Texas", "Florida"] },
      { label: "HOME COUNTRY / REGION", options: ["All", "United States", "United Kingdom", "Germany", "Canada"] },
      { label: "HOME STATE / PROVINCE", options: ["All", "California", "New York", "Texas"] },
    ]},
    { section: "Employment", fields: [
      { label: "EMPLOYMENT TYPE", options: ["All", "Full-time", "Part-time", "Contractor", "Freelancer"] },
      { label: "IN-OFFICE / REMOTE", options: ["All", "In-office", "Remote", "Hybrid"] },
      { label: "TEAM", options: ["All", "Engineering", "Design", "Backend", "Mobile", "DevOps", "Data"] },
    ]},
  ]

  return (
    <motion.div initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", stiffness: 320, damping: 34 }}
      className="fixed right-0 top-0 h-full w-[420px] bg-white shadow-2xl z-50 flex flex-col border-l border-slate-100">
      <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100">
        <div>
          <div className="text-[10px] font-bold text-blue-500 uppercase tracking-wider mb-0.5">FILTERS</div>
          <div className="w-8 h-0.5 bg-blue-500 rounded-full" />
        </div>
        <button onClick={onClose} className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors"><X className="w-5 h-5 text-slate-400" /></button>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
        {filterSections.map(({ section, fields }) => (
          <div key={section}>
            <h3 className="text-base font-bold text-slate-800 mb-4">{section}</h3>
            <div className="space-y-4">
              {fields.map(({ label, options, badge }) => (
                <div key={label}>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{label}</label>
                    {badge && <span className="text-xs text-slate-400 italic">{badge}</span>}
                  </div>
                  <SimpleSelect value="All" onChange={() => {}} options={options} />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="px-6 py-4 border-t border-slate-100 space-y-3">
        <button onClick={onClose} className="w-full py-3 bg-blue-500 text-white rounded-xl text-sm font-semibold hover:bg-blue-600 transition-colors">Apply filters</button>
        <button onClick={onClose} className="w-full py-2 text-sm text-slate-500 hover:text-slate-700 transition-colors text-center">Clear filters</button>
      </div>
    </motion.div>
  )
}

// ─── Onboarding Modal ─────────────────────────────────────────────────────────

function OnboardingModal({ onClose }: { onClose: () => void }) {
  const [showOnboarded, setShowOnboarded] = useState(true)
  const visible = showOnboarded ? ONBOARDING : ONBOARDING.filter(m => !m.createdAccount || !m.downloadedApp || !m.trackedTime)

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <motion.div initial={{ scale: 0.95, y: 8 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95 }} transition={{ duration: 0.18 }}
        className="bg-white rounded-2xl w-full max-w-[680px] shadow-2xl overflow-hidden" onClick={e => e.stopPropagation()}>
        <div className="flex items-start justify-between px-6 pt-6 pb-4">
          <div>
            <h2 className="text-xl font-bold text-slate-800">Team onboarding</h2>
            <p className="text-sm text-slate-500 mt-1 max-w-md leading-relaxed">See the progress of members invited via email and send reminders to help them get fully onboarded.</p>
          </div>
          <button onClick={onClose} className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors mt-1"><X className="w-5 h-5 text-slate-400" /></button>
        </div>

        <div className="flex items-center gap-3 px-6 pb-4">
          <Toggle checked={showOnboarded} onChange={() => setShowOnboarded(v => !v)} />
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Show onboarded members</span>
        </div>

        <div className="px-6 pb-2">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-100">
                {["Member email", "Created account", "Downloaded app", "Tracked time", "Send reminder"].map((h, i) => (
                  <th key={h} className={cn("py-2.5 text-sm text-slate-500 font-normal", i === 0 ? "text-left" : "text-center")}>
                    <div className={cn("flex items-center gap-1", i === 4 ? "justify-center" : i === 0 ? "" : "justify-center")}>
                      {h}{h === "Send reminder" && <Info className="w-3.5 h-3.5 text-slate-400" />}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {visible.map((m) => {
                const allDone = m.createdAccount && m.downloadedApp && m.trackedTime
                return (
                  <tr key={m.email} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3.5 text-sm text-slate-700">{m.email}</td>
                    {([m.createdAccount, m.downloadedApp, m.trackedTime] as boolean[]).map((done, i) => (
                      <td key={i} className="py-3.5 text-center">
                        {done
                          ? <Check className="w-5 h-5 text-emerald-500 mx-auto" />
                          : <X className="w-5 h-5 text-red-400 mx-auto" />
                        }
                      </td>
                    ))}
                    <td className="py-3.5 text-center">
                      <button className={cn("mx-auto flex items-center justify-center w-8 h-8 rounded-full transition-colors", allDone ? "text-slate-300 hover:bg-slate-100" : "text-blue-500 hover:bg-blue-50")}>
                        <Send className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        <div className="px-6 pb-4 pt-3 border-t border-slate-100">
          <div className="flex items-start gap-2 text-sm text-slate-500">
            <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
            <p>Team members can currently track time in several ways. You can adjust their{" "}
              <span className="text-blue-500 hover:underline cursor-pointer">timer app settings</span>{" "}
              if you'd like to record screenshots and activity (desktop app only).
            </p>
          </div>
        </div>

        <div className="flex justify-end px-6 pb-5">
          <button onClick={onClose} className="px-5 py-2 text-sm text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors">Close</button>
        </div>
      </motion.div>
    </motion.div>
  )
}

// ─── Column Picker ────────────────────────────────────────────────────────────

const ALL_MEMBER_COLS = [
  { key: "status", label: "Status" },
  { key: "role", label: "Role" },
  { key: "projects", label: "Projects" },
  { key: "payment", label: "Payment" },
  { key: "limits", label: "Limits" },
  { key: "tracking_status", label: "Time tracking status" },
  { key: "date_added", label: "Date added" },
  { key: "teams", label: "Teams" },
  { key: "email", label: "Email" },
]

// ─── Row menu ──────────────────────────────────────────────────────────────────

function MemberRowMenu({ onRemove }: { onRemove: () => void }) {
  const [open, setOpen] = useState(false)
  const items = [
    { label: "Edit member", icon: <Pencil className="w-3.5 h-3.5" /> },
    { label: "Edit pay rate", icon: <Pencil className="w-3.5 h-3.5" /> },
    { label: "Manage limits", icon: <Settings className="w-3.5 h-3.5" /> },
    { label: "Remove member", icon: <Trash2 className="w-3.5 h-3.5" />, danger: true, action: onRemove },
  ]
  return (
    <div className="relative">
      <button onClick={e => { e.stopPropagation(); setOpen(v => !v) }} className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors opacity-0 group-hover:opacity-100">
        <MoreHorizontal className="w-4 h-4 text-slate-400" />
      </button>
      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
            <motion.div initial={{ opacity: 0, scale: 0.95, y: -4 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: -4 }} transition={{ duration: 0.12 }}
              className="absolute right-0 top-8 z-20 bg-white rounded-xl border border-slate-100 shadow-lg py-1 w-44">
              {items.map(item => (
                <button key={item.label} onClick={e => { e.stopPropagation(); item.action?.(); setOpen(false) }}
                  className={cn("w-full flex items-center gap-2.5 px-3 py-2 text-xs hover:bg-slate-50 transition-colors", item.danger ? "text-red-500 hover:bg-red-50" : "text-slate-600")}>
                  {item.icon}{item.label}
                </button>
              ))}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}

// ─── Batch Actions Dropdown ────────────────────────────────────────────────────

function BatchActionsDropdown({ disabled }: { disabled: boolean }) {
  const [open, setOpen] = useState(false)
  const groups = [
    { label: null, items: [{ label: "Import list to bulk update", icon: <Upload className="w-3.5 h-3.5" /> }] },
    { label: "BATCH EDIT MEMBERS", items: [
      { label: "Edit pay rate" },
      { label: "Edit bill rate" },
      { label: "Edit pay period" },
      { label: "Manage weekly limit" },
      { label: "Manage daily limit" },
      { label: "Remove member", danger: true },
    ]},
  ]
  return (
    <div className="relative">
      <button onClick={() => setOpen(v => !v)}
        className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors">
        Batch actions<ChevronDown className="w-4 h-4 text-slate-500" />
      </button>
      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
            <motion.div initial={{ opacity: 0, scale: 0.95, y: -4 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: -4 }} transition={{ duration: 0.12 }}
              className="absolute left-0 top-10 z-20 bg-white rounded-xl border border-slate-100 shadow-lg py-2 w-56">
              {groups.map((group, gi) => (
                <div key={gi}>
                  {group.label && <div className="px-4 pt-3 pb-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider">{group.label}</div>}
                  {gi > 0 && gi === 0 && <div className="my-1 border-t border-slate-100" />}
                  {gi > 0 && <div className="my-1 border-t border-slate-100" />}
                  {group.items.map(item => (
                    <button key={item.label} onClick={() => setOpen(false)}
                      className={cn("w-full flex items-center gap-2.5 px-4 py-2 text-sm hover:bg-slate-50 transition-colors", (item as any).danger ? "text-red-500" : "text-slate-600")}>
                      {(item as any).icon}{item.label}
                    </button>
                  ))}
                </div>
              ))}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}

// ─── Members Tab ──────────────────────────────────────────────────────────────

function MembersTab({
  onShowFilters,
  onShowAdd,
  members,
  onRemoveMember,
}: {
  onShowFilters: () => void
  onShowAdd: () => void
  members: Member[]
  onRemoveMember: (id: string) => void
}) {
  const [search, setSearch] = useState("")
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [showColPicker, setShowColPicker] = useState(false)
  const [enabledCols, setEnabledCols] = useState<Set<string>>(
    new Set(["status","role","projects","payment","limits","tracking_status","date_added"])
  )

  const filtered = useMemo(() => members.filter(m => m.name.toLowerCase().includes(search.toLowerCase()) || m.email.toLowerCase().includes(search.toLowerCase())), [members, search])
  const allSelected = filtered.length > 0 && filtered.every(m => selected.has(m.id))

  function toggleAll() {
    if (allSelected) setSelected(new Set())
    else setSelected(new Set(filtered.map(m => m.id)))
  }
  function toggleOne(id: string) { setSelected(prev => { const s = new Set(prev); s.has(id) ? s.delete(id) : s.add(id); return s }) }
  function toggleCol(key: string) { setEnabledCols(prev => { const s = new Set(prev); s.has(key) ? s.delete(key) : s.add(key); return s }) }

  return (
    <div className="space-y-4">
      {/* Search + actions */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search members"
            className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-blue-400/20 focus:border-blue-400 transition-colors" />
        </div>
        <div className="ml-auto flex items-center gap-2">
          <button className="flex items-center gap-1.5 px-4 py-2 text-sm text-blue-500 font-medium hover:text-blue-600 transition-colors">
            <Download className="w-4 h-4" />Export
          </button>
          <button className="flex items-center gap-1.5 px-4 py-2 text-sm text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors font-medium">
            <Upload className="w-4 h-4" />Import members
          </button>
          <button onClick={onShowAdd} className="flex items-center gap-1.5 px-4 py-2 text-sm text-white bg-blue-500 rounded-lg hover:bg-blue-600 transition-colors font-semibold">
            <Plus className="w-4 h-4" />Add members
          </button>
          <button onClick={onShowFilters} className="flex items-center gap-1.5 px-4 py-2 text-sm text-blue-500 border border-blue-400 rounded-lg hover:bg-blue-50 transition-colors font-medium">
            <Filter className="w-4 h-4" />Filters
          </button>
        </div>
      </div>

      {/* Batch + column picker */}
      <div className="flex items-center justify-between">
        <BatchActionsDropdown disabled={selected.size === 0} />
        <div className="relative">
          <button onClick={() => setShowColPicker(v => !v)} className="w-9 h-9 flex items-center justify-center border border-slate-200 rounded-lg text-blue-500 hover:bg-blue-50 transition-colors bg-white">
            <Table2 className="w-4 h-4" />
          </button>
          <AnimatePresence>
            {showColPicker && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setShowColPicker(false)} />
                <motion.div initial={{ opacity: 0, scale: 0.95, y: -4 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: -4 }} transition={{ duration: 0.12 }}
                  className="absolute right-0 top-10 z-20 bg-white rounded-xl border border-slate-100 shadow-xl w-56 py-1">
                  {ALL_MEMBER_COLS.map(col => (
                    <button key={col.key} onClick={() => toggleCol(col.key)}
                      className="w-full flex items-center justify-between px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors">
                      {col.label}
                      {enabledCols.has(col.key) && <Check className="w-4 h-4 text-slate-500" />}
                    </button>
                  ))}
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="px-5 py-3 w-10">
                  <input type="checkbox" checked={allSelected} onChange={toggleAll} className="w-4 h-4 rounded border-slate-300 accent-blue-500 cursor-pointer" />
                </th>
                <th className="text-left px-4 py-3">
                  <div className="flex items-center gap-1 text-sm font-semibold text-slate-700">Member <ChevronUp className="w-3.5 h-3.5 text-slate-400" /></div>
                </th>
                {enabledCols.has("status") && <th className="text-left px-4 py-3 text-sm font-semibold text-slate-700">Status</th>}
                {enabledCols.has("role") && <th className="text-left px-4 py-3 text-sm font-semibold text-slate-700">Role</th>}
                {enabledCols.has("projects") && <th className="text-left px-4 py-3 text-sm font-semibold text-slate-700">Projects</th>}
                {enabledCols.has("payment") && <th className="text-left px-4 py-3 text-sm font-semibold text-slate-700">Payment</th>}
                {enabledCols.has("limits") && <th className="text-left px-4 py-3 text-sm font-semibold text-slate-700">Limits</th>}
                {enabledCols.has("tracking_status") && <th className="text-left px-4 py-3 text-sm font-semibold text-slate-700 whitespace-nowrap">Time tracking status</th>}
                {enabledCols.has("date_added") && <th className="text-left px-4 py-3 text-sm font-semibold text-slate-700 whitespace-nowrap">Date added</th>}
                <th className="w-10 px-4" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filtered.map((member, i) => (
                <motion.tr key={member.id} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
                  className={cn("group hover:bg-slate-50/80 transition-colors", selected.has(member.id) && "bg-blue-50/40")}>
                  <td className="px-5 py-3.5">
                    <input type="checkbox" checked={selected.has(member.id)} onChange={() => toggleOne(member.id)} className="w-4 h-4 rounded border-slate-300 accent-blue-500 cursor-pointer" />
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-3">
                      <Avatar initials={member.avatar} color={member.avatarColor} />
                      <div>
                        <p className="text-sm font-semibold text-slate-700">{member.name}</p>
                        <p className="text-xs text-slate-400">{member.email}</p>
                      </div>
                    </div>
                  </td>
                  {enabledCols.has("status") && <td className="px-4 py-3.5"><MemberStatusBadge status={member.status} /></td>}
                  {enabledCols.has("role") && <td className="px-4 py-3.5 text-sm text-slate-600">{member.role}</td>}
                  {enabledCols.has("projects") && <td className="px-4 py-3.5 text-sm text-slate-600">{member.projects}</td>}
                  {enabledCols.has("payment") && <td className="px-4 py-3.5 text-sm text-slate-600">{member.payment}</td>}
                  {enabledCols.has("limits") && <td className="px-4 py-3.5 text-sm text-slate-600">{member.limits}</td>}
                  {enabledCols.has("tracking_status") && <td className="px-4 py-3.5"><StatusDot status={member.trackingStatus} /></td>}
                  {enabledCols.has("date_added") && <td className="px-4 py-3.5 text-sm text-slate-600 whitespace-nowrap">{member.dateAdded}</td>}
                  <td className="px-4 py-3.5">
                    <MemberRowMenu onRemove={() => onRemoveMember(member.id)} />
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

// ─── Invites Tab ──────────────────────────────────────────────────────────────

function InvitesTab({ onShowAdd, onShowOnboarding, invites, onRemoveInvite }: {
  onShowAdd: () => void; onShowOnboarding: () => void
  invites: Invite[]; onRemoveInvite: (id: string) => void
}) {
  const [search, setSearch] = useState("")
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const filtered = invites.filter(i => i.email.toLowerCase().includes(search.toLowerCase()))

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="relative max-w-xs flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search invites"
            className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-blue-400/20 focus:border-blue-400" />
        </div>
        <div className="flex items-center gap-3">
          <button onClick={onShowOnboarding} className="flex items-center gap-1.5 text-sm text-blue-500 font-medium hover:text-blue-600 transition-colors">
            <Users className="w-4 h-4" />Onboarding status
          </button>
          <button onClick={onShowAdd} className="flex items-center gap-1.5 px-4 py-2 bg-blue-500 text-white text-sm font-semibold rounded-lg hover:bg-blue-600 transition-colors">
            <UserPlus className="w-4 h-4" />Invite member
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-100">
              <th className="px-5 py-3 w-10">
                <input type="checkbox" className="w-4 h-4 rounded border-slate-300 accent-blue-500" />
              </th>
              {["Member","Role","Teams","Projects","Payment","Weekly limit","Status"].map(h => (
                <th key={h} className="text-left px-4 py-3 text-sm font-semibold text-slate-700">{h}</th>
              ))}
              <th className="w-20 px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {filtered.length === 0 ? (
              <tr><td colSpan={9} className="px-5 py-12 text-center text-sm text-slate-400">No invites found</td></tr>
            ) : filtered.map(invite => (
              <tr key={invite.id} className="hover:bg-slate-50/80 transition-colors">
                <td className="px-5 py-3.5"><input type="checkbox" className="w-4 h-4 rounded border-slate-300 accent-blue-500" /></td>
                <td className="px-4 py-3.5">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center shrink-0">
                      <Mail className="w-4 h-4 text-blue-400" />
                    </div>
                    <span className="text-sm text-slate-700">{invite.email}</span>
                  </div>
                </td>
                <td className="px-4 py-3.5 text-sm text-slate-600">{invite.role}</td>
                <td className="px-4 py-3.5 text-sm text-slate-600">{invite.teams}</td>
                <td className="px-4 py-3.5 text-sm text-slate-600">{invite.projects}</td>
                <td className="px-4 py-3.5 text-sm text-slate-500">{invite.payment}</td>
                <td className="px-4 py-3.5 text-sm text-slate-500">{invite.weeklyLimit}</td>
                <td className="px-4 py-3.5">
                  <span className={cn("px-2.5 py-0.5 rounded-full text-xs font-semibold", invite.status === "Pending" ? "bg-emerald-500 text-white" : "bg-slate-200 text-slate-600")}>
                    {invite.status}
                  </span>
                </td>
                <td className="px-4 py-3.5">
                  <div className="relative inline-block">
                    <button className="flex items-center gap-1.5 px-3 py-1.5 border border-slate-200 rounded-lg text-sm text-slate-600 hover:bg-slate-50 transition-colors">
                      Actions<ChevronDown className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

// ─── Main Page ─────────────────────────────────────────────────────────────────

export function MembersPage() {
  const [activeTab, setActiveTab] = useState<"members" | "invites">("members")
  const [showBanner, setShowBanner] = useState(true)
  const [showAdd, setShowAdd] = useState(false)
  const [showFilters, setShowFilters] = useState(false)
  const [showOnboarding, setShowOnboarding] = useState(false)
  const [invites, setInvites] = useState<Invite[]>(INVITES)
  const [members, setMembers] = useState<Member[]>([])

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, "members"), (snapshot) => {
      const nextMembers = snapshot.docs.map((memberDoc) => {
        const data = memberDoc.data() as {
          name?: string
          email?: string
          role?: MemberRole
          projects?: string[]
          payRate?: number | null
          status?: MemberStatus
          trackingStatus?: TrackingStatus
          teams?: string[]
          weeklyLimit?: string
          createdAt?: unknown
        }

        const name = data.name?.trim() || "Unnamed member"
        const payRate = typeof data.payRate === "number" ? data.payRate : null
        const weeklyLimit = data.weeklyLimit?.trim() || "No limit"

        return {
          id: memberDoc.id,
          name,
          email: data.email?.trim() || "",
          avatar: buildInitials(name),
          avatarColor: "#3b82f6",
          status: data.status ?? "active",
          role: data.role ?? "User",
          projects: Array.isArray(data.projects) ? data.projects.length : 0,
          payment: payRate !== null ? `$${payRate}/hr` : "No rate set",
          limits: weeklyLimit,
          trackingStatus: data.trackingStatus ?? "offline",
          dateAdded: formatFirestoreDate(data.createdAt),
          teams: Array.isArray(data.teams) ? data.teams : [],
          weeklyLimit,
        } satisfies Member
      })

      setMembers(nextMembers)
    })

    return () => unsubscribe()
  }, [])

  async function handleAddMember(payload: AddMembersSubmission): Promise<void> {
    if (payload.mode === "invites") {
      const docs = await Promise.all(
        payload.rows.map(async (row) => {
          const docRef = await addDoc(collection(db, "memberInvites"), {
            email: row.email,
            payRate: row.payRate === "" ? null : Number(row.payRate),
            role: payload.role,
            projects: payload.projects,
            status: "Pending",
            teams: [],
            createdAt: serverTimestamp(),
            source: "members-modal",
          })

          const invite: Invite = {
            id: docRef.id,
            email: row.email,
            role: payload.role,
            teams: "None",
            projects: payload.projects.length,
            payment: row.payRate ? `$${row.payRate}/hr` : "No rate set",
            weeklyLimit: "No weekly limit",
            status: "Pending",
          }

          return invite
        })
      )

      setInvites((prev) => [...docs, ...prev])
      return
    }

    const docs = await Promise.all(
      payload.rows.map(async (row) => {
        const docRef = await addDoc(collection(db, "members"), {
          name: row.name,
          email: row.email,
          temporaryPassword: row.password,
          payRate: row.payRate === "" ? null : Number(row.payRate),
          role: payload.role,
          projects: payload.projects,
          status: "active",
          trackingStatus: "offline",
          teams: [],
          weeklyLimit: "No limit",
          createdAt: serverTimestamp(),
          source: "members-modal",
        })

        return docRef.id
      })
    )
  }

  const memberCount = members.length
  const inviteCount = invites.length

  async function handleRemoveMember(id: string): Promise<void> {
    await deleteDoc(doc(db, "members", id))
  }

  return (
    <div className="min-h-screen bg-slate-50/40">
      <div className="max-w-[1400px] mx-auto px-6 py-6 space-y-5">

        {/* Banner */}
        <AnimatePresence>
          {showBanner && (
            <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
              className="flex items-center justify-between px-5 py-3.5 bg-purple-50 border border-purple-200 rounded-xl">
              <p className="text-sm text-slate-700">Create teams to auto assign members to projects and delegate tasks to team leads</p>
              <div className="flex items-center gap-3 shrink-0">
                <button onClick={() => setShowBanner(false)} className="text-sm text-purple-600 font-medium hover:text-purple-700 transition-colors">Don't show again</button>
                <button className="px-4 py-1.5 bg-purple-600 text-white text-sm font-semibold rounded-lg hover:bg-purple-700 transition-colors">Try out it now</button>
                <button onClick={() => setShowBanner(false)} className="p-1 hover:bg-purple-100 rounded transition-colors"><X className="w-4 h-4 text-purple-400" /></button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Page header */}
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-light text-slate-800">
            {activeTab === "invites" ? "Invites" : "Members"}
          </h1>
          <button onClick={() => setShowOnboarding(true)} className="flex items-center gap-1.5 text-sm text-blue-500 font-medium hover:text-blue-600 transition-colors">
            <Users className="w-4 h-4" />Onboarding status
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-200 gap-6">
          {[
            { key: "members", label: `MEMBERS (${memberCount})` },
            { key: "invites", label: `INVITES (${inviteCount})` },
          ].map(tab => (
            <button key={tab.key} onClick={() => setActiveTab(tab.key as any)}
              className={cn("pb-3 text-sm font-semibold border-b-2 transition-colors", activeTab === tab.key ? "border-blue-500 text-blue-500" : "border-transparent text-slate-500 hover:text-slate-700")}>
              {tab.label}
            </button>
          ))}
        </div>

        {/* Seats info */}
        {activeTab === "members" && (
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <Info className="w-4 h-4 text-slate-400" />
            <span>Seats: <strong className="text-slate-700">9 paid</strong></span>
            <span className="text-slate-300">|</span>
            <span><strong className="text-slate-700">{memberCount} occupied</strong></span>
            <span className="text-slate-300">|</span>
            <span><strong className="text-slate-700">{9 - memberCount} open</strong></span>
          </div>
        )}

        {/* Tab content */}
        {activeTab === "members" ? (
          <MembersTab
            onShowFilters={() => setShowFilters(true)}
            onShowAdd={() => setShowAdd(true)}
            members={members}
            onRemoveMember={(id) => {
              void handleRemoveMember(id)
            }}
          />
        ) : (
          <InvitesTab onShowAdd={() => setShowAdd(true)} onShowOnboarding={() => setShowOnboarding(true)} invites={invites} onRemoveInvite={id => setInvites(prev => prev.filter(i => i.id !== id))} />
        )}
      </div>

      {/* Modals & panels */}
      <AnimatePresence>
        {showAdd && <AddMembersModal onClose={() => setShowAdd(false)} onAdd={handleAddMember} />}
        {showOnboarding && <OnboardingModal onClose={() => setShowOnboarding(false)} />}
        {showFilters && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 0.3 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black z-40" onClick={() => setShowFilters(false)} />
            <MemberFiltersPanel onClose={() => setShowFilters(false)} />
          </>
        )}
      </AnimatePresence>
    </div>
  )
}

