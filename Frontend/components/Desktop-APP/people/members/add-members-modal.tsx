"use client"

import { useEffect, useState, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { createPortal } from "react-dom"
import { X, Check, Info } from "lucide-react"
import { cn } from "@/lib/utils"
import { SimpleSelect, Toggle } from "./ui-primitives"
import {
  MAX_INVITES_PER_SUBMIT,
  PORTAL_DROPDOWN_BACKDROP_Z,
  PORTAL_DROPDOWN_MENU_Z,
  PROJECT_DROPDOWN_OPTION_CLASS,
  PROJECT_DROPDOWN_SCROLL_CLASS,
  PROJECTS_LIST,
  ROLES,
} from "./constants"
import type { AccountFormFields, AccountFormRow, AddMembersSubmission, MemberRole } from "./types"

export function AddMembersModal({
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

  // Create accounts state (single member; password is server-only)
  const [accountForm, setAccountForm] = useState<AccountFormFields>({
    firstName: "",
    lastName: "",
    email: "",
    payRate: "",
  })
  const [accountRole, setAccountRole] = useState<MemberRole>("Employee")
  const [accountProjects, setAccountProjects] = useState<string[]>([])
  const [sendWelcomeEmail, setSendWelcomeEmail] = useState(true)
  const inviteLink =
    typeof window !== "undefined" ? `${window.location.origin}/invite` : "/invite"

  function addInviteRow() {
    setInviteRows((prev) => (prev.length >= MAX_INVITES_PER_SUBMIT ? prev : [...prev, { email: "", payRate: "" }]))
  }
  function removeInviteRow(index: number) {
    setInviteRows((prev) => (prev.length <= 1 ? prev : prev.filter((_, i) => i !== index)))
  }
  function updateInvite(i: number, field: "email" | "payRate", val: string) {
    setInviteRows((prev) => prev.map((e, idx) => (idx === i ? { ...e, [field]: val } : e)))
  }
  function updateAccountField(field: keyof AccountFormFields, val: string) {
    setAccountForm((prev) => ({ ...prev, [field]: val }))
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

    const first = accountForm.firstName.trim()
    const last = accountForm.lastName.trim()
    const name = [first, last].filter(Boolean).join(" ").trim()
    const email = accountForm.email.trim()
    if (name.length === 0 || email.length === 0) return

    const rows: AccountFormRow[] = [{ name, email, payRate: accountForm.payRate.trim() }]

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
          <button
            type="button"
            className="text-sm text-blue-500 hover:underline"
            onClick={() => setSelected(PROJECTS_LIST)}
          >
            Select all
          </button>
        </div>
        <div className="relative">
          <div
            ref={triggerRef}
            onClick={() => setShowList((v) => !v)}
            className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm cursor-pointer hover:border-blue-400 transition-colors min-h-[42px] flex items-start flex-wrap gap-1"
          >
            {selected.length === 0 ? (
              <span className="text-slate-400">Select projects you want to add team members to</span>
            ) : (
              selected.map((p) => (
                <span
                  key={p}
                  className="flex items-center gap-1 px-2 py-0.5 bg-blue-50 text-blue-600 rounded-full text-xs font-medium"
                >
                  {p}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      setSelected(selected.filter((x) => x !== p))
                    }}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))
            )}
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
                        PORTAL_DROPDOWN_MENU_Z,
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
                        {PROJECTS_LIST.map((p) => (
                          <button
                            key={p}
                            type="button"
                            onClick={() =>
                              setSelected(selected.includes(p) ? selected.filter((x) => x !== p) : [...selected, p])
                            }
                            className={PROJECT_DROPDOWN_OPTION_CLASS}
                          >
                            <div
                              className={cn(
                                "w-4 h-4 rounded border-2 flex items-center justify-center shrink-0",
                                selected.includes(p) ? "bg-blue-500 border-blue-500" : "border-slate-300",
                              )}
                            >
                              {selected.includes(p) && <Check className="w-2.5 h-2.5 text-white" />}
                            </div>
                            <span className="min-w-0 truncate text-left">{p}</span>
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  </div>,
                  document.body,
                )}
              </>
            )}
          </AnimatePresence>
        </div>
      </div>
    )
  }

  const inputCls =
    "w-full px-2.5 py-2 border border-slate-200 rounded-lg text-xs text-slate-700 placeholder:text-slate-400 focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400 transition-colors"

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-6"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.96, y: 12, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.96, y: 12, opacity: 0 }}
        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
        className="bg-white rounded-2xl w-full max-w-[500px] max-h-[88vh] flex flex-col shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 pt-5 pb-4 border-b border-slate-100 shrink-0">
          <h2 className="text-lg font-bold text-slate-800">Add members</h2>
          <button onClick={onClose} className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors">
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>

        <div className="px-6 pt-3 pb-2.5 shrink-0">
          <div className="inline-flex bg-slate-100 rounded-xl p-1 gap-1">
            {(["Send invites", "Create account"] as const).map((m, i) => {
              const active = (i === 0 && mode === "invites") || (i === 1 && mode === "accounts")
              return (
                <button
                  key={m}
                  onClick={() => setMode(i === 0 ? "invites" : "accounts")}
                  className={cn(
                    "px-4 py-1.5 rounded-lg text-xs font-semibold transition-all",
                    active ? "bg-white shadow-sm text-slate-800" : "text-slate-500 hover:text-slate-700",
                  )}
                >
                  {m}
                </button>
              )
            })}
          </div>
        </div>

        <div
          className="flex-1 overflow-y-auto px-5 py-3.5 space-y-3.5 [&::-webkit-scrollbar]:hidden"
          style={{ msOverflowStyle: "none", scrollbarWidth: "none" }}
        >
          <AnimatePresence mode="wait">
            {mode === "invites" ? (
              <motion.div
                key="invites"
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 8 }}
                transition={{ duration: 0.15 }}
                className="space-y-4"
              >
                <p className="text-sm font-semibold text-slate-800">Invite via email</p>

                <div className="space-y-1.5">
                  {inviteRows.map((row, i) => (
                    <div key={i} className="flex gap-2.5">
                      <div className="flex-1 min-w-0">
                        {i === 0 && (
                          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 block">
                            EMAIL*
                          </label>
                        )}
                        <input
                          type="email"
                          value={row.email}
                          onChange={(e) => updateInvite(i, "email", e.target.value)}
                          placeholder="Add an email"
                          className={inputCls}
                        />
                      </div>
                      <div className="w-[152px] shrink-0">
                        {i === 0 && (
                          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 block">
                            PAY RATE
                          </label>
                        )}
                        <div className="flex">
                          <input
                            type="number"
                            value={row.payRate}
                            onChange={(e) => updateInvite(i, "payRate", e.target.value)}
                            placeholder="Rate"
                            className="flex-1 min-w-0 px-2.5 py-2 border border-r-0 border-slate-200 rounded-l-lg text-xs placeholder:text-slate-400 focus:outline-none focus:border-blue-400 transition-colors"
                          />
                          <span className="px-2.5 py-2 bg-slate-100 border border-slate-200 rounded-r-lg text-xs text-slate-500 whitespace-nowrap">
                            USD/hr
                          </span>
                        </div>
                      </div>
                      <div className="w-8 shrink-0">
                        {i === 0 && <div className="h-[18px]" />}
                        {inviteRows.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeInviteRow(i)}
                            className="h-8 w-8 flex items-center justify-center rounded-lg border border-slate-200 text-slate-400 hover:text-red-500 hover:border-red-200 hover:bg-red-50 transition-colors"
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
                  className="text-xs text-blue-500 hover:text-blue-600 font-semibold transition-colors disabled:text-slate-400 disabled:cursor-not-allowed"
                >
                  + Invite another
                </button>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">ROLE*</label>
                    <span className="text-sm text-blue-500 hover:underline cursor-pointer">Learn more</span>
                  </div>
                  <SimpleSelect value={role} onChange={(v) => setRole(v as MemberRole)} options={ROLES} portalToBody />
                </div>

                <ProjectSelector selected={selectedProjects} setSelected={setSelectedProjects} />
              </motion.div>
            ) : (
              <motion.div
                key="accounts"
                initial={{ opacity: 0, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
                transition={{ duration: 0.15 }}
                className="space-y-4"
              >
                <p className="text-sm font-semibold text-slate-800">Create member account</p>
                <p className="text-xs text-slate-500">
                  A one-time sign-in secret is created on the server only and is never sent to this page.
                </p>

                <div className="space-y-2.5 rounded-xl border border-slate-100 bg-slate-50 p-3">
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        FIRST NAME*
                      </label>
                      <input
                        type="text"
                        value={accountForm.firstName}
                        onChange={(e) => updateAccountField("firstName", e.target.value)}
                        placeholder="Jane"
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        LAST NAME*
                      </label>
                      <input
                        type="text"
                        value={accountForm.lastName}
                        onChange={(e) => updateAccountField("lastName", e.target.value)}
                        placeholder="Smith"
                        className={inputCls}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        EMAIL*
                      </label>
                      <input
                        type="email"
                        value={accountForm.email}
                        onChange={(e) => updateAccountField("email", e.target.value)}
                        placeholder="jane@company.com"
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        PAY RATE
                      </label>
                      <div className="flex">
                        <input
                          type="number"
                          value={accountForm.payRate}
                          onChange={(e) => updateAccountField("payRate", e.target.value)}
                          placeholder="Rate"
                          className="min-w-0 flex-1 rounded-l-lg border border-r-0 border-slate-200 px-2.5 py-2 text-xs transition-colors placeholder:text-slate-400 focus:border-blue-400 focus:outline-none"
                        />
                        <span className="whitespace-nowrap rounded-r-lg border border-slate-200 bg-slate-100 px-2.5 py-2 text-xs text-slate-500">
                          USD/hr
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">ROLE*</label>
                    <span className="text-sm text-blue-500 hover:underline cursor-pointer">Learn more</span>
                  </div>
                  <SimpleSelect
                    value={accountRole}
                    onChange={(v) => setAccountRole(v as MemberRole)}
                    options={ROLES}
                    portalToBody
                  />
                </div>

                <ProjectSelector selected={accountProjects} setSelected={setAccountProjects} />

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

        <div className="flex items-center justify-between px-6 py-3.5 border-t border-slate-100 bg-slate-50/50 shrink-0 rounded-b-2xl">
          {mode === "invites" ? (
            <button
              type="button"
              className="text-xs text-blue-500 hover:underline font-semibold"
              onClick={() => {
                if (typeof navigator !== "undefined" && navigator.clipboard) {
                  void navigator.clipboard.writeText(inviteLink)
                }
              }}
            >
              Copy invite link
            </button>
          ) : (
            <div />
          )}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-3.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-200 rounded-lg transition-colors disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSend}
              disabled={isSubmitting}
              className="px-5 py-1.5 bg-blue-500 text-white text-xs font-semibold rounded-lg hover:bg-blue-600 transition-colors disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? "Saving..." : mode === "invites" ? "Send" : "Create account"}
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}
