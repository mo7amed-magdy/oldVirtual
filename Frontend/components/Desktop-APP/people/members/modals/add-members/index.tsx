"use client"

import { useCallback, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { X, Share2, Check } from "lucide-react"
import { cn } from "@/lib/utils"
import { MAX_INVITES_PER_SUBMIT } from "@/constants/people/members"
import type { AddMembersSubmission, MemberRole, AccountFormFields, InviteFormRow } from "@/types/people/members"
import { InviteForm } from "./invite-form"
import { AccountForm } from "./account-form"
import { createOpenInviteLink, validateEmailsForAddMembers } from "@/lib/api/members"
import { NotifyToastHost } from "@/components/Desktop-APP/notify-toast-host"
import type { NotifyAlertTone } from "@/components/Desktop-APP/ui/alert-notify"

export interface AddMembersModalProps {
  onClose: () => void
  onAdd: (payload: AddMembersSubmission) => Promise<void>
}

export function AddMembersModal({ onClose, onAdd }: AddMembersModalProps) {
  const [mode, setMode] = useState<"invites" | "accounts">("invites")
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Send invites state
  const [inviteRows, setInviteRows] = useState<InviteFormRow[]>([{ email: "", payRate: "" }])
  const [inviteRole, setInviteRole] = useState<MemberRole>("Employee")
  const [inviteProjects, setInviteProjects] = useState<string[]>([])

  // Create accounts state
  const [accountForm, setAccountForm] = useState<AccountFormFields>({
    firstName: "",
    lastName: "",
    email: "",
    payRate: "",
  })
  const [accountRole, setAccountRole] = useState<MemberRole>("Employee")
  const [accountProjects, setAccountProjects] = useState<string[]>([])
  const [sendWelcomeEmail, setSendWelcomeEmail] = useState(true)
  const [copiedLink, setCopiedLink] = useState(false)
  const [linkBusy, setLinkBusy] = useState(false)
  const [toast, setToast] = useState<{ message: string; title: string; tone: NotifyAlertTone } | null>(null)
  const dismissToast = useCallback(() => {
    setToast(null)
  }, [])

  function addInviteRow() {
    setInviteRows((prev) => (prev.length >= MAX_INVITES_PER_SUBMIT ? prev : [...prev, { email: "", payRate: "" }]))
  }

  function removeInviteRow(index: number) {
    setInviteRows((prev) => (prev.length <= 1 ? prev : prev.filter((_, i) => i !== index)))
  }

  function updateInviteRow(i: number, field: "email" | "payRate", val: string) {
    setInviteRows((prev) => prev.map((e, idx) => (idx === i ? { ...e, [field]: val } : e)))
  }

  function updateAccountField(field: keyof AccountFormFields, val: string) {
    setAccountForm((prev) => ({ ...prev, [field]: val }))
  }

  async function copyInviteLink() {
    setLinkBusy(true)
    try {
      const origin = typeof window !== "undefined" ? window.location.origin : ""
      const firstPay = Number.parseFloat(inviteRows.find((r) => r.payRate.trim())?.payRate ?? "0") || 0
      const { inviteUrl } = await createOpenInviteLink({
        role: inviteRole,
        projects: inviteProjects,
        payRate: firstPay,
        appOrigin: origin,
        createdBy: "add-members-share",
      })
      await navigator.clipboard.writeText(inviteUrl)
      setCopiedLink(true)
      setTimeout(() => setCopiedLink(false), 2000)
      setToast({
        message: "Invite link copied to clipboard.",
        title: "Add members",
        tone: "info",
      })
    } catch {
      setToast({
        message: "Could not copy the invite link. Check permissions and try again.",
        title: "Add members",
        tone: "error",
      })
    } finally {
      setLinkBusy(false)
    }
  }

  async function handleSend() {
    if (isSubmitting) return
    setToast(null)

    if (mode === "invites") {
      const rows = inviteRows
        .map((row) => ({ email: row.email.trim(), payRate: row.payRate.trim() }))
        .filter((row) => row.email.length > 0)
        .slice(0, MAX_INVITES_PER_SUBMIT)
      if (rows.length === 0) return

      setIsSubmitting(true)
      try {
        const emails = rows.map((r) => r.email)
        const seen = new Set<string>()
        for (const em of emails) {
          const k = em.toLowerCase()
          if (seen.has(k)) {
            setToast({ message: `Duplicate email in this list: ${em}`, title: "Add members", tone: "error" })
            return
          }
          seen.add(k)
        }
        const check = await validateEmailsForAddMembers(emails)
        if (!check.allOk) {
          const bad = check.results.filter((r) => !r.ok)
          setToast({
            message: bad.map((r) => (r.message ? `${r.email}: ${r.message}` : r.email)).join("\n"),
            title: "Add members",
            tone: "error",
          })
          return
        }
        await onAdd({
          mode: "invites",
          rows,
          role: inviteRole,
          projects: inviteProjects,
        })
        onClose()
      } catch (e) {
        setToast({
          message: e instanceof Error ? e.message : "Email check failed.",
          title: "Add members",
          tone: "error",
        })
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

    setIsSubmitting(true)
    try {
      const check = await validateEmailsForAddMembers([email])
      if (!check.allOk) {
        const r = check.results[0]
        setToast({
          message: r?.message || "This email cannot be used for a new account yet.",
          title: "Add members",
          tone: "error",
        })
        return
      }
      const rows = [{ name, email, payRate: accountForm.payRate.trim() }]
      await onAdd({
        mode: "accounts",
        rows,
        role: accountRole,
        projects: accountProjects,
        sendWelcomeEmail,
      })
      onClose()
    } catch (e) {
      setToast({
        message: e instanceof Error ? e.message : "Email check failed.",
        title: "Add members",
        tone: "error",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <>
    <NotifyToastHost
      message={toast?.message ?? null}
      onDismiss={dismissToast}
      title={toast?.title ?? "Add members"}
      tone={toast?.tone ?? "error"}
    />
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
              >
                <InviteForm
                  inviteRows={inviteRows}
                  role={inviteRole}
                  selectedProjects={inviteProjects}
                  onAddRow={addInviteRow}
                  onRemoveRow={removeInviteRow}
                  onUpdateRow={updateInviteRow}
                  onRoleChange={setInviteRole}
                  onProjectsChange={setInviteProjects}
                />
              </motion.div>
            ) : (
              <motion.div
                key="accounts"
                initial={{ opacity: 0, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
                transition={{ duration: 0.15 }}
              >
                <AccountForm
                  form={accountForm}
                  role={accountRole}
                  selectedProjects={accountProjects}
                  sendWelcomeEmail={sendWelcomeEmail}
                  onUpdateField={updateAccountField}
                  onRoleChange={setAccountRole}
                  onProjectsChange={setAccountProjects}
                  onToggleWelcomeEmail={() => setSendWelcomeEmail((v) => !v)}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="px-6 py-4 border-t border-slate-100 flex justify-between items-center shrink-0">
          {mode === "invites" && (
            <button
              type="button"
              disabled={linkBusy}
              onClick={() => void copyInviteLink()}
              className={cn(
                "flex items-center gap-2 text-xs font-medium transition-colors disabled:opacity-50",
                copiedLink ? "text-green-600" : "text-blue-500 hover:text-blue-600",
              )}
            >
              {linkBusy ? (
                "Generating…"
              ) : copiedLink ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  Link copied!
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5" />
                  Share invite link
                </>
              )}
            </button>
          )}
          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-800 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={() => void handleSend()}
              disabled={isSubmitting}
              className="px-5 py-2 bg-blue-500 text-white rounded-lg text-sm font-semibold hover:bg-blue-600 transition-colors disabled:opacity-50"
            >
              {isSubmitting ? "Sending…" : mode === "invites" ? "Send invites" : "Create account"}
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
    </>
  )
}
