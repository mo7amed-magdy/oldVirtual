"use client"

import { useState, useMemo, useEffect, useRef, type Dispatch, type ReactNode, type SetStateAction } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { createPortal } from "react-dom"
import {
  Search, Download, Upload, SlidersHorizontal, ChevronDown, ChevronUp,
  X, Check, Settings, Users, Mail, Info, Send, MoreHorizontal,
  Pencil, Trash2, AlertCircle, ExternalLink, Table2, UserPlus,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { getApiBaseUrl } from "@/lib/api/url"

// ─── Types ──────────────────────────────────────────────────────────────────

type MemberStatus = "active" | "inactive" | "paused"
type MemberRole = "Admin" | "Manager" | "Employee" | "Viewer" | "User"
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
      sendWelcomeEmail: boolean
    }

interface OnboardingMember {
  email: string
  createdAccount: boolean
  downloadedApp: boolean
  trackedTime: boolean
}

// ─── Data ────────────────────────────────────────────────────────────────────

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
const ROLES: MemberRole[] = ["Admin", "Manager", "Employee", "Viewer"]
const MAX_INVITES_PER_SUBMIT = 3
/** Above modal overlays (z-50) so portaled dropdowns stack on top */
const PORTAL_DROPDOWN_BACKDROP_Z = "z-[55]"
const PORTAL_DROPDOWN_MENU_Z = "z-[60]"
/** Scroll area = exactly 3 rows (`h-11`); extra items scroll without clipping a partial row */
const PROJECT_DROPDOWN_SCROLL_CLASS =
  "max-h-[calc(3*2.75rem)] overflow-y-auto overscroll-y-contain [&::-webkit-scrollbar]:hidden"
const PROJECT_DROPDOWN_OPTION_CLASS =
  "h-11 shrink-0 box-border w-full flex items-center gap-2.5 px-3 text-sm text-slate-600 hover:bg-slate-50 transition-colors"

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

