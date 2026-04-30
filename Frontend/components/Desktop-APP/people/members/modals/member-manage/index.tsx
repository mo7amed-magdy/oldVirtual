"use client"

import { useEffect, useMemo, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { ChevronDown, ChevronLeft, KeyRound, Settings } from "lucide-react"
import { cn } from "@/lib/utils"
import { createOrganizationFieldOption } from "@/lib/api"
import { getOrCreateCreatorId } from "@/components/Desktop-APP/people/organization-field-select"
import { MANAGE_MODAL_TABS } from "@/constants/people/members"
import type { Member, MemberEntryAction, MemberManageTab, MemberPatchBody } from "@/types/people/members"
import { memberEntryToTab, splitMemberDisplayName, parseUsdHrPayment, weeklyLimitInputFromStored, weeklyLimitPayloadFromInput } from "@/lib/members"
import { Avatar } from "../../primitives"
import { InfoTab, EmploymentTab, RolesTab, PayBillTab, WorkLimitsTab, SettingsTab } from "./tabs"
import type { MemberManageModalProps, MemberFormState } from "./types"
import { initialFormState } from "./types"

export function MemberManageModal({
  open,
  openEntry,
  member,
  onClose,
  onPatchMember,
  onRemoveMember,
  onNavigate,
  allowedTabs,
  canSave = true,
}: MemberManageModalProps) {
  const [activeTab, setActiveTab] = useState<MemberManageTab>("info")
  const [busy, setBusy] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [removeConfirm, setRemoveConfirm] = useState(false)
  const [formState, setFormState] = useState<MemberFormState>(initialFormState)

  useEffect(() => {
    if (!open) return
    let cancelled = false
    void fetch("https://api.ipify.org?format=json")
      .then((r) => r.json() as Promise<{ ip?: string }>)
      .then((j) => {
        if (!cancelled && typeof j.ip === "string") setFormState(s => ({ ...s, clientIp: j.ip || "" }))
      })
      .catch(() => {})
    return () => { cancelled = true }
  }, [open])

  const visibleTabs = useMemo(
    () =>
      allowedTabs && allowedTabs.length > 0
        ? MANAGE_MODAL_TABS.filter((t) => allowedTabs.includes(t.id))
        : MANAGE_MODAL_TABS,
    [allowedTabs],
  )

  useEffect(() => {
    if (!open) return
    setSaveError(null)
    const wantedTab = memberEntryToTab(openEntry)
    const canShowWanted = visibleTabs.some((t) => t.id === wantedTab)
    setActiveTab(canShowWanted ? wantedTab : (visibleTabs[0]?.id ?? "info"))
    setRemoveConfirm(openEntry === "remove-member")
    const { firstName, lastName } = splitMemberDisplayName(member.name)
    setFormState({
      ...initialFormState,
      editFirst: firstName,
      editLast: lastName,
      editEmail: member.email,
      role: member.role,
      payRate: parseUsdHrPayment(member.payment),
      weeklyLimit: weeklyLimitInputFromStored(member.weeklyLimit || member.limits),
      ableToTrack: openEntry === "disable-tracking" ? false : member.trackingStatus !== "offline",
    })
  }, [open, openEntry, member.id, member.name, member.email, member.payment, member.weeklyLimit, member.limits, member.role, member.trackingStatus, visibleTabs])

  function buildMemberManageFormSnapshot(): Record<string, unknown> {
    return {
      savedAt: new Date().toISOString(),
      activeTab,
      info: { editFirst: formState.editFirst, editLast: formState.editLast, editEmail: formState.editEmail, clientIp: formState.clientIp },
      employment: {
        empJobTitle: formState.empJobTitle,
        empDepartment: formState.empDepartment,
        empJobType: formState.empJobType,
        empWorkAddress: formState.empWorkAddress,
        empMailing: formState.empMailing,
        empEmploymentType: formState.empEmploymentType,
        empEmployedThrough: formState.empEmployedThrough,
        empWorkplace: formState.empWorkplace,
        empOfficePct: formState.empOfficePct,
        empRemotePct: formState.empRemotePct,
        empTaxInfo: formState.empTaxInfo,
        empAccountCode: formState.empAccountCode,
        empTaxType: formState.empTaxType,
        empStartDate: formState.empStartDate,
        empEndDate: formState.empEndDate,
        empTermination: formState.empTermination,
        empComments: formState.empComments,
      },
      roles: { role: formState.role },
      payBill: { paySegment: formState.paySegment, payRate: formState.payRate, payPeriod: formState.payPeriod },
      workLimits: { weeklyLimit: formState.weeklyLimit, disableTrackingSpecificDays: formState.disableTrackingSpecificDays },
      settings: { ableToTrack: formState.ableToTrack, idleMode: formState.idleMode },
    }
  }

  async function persistMemberFormSnapshot(memberDocId: string, formData: Record<string, unknown>): Promise<void> {
    const saved = await createOrganizationFieldOption({
      recordType: "memberFormSnapshot",
      memberDocId,
      modifiedBy: getOrCreateCreatorId(),
      formData,
    })
    if (!saved) throw new Error("Failed to save member profile snapshot")
  }

  async function handleSave() {
    if (!canSave) return
    const formData = buildMemberManageFormSnapshot()
    const name = [formState.editFirst, formState.editLast].filter(Boolean).join(" ").trim()
    const body: MemberPatchBody = {}
    if (name && name !== member.name.trim()) body.name = name
    const em = formState.editEmail.trim()
    if (em && em !== member.email) body.email = em
    const pr = Number(formState.payRate)
    const curStr = parseUsdHrPayment(member.payment)
    const curNum = curStr === "" ? 0 : Number(curStr)
    if (Number.isFinite(pr) && pr >= 0 && pr !== curNum) body.payRate = pr
    const nextWeekly = weeklyLimitPayloadFromInput(formState.weeklyLimit)
    const prevWeekly = weeklyLimitPayloadFromInput(weeklyLimitInputFromStored(member.weeklyLimit || member.limits))
    if (nextWeekly !== prevWeekly) body.weeklyLimit = nextWeekly
    if (formState.role !== member.role) body.role = formState.role
    const nextTr: Member["trackingStatus"] = formState.ableToTrack ? "tracking" : "offline"
    if (nextTr !== member.trackingStatus) body.trackingStatus = nextTr
    if (formState.clientIp && formState.clientIp !== (member.lastIp ?? "")) body.lastIp = formState.clientIp

    setBusy(true)
    setSaveError(null)
    try {
      if (Object.keys(body).length > 0) await onPatchMember(member.id, body)
      await persistMemberFormSnapshot(member.id, formData)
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
      await Promise.resolve(onRemoveMember(member.id))
      onClose()
    } finally {
      setBusy(false)
    }
  }

  const tabProps = { member, state: formState, setState: setFormState, onNavigate, onClose }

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
            {/* Header */}
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-3.5">
              <div className="flex min-w-0 flex-1 flex-wrap items-center gap-3">
                <button type="button" onClick={() => !busy && onClose()} className="flex shrink-0 items-center gap-1 text-sm font-medium text-slate-500 hover:text-slate-800">
                  <ChevronLeft className="h-4 w-4" />
                  Members
                </button>
                <span className="hidden text-slate-300 sm:inline">/</span>
                <h1 className="truncate text-base font-bold text-slate-900 sm:text-lg">{member.name}</h1>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button type="button" disabled={busy || !canSave} onClick={() => void handleSave()} className="rounded-lg bg-blue-500 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-600 disabled:opacity-60">
                  {busy ? "Saving…" : "Save changes"}
                </button>
              </div>
            </div>

            {/* Tabs */}
            <div className="shrink-0 overflow-x-auto border-b border-slate-200 px-4">
              <div className="flex min-w-max gap-1">
                {visibleTabs.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setActiveTab(t.id)}
                    className={cn(
                      "border-b-2 px-3 py-3 text-xs font-semibold tracking-wide transition-colors sm:px-4 sm:text-sm",
                      activeTab === t.id ? "border-blue-500 text-blue-600" : "border-transparent text-slate-500 hover:text-slate-800",
                    )}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Member Info Bar */}
            <div className="flex shrink-0 items-center gap-4 border-b border-slate-100 bg-slate-50/40 px-5 py-3.5">
              <Avatar initials={member.avatar} color={member.avatarColor} size="lg" />
              <div className="hidden h-10 w-px shrink-0 bg-slate-200 sm:block" aria-hidden />
              <div className="min-w-0 flex-1 text-sm leading-snug">
                <span className="font-semibold text-slate-900">
                  {splitMemberDisplayName(member.name).firstName.trim() || member.name.trim().split(/\s+/)[0] || "—"}
                </span>
                <span className="text-slate-400"> , </span>
                <span className="break-all text-slate-600">{member.email}</span>
              </div>
            </div>

            {/* Content */}
            <div className="h-120 overflow-y-auto px-5 py-5 sm:px-6 [&::-webkit-scrollbar]:hidden" style={{ msOverflowStyle: "none", scrollbarWidth: "none" }}>
              {saveError && <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">{saveError}</div>}
              <AnimatePresence mode="wait">
                {activeTab === "info" && (
                  <motion.div
                    key="info"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                  >
                    <InfoTab {...tabProps} />
                  </motion.div>
                )}
                {activeTab === "employment" && (
                  <motion.div
                    key="employment"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                  >
                    <EmploymentTab {...tabProps} />
                  </motion.div>
                )}
                {activeTab === "roles" && (
                  <motion.div
                    key="roles"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                  >
                    <RolesTab {...tabProps} />
                  </motion.div>
                )}
                {activeTab === "payBill" && (
                  <motion.div
                    key="payBill"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                  >
                    <PayBillTab {...tabProps} />
                  </motion.div>
                )}
                {activeTab === "workLimits" && (
                  <motion.div
                    key="workLimits"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                  >
                    <WorkLimitsTab {...tabProps} />
                  </motion.div>
                )}
                {activeTab === "settings" && (
                  <motion.div
                    key="settings"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                  >
                    <SettingsTab
                      {...tabProps}
                      removeConfirm={removeConfirm}
                      setRemoveConfirm={setRemoveConfirm}
                      busy={busy}
                      onRemove={handleRemove}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export type { MemberManageModalProps }
