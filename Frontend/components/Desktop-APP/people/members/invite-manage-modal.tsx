"use client"

import { useEffect, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { ChevronDown, ChevronLeft, KeyRound, Mail, Settings } from "lucide-react"
import { cn } from "@/lib/utils"
import {
  ALL_MEMBER_ROLES,
  MANAGE_MODAL_TABS,
  MODAL_INPUT,
  MODAL_INPUT_GROUP,
  MODAL_INPUT_GROUP_FIELD,
  MODAL_INPUT_GROUP_SUFFIX,
  MODAL_LABEL,
  PAY_PERIODS,
} from "./constants"
import type { Invite, InvitePatchBody, MemberEntryAction, MemberManageTab, MemberRole } from "./types"
import {
  inviteWeeklyLimitPayloadFromInput,
  memberEntryToTab,
  parseUsdHrPayment,
  weeklyLimitInputFromStored,
} from "./utils"
import { SimpleSelect } from "./ui-primitives"


export function InviteManageModal({
  open,
  openEntry,
  invite,
  onClose,
  onPatchInvite,
  onRemoveInvite,
  onNavigate,
}: {
  open: boolean
  openEntry: MemberEntryAction
  invite: Invite
  onClose: () => void
  onPatchInvite: (id: string, body: InvitePatchBody) => Promise<void>
  onRemoveInvite: (id: string) => void | Promise<void>
  onNavigate?: (id: string) => void
}) {
  const [activeTab, setActiveTab] = useState<MemberManageTab>("info")
  const [headerMenuOpen, setHeaderMenuOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [removeConfirm, setRemoveConfirm] = useState(false)

  const [editEmail, setEditEmail] = useState("")
  const [role, setRole] = useState<MemberRole>("Employee")
  const [payRate, setPayRate] = useState("")
  const [weeklyLimit, setWeeklyLimit] = useState("")
  const [paySegment, setPaySegment] = useState<"pay" | "bill">("pay")
  const [payPeriod, setPayPeriod] = useState("None")

  useEffect(() => {
    if (!open) return
    setSaveError(null)
    setHeaderMenuOpen(false)
    setActiveTab(memberEntryToTab(openEntry))
    setRemoveConfirm(openEntry === "remove-member")
    setEditEmail(invite.email)
    setRole(invite.role)
    setPayRate(parseUsdHrPayment(invite.payment))
    setWeeklyLimit(weeklyLimitInputFromStored(invite.weeklyLimit))
    setPaySegment("pay")
    setPayPeriod("None")
  }, [open, openEntry, invite.id, invite.email, invite.role, invite.payment, invite.weeklyLimit])

  async function handleSave() {
    const body: InvitePatchBody = {}
    const em = editEmail.trim()
    if (em && em !== invite.email) body.email = em
    const pr = Number(payRate)
    const curStr = parseUsdHrPayment(invite.payment)
    const curNum = curStr === "" ? 0 : Number(curStr)
    if (Number.isFinite(pr) && pr >= 0 && pr !== curNum) body.payRate = pr
    const nextInvLim = inviteWeeklyLimitPayloadFromInput(weeklyLimit)
    const prevInvLim = inviteWeeklyLimitPayloadFromInput(weeklyLimitInputFromStored(invite.weeklyLimit))
    if (nextInvLim !== prevInvLim) body.weeklyLimit = nextInvLim
    if (role !== invite.role) body.role = role

    if (Object.keys(body).length === 0) {
      onClose()
      return
    }
    setBusy(true)
    setSaveError(null)
    try {
      await onPatchInvite(invite.id, body)
      onClose()
    } catch (e) {
      setSaveError(e instanceof Error ? e.message : "Save failed")
    } finally {
      setBusy(false)
    }
  }

  async function handleRemove() {
    setBusy(true)
    try {
      await Promise.resolve(onRemoveInvite(invite.id))
      onClose()
    } finally {
      setBusy(false)
    }
  }

  function onHeaderResetPassword() {
    setHeaderMenuOpen(false)
    setActiveTab("settings")
    setTimeout(() => {
      document.getElementById("invite-reset-password")?.scrollIntoView({ behavior: "smooth", block: "center" })
    }, 50)
  }

  function onHeaderManageProfile() {
    setHeaderMenuOpen(false)
    try {
      sessionStorage.setItem("vt-settings-members-pending", JSON.stringify({ tab: "custom" }))
      sessionStorage.setItem("vt-custom-fields-sub", "profile")
    } catch {
      /* private mode */
    }
    onNavigate?.("settings-members")
    onClose()
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-70 flex items-center justify-center bg-black/50 p-3 sm:p-6"
          onClick={() => !busy && onClose()}
        >
          <motion.div
            initial={{ scale: 0.97, opacity: 0, y: 10 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.97, opacity: 0, y: 10 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="flex max-h-[min(90vh,52rem)] w-full max-w-208 flex-col rounded-2xl bg-white shadow-2xl min-h-0"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-3.5">
              <div className="flex min-w-0 flex-1 flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => !busy && onClose()}
                  className="flex shrink-0 items-center gap-1 text-sm font-medium text-slate-500 hover:text-slate-800"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Invites
                </button>
                <span className="hidden text-slate-300 sm:inline">/</span>
                <h1 className="truncate text-base font-bold text-slate-900 sm:text-lg">{invite.email}</h1>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setHeaderMenuOpen((v) => !v)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50"
                  >
                    Actions
                    <ChevronDown className="h-4 w-4 text-slate-500" />
                  </button>
                  {headerMenuOpen && (
                    <>
                      <div className="fixed inset-0 z-72" aria-hidden onClick={() => setHeaderMenuOpen(false)} />
                      <div className="absolute right-0 top-full z-81 mt-1 w-52 rounded-xl border border-slate-100 bg-white py-1 shadow-xl">
                        <button
                          type="button"
                          onClick={onHeaderResetPassword}
                          className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-slate-600 hover:bg-slate-50"
                        >
                          <KeyRound className="h-4 w-4 shrink-0 text-slate-400" />
                          Reset password…
                        </button>
                        <button
                          type="button"
                          onClick={onHeaderManageProfile}
                          className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-slate-600 hover:bg-slate-50"
                        >
                          <Settings className="h-4 w-4 shrink-0 text-slate-400" />
                          Manage profile fields
                        </button>
                      </div>
                    </>
                  )}
                </div>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleSave()}
                  className="rounded-lg bg-blue-500 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-600 disabled:opacity-60"
                >
                  {busy ? "Saving…" : "Save changes"}
                </button>
              </div>
            </div>

            <div className="shrink-0 overflow-x-auto border-b border-slate-200 px-4">
              <div className="flex min-w-max gap-1">
                {MANAGE_MODAL_TABS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setActiveTab(t.id)}
                    className={cn(
                      "border-b-2 px-3 py-3 text-xs font-semibold tracking-wide transition-colors sm:px-4 sm:text-sm",
                      activeTab === t.id
                        ? "border-blue-500 text-blue-600"
                        : "border-transparent text-slate-500 hover:text-slate-800",
                    )}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-4 border-b border-slate-100 bg-slate-50/40 px-5 py-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-100">
                <Mail className="h-6 w-6 text-blue-500" />
              </div>
              <div className="hidden h-10 w-px shrink-0 bg-slate-200 sm:block" aria-hidden />
              <div className="min-w-0 flex-1 text-sm leading-snug">
                <span className="font-semibold text-slate-900">
                  {invite.email.includes("@") ? invite.email.split("@")[0] : invite.email}
                </span>
                <span className="text-slate-400"> , </span>
                <span className="break-all text-slate-600">{invite.email}</span>
              </div>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6">
              {saveError && (
                <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">{saveError}</div>
              )}

              {activeTab === "info" && (
                <div className="space-y-4">
                  <label className={MODAL_LABEL}>Email</label>
                  <input type="email" value={editEmail} onChange={(e) => setEditEmail(e.target.value)} className={MODAL_INPUT} />
                  <p className="text-xs text-slate-400">Changing the email updates the invitation destination.</p>
                </div>
              )}

              {activeTab === "employment" && (
                <p className="text-sm text-slate-600">
                  Employment details can be completed after this person accepts the invite and becomes a member.
                </p>
              )}

              {activeTab === "roles" && (
                <div className="space-y-6">
                  <div>
                    <label className={MODAL_LABEL}>
                      Role <span className="text-red-500">*</span>
                    </label>
                    <SimpleSelect
                      value={role}
                      onChange={(v) => setRole(v as MemberRole)}
                      options={[...ALL_MEMBER_ROLES]}
                      portalToBody
                    />
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-600">
                    Projects on invite: {invite.projects}
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-600">
                    Teams: {invite.teams}
                  </div>
                </div>
              )}

              {activeTab === "payBill" && (
                <div className="space-y-6">
                  <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5">
                    <button
                      type="button"
                      onClick={() => setPaySegment("pay")}
                      className={cn(
                        "rounded-md px-4 py-1.5 text-xs font-semibold transition-all",
                        paySegment === "pay" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500",
                      )}
                    >
                      Pay rate
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaySegment("bill")}
                      className={cn(
                        "rounded-md px-4 py-1.5 text-xs font-semibold transition-all",
                        paySegment === "bill" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500",
                      )}
                    >
                      Bill rate
                    </button>
                  </div>
                  <div>
                    <span className={MODAL_LABEL}>Pay period</span>
                    <SimpleSelect value={payPeriod} onChange={setPayPeriod} options={PAY_PERIODS} portalToBody />
                  </div>
                  {paySegment === "pay" ? (
                    <div>
                      <label className={MODAL_LABEL}>Pay rate</label>
                      <div className="flex">
                        <input
                          type="number"
                          min={0}
                          step={0.01}
                          value={payRate}
                          onChange={(e) => setPayRate(e.target.value)}
                          className={cn(MODAL_INPUT, "rounded-r-none border-r-0")}
                        />
                        <span className="flex items-center rounded-r-lg border border-l-0 border-slate-200 bg-slate-100 px-3 text-xs text-slate-500">
                          USD/hr
                        </span>
                      </div>
                    </div>
                  ) : (
                    <p className="text-sm text-slate-500">Bill rate can be set after the member joins.</p>
                  )}
                </div>
              )}

              {activeTab === "workLimits" && (
                <div className="space-y-2">
                  <label className={MODAL_LABEL}>Weekly limit</label>
                  <p className="text-xs text-slate-500">Hours allowed to work weekly (this value is saved).</p>
                  <div className={MODAL_INPUT_GROUP}>
                    <input
                      type="number"
                      min={0}
                      step={0.25}
                      inputMode="decimal"
                      value={weeklyLimit}
                      onChange={(e) => setWeeklyLimit(e.target.value)}
                      placeholder="No limit"
                      className={MODAL_INPUT_GROUP_FIELD}
                    />
                    <span className={MODAL_INPUT_GROUP_SUFFIX}>hrs/wk</span>
                  </div>
                </div>
              )}

              {activeTab === "settings" && (
                <div className="space-y-8">
                  <section className="rounded-lg border border-slate-200 bg-slate-50/60 p-4">
                    <h3 className="mb-2 text-sm font-bold text-slate-800">Time tracking</h3>
                    <p className="text-sm text-slate-600">
                      Tracking permissions and idle rules apply after the invite is accepted.
                    </p>
                  </section>

                  <section id="invite-reset-password" className="rounded-xl border border-slate-200 bg-slate-50/50 p-4">
                    <h3 className="mb-2 text-sm font-bold text-slate-800">Password</h3>
                    <p className="text-sm text-slate-600">Password reset becomes available once this person has an account.</p>
                  </section>

                  <section className="rounded-xl border border-red-100 bg-red-50/40 p-4">
                    <h3 className="mb-2 text-sm font-bold text-red-900">Remove invite</h3>
                    <p className="mb-3 text-sm text-red-800/90">Revoke the invitation for {invite.email}. This cannot be undone.</p>
                    {!removeConfirm ? (
                      <button
                        type="button"
                        onClick={() => setRemoveConfirm(true)}
                        className="rounded-lg bg-red-600 px-3 py-2 text-sm font-semibold text-white hover:bg-red-700"
                      >
                        Remove invite
                      </button>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void handleRemove()}
                          className="rounded-lg bg-red-600 px-3 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
                        >
                          {busy ? "Removing…" : "Yes, remove permanently"}
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => setRemoveConfirm(false)}
                          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </section>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}