function SimpleSelect({
  value,
  onChange,
  options,
  portalToBody = false,
}: {
  value: string
  onChange: (v: string) => void
  options: string[]
  portalToBody?: boolean
}) {
  const [open, setOpen] = useState(false)
  const triggerRef = useRef<HTMLDivElement | null>(null)
  const [menuPos, setMenuPos] = useState({ top: 0, left: 0, width: 0 })

  useEffect(() => {
    if (!open || !portalToBody) return

    const updatePosition = () => {
      if (!triggerRef.current) return
      const rect = triggerRef.current.getBoundingClientRect()
      setMenuPos({
        top: rect.bottom + 6,
        left: rect.left,
        width: rect.width,
      })
    }

    updatePosition()
    window.addEventListener("resize", updatePosition)
    window.addEventListener("scroll", updatePosition, true)
    return () => {
      window.removeEventListener("resize", updatePosition)
      window.removeEventListener("scroll", updatePosition, true)
    }
  }, [open, portalToBody])

  return (
    <div className="relative" ref={triggerRef}>
      <button onClick={() => setOpen(v => !v)} className="w-full flex items-center justify-between px-3 py-2.5 bg-white border border-slate-200 rounded-lg text-sm text-slate-700 hover:border-blue-400 transition-colors">
        {value}<ChevronDown className="w-3.5 h-3.5 text-slate-400" />
      </button>
      <AnimatePresence>
        {open && (
          <>
            {!portalToBody && <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />}
            {portalToBody
              ? createPortal(
                <div className={cn("fixed inset-0 pointer-events-none", PORTAL_DROPDOWN_BACKDROP_Z)}>
                  <div className="absolute inset-0 pointer-events-auto" aria-hidden onClick={() => setOpen(false)} />
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.1 }}
                    className={cn("fixed pointer-events-auto bg-white rounded-xl border border-slate-100 shadow-lg py-1", PORTAL_DROPDOWN_MENU_Z)}
                    style={{ top: menuPos.top, left: menuPos.left, width: menuPos.width }}
                  >
                    {options.map(o => (
                      <button key={o} onClick={() => { onChange(o); setOpen(false) }}
                        className="w-full flex items-center justify-between px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 transition-colors">
                        {o}{o === value && <Check className="w-3.5 h-3.5 text-blue-500" />}
                      </button>
                    ))}
                  </motion.div>
                </div>,
                document.body
              )
              : (
                <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.1 }}
                  className="absolute left-0 top-full mt-1 z-20 w-full bg-white rounded-xl border border-slate-100 shadow-lg py-1">
                  {options.map(o => (
                    <button key={o} onClick={() => { onChange(o); setOpen(false) }}
                      className="w-full flex items-center justify-between px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 transition-colors">
                      {o}{o === value && <Check className="w-3.5 h-3.5 text-blue-500" />}
                    </button>
                  ))}
                </motion.div>
              )}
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
  const [role, setRole] = useState<MemberRole>("Employee")
  const [selectedProjects, setSelectedProjects] = useState<string[]>([])
  const [showProjectList, setShowProjectList] = useState(false)

  // Create accounts state
  const [accountRows, setAccountRows] = useState([{ name: "", email: "", password: "", payRate: "" }])
  const [accountRole, setAccountRole] = useState<MemberRole>("Employee")
  const [accountProjects, setAccountProjects] = useState<string[]>([])
  const [sendWelcomeEmail, setSendWelcomeEmail] = useState(true)
  const [showAccountProjectList, setShowAccountProjectList] = useState(false)
  const inviteLink = "https://app.hubstaff.com/organizations/invite"

  function addInviteRow() {
    setInviteRows((prev) => (prev.length >= MAX_INVITES_PER_SUBMIT ? prev : [...prev, { email: "", payRate: "" }]))
  }
  function removeInviteRow(index: number) {
    setInviteRows((prev) => (prev.length <= 1 ? prev : prev.filter((_, i) => i !== index)))
  }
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
        .slice(0, MAX_INVITES_PER_SUBMIT)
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
        sendWelcomeEmail,
      })
      onClose()
    } finally {
      setIsSubmitting(false)
    }
  }

  function ProjectSelector({ selected, setSelected }: { selected: string[]; setSelected: (v: string[]) => void }) {
    const [showList, setShowList] = useState(false)
    const triggerRef = useRef<HTMLDivElement | null>(null)
    const [menuPos, setMenuPos] = useState({ top: 0, left: 0, width: 0 })

    useEffect(() => {
      if (!showList) return

      const updatePosition = () => {
        if (!triggerRef.current) return
        const rect = triggerRef.current.getBoundingClientRect()
        setMenuPos({
          top: rect.bottom + 6,
          left: rect.left,
          width: rect.width,
        })
      }

      updatePosition()
      window.addEventListener("resize", updatePosition)
      window.addEventListener("scroll", updatePosition, true)
      return () => {
        window.removeEventListener("resize", updatePosition)
        window.removeEventListener("scroll", updatePosition, true)
      }
    }, [showList])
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
          <div ref={triggerRef} onClick={() => setShowList(v => !v)}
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
                {createPortal(
                  <div className={cn("fixed inset-0 pointer-events-none", PORTAL_DROPDOWN_BACKDROP_Z)}>
                    <div className="absolute inset-0 pointer-events-auto" aria-hidden onClick={() => setShowList(false)} />
                    <motion.div
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.1 }}
                      className={cn(
                        "fixed pointer-events-auto bg-white rounded-xl border border-slate-100 shadow-lg py-1",
                        PORTAL_DROPDOWN_MENU_Z
                      )}
                      style={{
                        top: menuPos.top,
                        left: menuPos.left,
                        width: menuPos.width,
                      }}
                    >
                      <div
                        className={PROJECT_DROPDOWN_SCROLL_CLASS}
                        style={{ msOverflowStyle: "none", scrollbarWidth: "none" }}
                      >
                        {PROJECTS_LIST.map(p => (
                          <button key={p} type="button"
                            onClick={() => setSelected(selected.includes(p) ? selected.filter(x => x !== p) : [...selected, p])}
                            className={PROJECT_DROPDOWN_OPTION_CLASS}
                          >
                            <div className={cn("w-4 h-4 rounded border-2 flex items-center justify-center shrink-0", selected.includes(p) ? "bg-blue-500 border-blue-500" : "border-slate-300")}>
                              {selected.includes(p) && <Check className="w-2.5 h-2.5 text-white" />}
                            </div>
                            <span className="min-w-0 truncate text-left">{p}</span>
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  </div>,
                  document.body
                )}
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
        className="bg-white rounded-2xl w-full max-w-[560px] max-h-[90vh] flex flex-col shadow-2xl overflow-hidden"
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
                      <div className="w-9 shrink-0">
                        {i === 0 && <div className="h-[18px]" />}
                        {inviteRows.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeInviteRow(i)}
                            className="h-9 w-9 flex items-center justify-center rounded-lg border border-slate-200 text-slate-400 hover:text-red-500 hover:border-red-200 hover:bg-red-50 transition-colors"
                            aria-label="Remove invite row"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={addInviteRow}
                  disabled={inviteRows.length >= MAX_INVITES_PER_SUBMIT}
                  className="text-sm text-blue-500 hover:text-blue-600 font-semibold transition-colors disabled:text-slate-400 disabled:cursor-not-allowed"
                >
                  + Invite another
                </button>

                {/* Role */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">ROLE*</label>
                    <span className="text-sm text-blue-500 hover:underline cursor-pointer">Learn more</span>
                  </div>
                  <SimpleSelect value={role} onChange={v => setRole(v as MemberRole)} options={ROLES} portalToBody />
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
                  <SimpleSelect value={accountRole} onChange={v => setAccountRole(v as MemberRole)} options={ROLES} portalToBody />
                </div>

                {/* Projects */}
                <ProjectSelector selected={accountProjects} setSelected={setAccountProjects} />

                {/* Extra option */}
                <label className="flex items-start justify-between gap-3 cursor-pointer group">
                  <div>
                    <p className="text-sm font-medium text-slate-700">Send welcome email</p>
                    <p className="text-xs text-slate-400 mt-0.5">Notify the member with their login credentials</p>
                  </div>
                  <div className="shrink-0 mt-0.5">
                    <Toggle checked={sendWelcomeEmail} onChange={() => setSendWelcomeEmail((prev) => !prev)} />
                  </div>
                </label>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer — fixed */}
        <div className="flex items-center justify-between px-7 py-4 border-t border-slate-100 bg-slate-50/50 shrink-0 rounded-b-2xl">
          {mode === "invites"
            ? (
              <button
                type="button"
                className="text-sm text-blue-500 hover:underline font-semibold"
                onClick={() => {
                  if (typeof navigator !== "undefined" && navigator.clipboard) {
                    void navigator.clipboard.writeText(inviteLink)
                  }
                }}
              >
                Copy invite link
              </button>
            )
            : <div />
          }
          <div className="flex items-center gap-2.5">
            <button type="button" onClick={onClose} disabled={isSubmitting} className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-200 rounded-lg transition-colors disabled:opacity-60">Cancel</button>
            <button type="button" onClick={() => void handleSend()} disabled={isSubmitting}
              className="px-6 py-2 bg-blue-500 text-white text-sm font-semibold rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-60">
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

function BatchActionsDropdown({
  disabled,
  selectedIds,
  onRemoveMembers,
}: {
  disabled: boolean
  selectedIds: string[]
  onRemoveMembers: (ids: string[]) => Promise<void>
}) {
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (disabled) setOpen(false)
  }, [disabled])

  const groups = [
    { label: null, items: [{ label: "Import list to bulk update", icon: <Upload className="w-3.5 h-3.5" /> }] },
    { label: "BATCH EDIT MEMBERS", items: [
      { label: "Edit pay rate" },
      { label: "Edit bill rate" },
      { label: "Edit pay period" },
      { label: "Manage weekly limit" },
      { label: "Manage daily limit" },
      { label: "Remove member", danger: true, action: "remove" as const },
    ]},
  ]
  return (
    <div className="relative">
      <button type="button" disabled={disabled || busy} onClick={() => setOpen((v) => !v)}
        className={cn(
          "flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition-colors",
          disabled ? "cursor-not-allowed opacity-50" : "hover:bg-slate-50"
        )}>
        Batch actions<ChevronDown className="h-4 w-4 text-slate-500" />
      </button>
      <AnimatePresence>
        {open && !disabled && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
            <motion.div initial={{ opacity: 0, scale: 0.95, y: -4 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: -4 }} transition={{ duration: 0.12 }}
              className="absolute left-0 top-10 z-20 w-56 rounded-xl border border-slate-100 bg-white py-2 shadow-lg">
              {groups.map((group, gi) => (
                <div key={gi}>
                  {group.label && <div className="px-4 pt-3 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">{group.label}</div>}
                  {gi > 0 && <div className="my-1 border-t border-slate-100" />}
                  {group.items.map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      disabled={busy}
                      onClick={() => {
                        const action = (item as { action?: string }).action
                        if (action === "remove") {
                          setBusy(true)
                          void onRemoveMembers(selectedIds).finally(() => {
                            setBusy(false)
                            setOpen(false)
                          })
                          return
                        }
                        setOpen(false)
                      }}
                      className={cn(
                        "flex w-full items-center gap-2.5 px-4 py-2 text-sm transition-colors hover:bg-slate-50",
                        (item as { danger?: boolean }).danger ? "text-red-500 hover:bg-red-50" : "text-slate-600",
                      )}
                    >
                      {(item as { icon?: ReactNode }).icon}{item.label}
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
  members,
  onRemoveMember,
  enabledCols,
  selected,
  setSelected,
  search,
}: {
  members: Member[]
  onRemoveMember: (id: string) => void
  enabledCols: Set<string>
  selected: Set<string>
  setSelected: Dispatch<SetStateAction<Set<string>>>
  search: string
}) {
  const filtered = useMemo(() => members.filter(m => m.name.toLowerCase().includes(search.toLowerCase()) || m.email.toLowerCase().includes(search.toLowerCase())), [members, search])
  const allSelected = filtered.length > 0 && filtered.every(m => selected.has(m.id))

  function toggleAll() {
    if (allSelected) setSelected(new Set())
    else setSelected(new Set(filtered.map(m => m.id)))
  }
  function toggleOne(id: string) { setSelected(prev => { const s = new Set(prev); s.has(id) ? s.delete(id) : s.add(id); return s }) }

  return (
    <div className="space-y-4">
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

function InvitesTab({ invites, onRemoveInvite }: {
  invites: Invite[]
  onRemoveInvite: (id: string) => void
}) {
  const [search, setSearch] = useState("")
  const filtered = invites.filter(i => i.email.toLowerCase().includes(search.toLowerCase()))

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative max-w-xs flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search invites"
            className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-blue-400/20 focus:border-blue-400" />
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
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void onRemoveInvite(invite.id)}
                      className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 transition-colors"
                    >
                      Remove
                    </button>
                    <div className="relative inline-block">
                      <button type="button" className="flex items-center gap-1.5 px-3 py-1.5 border border-slate-200 rounded-lg text-sm text-slate-600 hover:bg-slate-50 transition-colors">
                        Actions<ChevronDown className="w-3.5 h-3.5" />
                      </button>
                    </div>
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
  const [invites, setInvites] = useState<Invite[]>([])
  const [members, setMembers] = useState<Member[]>([])
  const [membersApiError, setMembersApiError] = useState<string | null>(null)
  const memberImportInputRef = useRef<HTMLInputElement>(null)
  const [showMemberColPicker, setShowMemberColPicker] = useState(false)
  const [enabledCols, setEnabledCols] = useState<Set<string>>(
    new Set(["status", "role", "projects", "payment", "limits", "tracking_status", "date_added"])
  )

  function toggleMemberCol(key: string) {
    setEnabledCols((prev) => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }

  const [memberRowSelected, setMemberRowSelected] = useState<Set<string>>(new Set())
  const [memberSearch, setMemberSearch] = useState("")

  useEffect(() => {
    if (activeTab !== "members") {
      setMemberRowSelected(new Set())
      setMemberSearch("")
    }
  }, [activeTab])

  useEffect(() => {
    const base = getApiBaseUrl()
    let cancelled = false

    void (async () => {
      try {
        const res = await fetch(`${base}/api/members`)
        const body = (await res.json().catch(() => ({}))) as { members?: Member[]; error?: string; details?: string }
        if (cancelled) return
        if (!res.ok) {
          const hint =
            res.status === 503
              ? "Backend cannot reach Firebase. Add Firebase Admin credentials to Backend/.env (see Backend/.env.example)."
              : (typeof body.error === "string" ? body.error : `Request failed (${res.status})`)
          setMembersApiError(typeof body.details === "string" ? `${hint} ${body.details}` : hint)
          return
        }
        if (Array.isArray(body.members)) {
          setMembers(body.members)
          setMembersApiError(null)
        }
      } catch {
        if (!cancelled) {
          setMembersApiError(
            "Cannot reach the API. Start the Backend (`cd Backend && npm run dev`) and set NEXT_PUBLIC_API_URL if it is not on port 3001.",
          )
        }
      }
    })()

    const source = new EventSource(`${base}/api/members/events`)

    source.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data) as { members?: Member[] }
        if (Array.isArray(payload.members)) {
          setMembers(payload.members)
          setMembersApiError(null)
        }
      } catch {
        /* ignore malformed SSE payloads */
      }
    }

    return () => {
      cancelled = true
      source.close()
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    const base = getApiBaseUrl()

    void (async () => {
      try {
        const res = await fetch(`${base}/api/member-invites`)
        if (!res.ok) return
        const body = (await res.json()) as { invites?: Invite[] }
        if (cancelled || !Array.isArray(body.invites)) return
        setInvites(body.invites)
      } catch {
        /* keep empty list on failure */
      }
    })()

    return () => {
      cancelled = true
    }
  }, [])

  async function handleAddMember(payload: AddMembersSubmission): Promise<void> {
    const base = getApiBaseUrl()
    const res = await fetch(`${base}/api/members`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })

    if (!res.ok) {
      const text = await res.text()
      throw new Error(text || `Failed to add members (${res.status})`)
    }

    if (payload.mode === "invites") {
      const body = (await res.json()) as { invites?: Invite[] }
      const created = body.invites
      if (Array.isArray(created)) {
        setInvites((prev) => [...created, ...prev])
      }
      return
    }

    await res.json()
  }

  async function handleRemoveMember(id: string): Promise<void> {
    const base = getApiBaseUrl()
    const res = await fetch(`${base}/api/members/${encodeURIComponent(id)}`, {
      method: "DELETE",
    })
    if (!res.ok) {
      const text = await res.text()
      throw new Error(text || `Failed to remove member (${res.status})`)
    }
  }

  async function handleRemoveMembersBatch(ids: string[]): Promise<void> {
    if (ids.length === 0) return
    const base = getApiBaseUrl()
    const res = await fetch(`${base}/api/members/batch-delete`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids }),
    })
    if (!res.ok) {
      const text = await res.text()
      throw new Error(text || `Failed to remove members (${res.status})`)
    }
    setMemberRowSelected(new Set())
  }

  async function handleRemoveInvite(id: string): Promise<void> {
    const base = getApiBaseUrl()
    const res = await fetch(`${base}/api/member-invites/${encodeURIComponent(id)}`, {
      method: "DELETE",
    })
    if (!res.ok) {
      const text = await res.text()
      throw new Error(text || `Failed to remove invite (${res.status})`)
    }
    setInvites((prev) => prev.filter((i) => i.id !== id))
  }

  const memberCount = members.length
  const inviteCount = invites.length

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

        {membersApiError && (
          <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm text-amber-950" role="alert">
            {membersApiError}
          </div>
        )}

        <input ref={memberImportInputRef} type="file" accept=".csv,.xlsx,.xls" className="hidden" aria-hidden />

        <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2 border-b border-slate-200 pb-3">
          <div className="flex gap-6 shrink-0">
            {[
              { key: "members" as const, label: `MEMBERS (${memberCount})` },
              { key: "invites" as const, label: `INVITES (${inviteCount})` },
            ].map((tab) => (
              <button key={tab.key} type="button" onClick={() => setActiveTab(tab.key)}
                className={cn("pb-3 text-sm font-semibold border-b-2 transition-colors", activeTab === tab.key ? "border-blue-500 text-blue-500" : "border-transparent text-slate-500 hover:text-slate-700")}>
                {tab.label}
              </button>
            ))}
          </div>
          <div className="flex shrink-0 items-center gap-3 pb-0.5">
            <button type="button" onClick={() => setShowOnboarding(true)} className="flex items-center gap-1.5 text-sm text-blue-500 font-medium hover:text-blue-600 transition-colors">
              <Users className="w-4 h-4" />Onboarding status
            </button>
            {activeTab === "members" && (
              <BatchActionsDropdown
                disabled={memberRowSelected.size === 0}
                selectedIds={[...memberRowSelected]}
                onRemoveMembers={handleRemoveMembersBatch}
              />
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 pt-3">
          {activeTab === "members" ? (
            <>
              <div className="relative min-w-0 max-w-xs flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input value={memberSearch} onChange={(e) => setMemberSearch(e.target.value)} placeholder="Search members"
                  className="w-full rounded-full border border-slate-200 bg-white py-2 pl-10 pr-4 text-sm transition-colors focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-400/20" />
              </div>
              <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
              <button type="button" onClick={() => setShowFilters(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-800 shadow-sm hover:bg-slate-50 transition-colors">
                <SlidersHorizontal className="w-4 h-4 text-slate-600" />
                Filters
              </button>
              <div className="relative">
                <div className="inline-flex rounded-lg border border-slate-200 bg-white shadow-sm overflow-hidden divide-x divide-slate-200">
                  <button type="button" onClick={() => setShowAdd(true)}
                    className="inline-flex items-center gap-1.5 bg-white px-3.5 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 transition-colors">
                    <Send className="w-4 h-4 text-slate-600" />
                    Send
                  </button>
                  <button type="button" onClick={() => memberImportInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 bg-white px-3.5 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 transition-colors">
                    <Upload className="w-4 h-4 text-slate-600" />
                    Import
                  </button>
                  <button type="button"
                    className="inline-flex items-center gap-1.5 bg-white px-3.5 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 transition-colors">
                    <Download className="w-4 h-4 text-slate-600" />
                    Export
                  </button>
                  <button type="button" onClick={() => setShowMemberColPicker((v) => !v)}
                    className="inline-flex items-center gap-1.5 bg-white px-3.5 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 transition-colors">
                    <Table2 className="w-4 h-4 text-slate-600" />
                    Columns
                  </button>
                </div>
                <AnimatePresence>
                  {showMemberColPicker && (
                    <>
                      <div className="fixed inset-0 z-10" onClick={() => setShowMemberColPicker(false)} />
                      <motion.div initial={{ opacity: 0, scale: 0.95, y: -4 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: -4 }} transition={{ duration: 0.12 }}
                        className="absolute right-0 top-full z-20 mt-1 w-56 rounded-xl border border-slate-100 bg-white py-1 shadow-xl">
                        {ALL_MEMBER_COLS.map((col) => (
                          <button key={col.key} type="button" onClick={() => toggleMemberCol(col.key)}
                            className="flex w-full items-center justify-between px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors">
                            {col.label}
                            {enabledCols.has(col.key) && <Check className="h-4 w-4 text-slate-500" />}
                          </button>
                        ))}
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>
              </div>
              </div>
            </>
          ) : (
            <>
              <div className="min-w-0 flex-1" />
              <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
              <button type="button" onClick={() => setShowFilters(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-800 shadow-sm hover:bg-slate-50 transition-colors">
                <SlidersHorizontal className="w-4 h-4 text-slate-600" />
                Filters
              </button>
              <button type="button" onClick={() => setShowAdd(true)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-500 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-600 transition-colors">
                <UserPlus className="w-4 h-4" />
                Invite member
              </button>
              </div>
            </>
          )}
        </div>

        {activeTab === "members" ? (
          <MembersTab
            members={members}
            enabledCols={enabledCols}
            selected={memberRowSelected}
            setSelected={setMemberRowSelected}
            search={memberSearch}
            onRemoveMember={(id) => {
              void handleRemoveMember(id)
            }}
          />
        ) : (
          <InvitesTab invites={invites} onRemoveInvite={(id) => void handleRemoveInvite(id)} />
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


