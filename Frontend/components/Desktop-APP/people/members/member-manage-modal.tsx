"use client"

import { useEffect, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { ChevronDown, ChevronLeft, Info, KeyRound, Settings } from "lucide-react"
import { cn } from "@/lib/utils"
import { getApiBaseUrl } from "@/lib/api/url"
import { ManageableFieldOptionsSelect, getOrCreateCreatorId } from "@/components/Desktop-APP/people/organization-field-select"
import {
  ALL_MEMBER_ROLES,
  MANAGE_MODAL_TABS,
  MODAL_INPUT,
  MODAL_INPUT_GROUP,
  MODAL_INPUT_GROUP_FIELD,
  MODAL_INPUT_GROUP_SUFFIX,
  MODAL_LABEL,
  PAY_PERIODS,
  STATIC_EMPLOYED_THROUGH,
  STATIC_EMPLOYMENT_TYPES,
  STATIC_TERMINATION_REASONS,
  STATIC_WORKPLACE_MODELS,
} from "./constants"
import type { Member, MemberEntryAction, MemberManageTab, MemberPatchBody, MemberRole, TrackingStatus } from "./types"
import {
  joinMemberName,
  memberEntryToTab,
  parseUsdHrPayment,
  splitMemberDisplayName,
  weeklyLimitInputFromStored,
  weeklyLimitPayloadFromInput,
} from "./utils"
import { Avatar, SimpleSelect, Toggle } from "./ui-primitives"


export function MemberManageModal({
  open,
  openEntry,
  member,
  onClose,
  onPatchMember,
  onRemoveMember,
  onNavigate,
}: {
  open: boolean
  openEntry: MemberEntryAction
  member: Member
  onClose: () => void
  onPatchMember: (id: string, body: MemberPatchBody) => Promise<Member | undefined>
  onRemoveMember: (id: string) => void | Promise<void>
  onNavigate?: (id: string) => void
}) {
  const [activeTab, setActiveTab] = useState<MemberManageTab>("info")
  const [headerMenuOpen, setHeaderMenuOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [resetMessage, setResetMessage] = useState<string | null>(null)
  const [removeConfirm, setRemoveConfirm] = useState(false)

  const [editFirst, setEditFirst] = useState("")
  const [editLast, setEditLast] = useState("")
  const [editEmail, setEditEmail] = useState("")
  const [role, setRole] = useState<MemberRole>("Employee")
  const [payRate, setPayRate] = useState("")
  const [weeklyLimit, setWeeklyLimit] = useState("")
  const [paySegment, setPaySegment] = useState<"pay" | "bill">("pay")
  const [payPeriod, setPayPeriod] = useState("None")
  const [ableToTrack, setAbleToTrack] = useState(true)
  const [idleMode, setIdleMode] = useState<"Prompt" | "Always" | "Never">("Never")
  const [clientIp, setClientIp] = useState("")

  const [empJobTitle, setEmpJobTitle] = useState("")
  const [empDepartment, setEmpDepartment] = useState("")
  const [empJobType, setEmpJobType] = useState("")
  const [empWorkAddress, setEmpWorkAddress] = useState("")
  const [empMailing, setEmpMailing] = useState(false)
  const [empEmploymentType, setEmpEmploymentType] = useState("")
  const [empEmployedThrough, setEmpEmployedThrough] = useState("")
  const [empWorkplace, setEmpWorkplace] = useState("")
  const [empOfficePct, setEmpOfficePct] = useState("")
  const [empRemotePct, setEmpRemotePct] = useState("")
  const [empTaxInfo, setEmpTaxInfo] = useState("")
  const [empAccountCode, setEmpAccountCode] = useState("")
  const [empTaxType, setEmpTaxType] = useState("")
  const [empStartDate, setEmpStartDate] = useState("")
  const [empEndDate, setEmpEndDate] = useState("")
  const [empTermination, setEmpTermination] = useState("")
  const [empComments, setEmpComments] = useState("")
  const [disableTrackingSpecificDays, setDisableTrackingSpecificDays] = useState(false)

  useEffect(() => {
    if (!open) return
    let cancelled = false
    void fetch("https://api.ipify.org?format=json")
      .then((r) => r.json() as Promise<{ ip?: string }>)
      .then((j) => {
        if (!cancelled && typeof j.ip === "string") setClientIp(j.ip)
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    setSaveError(null)
    setResetMessage(null)
    setHeaderMenuOpen(false)
    setActiveTab(memberEntryToTab(openEntry))
    setRemoveConfirm(openEntry === "remove-member")
    const { firstName, lastName } = splitMemberDisplayName(member.name)
    setEditFirst(firstName)
    setEditLast(lastName)
    setEditEmail(member.email)
    setRole(member.role)
    setPayRate(parseUsdHrPayment(member.payment))
    setWeeklyLimit(weeklyLimitInputFromStored(member.weeklyLimit || member.limits))
    setPaySegment("pay")
    setPayPeriod("None")
    if (openEntry === "disable-tracking") setAbleToTrack(false)
    else setAbleToTrack(member.trackingStatus !== "offline")
    setIdleMode("Never")
    setEmpJobTitle("")
    setEmpDepartment("")
    setEmpJobType("")
    setEmpWorkAddress("")
    setEmpMailing(false)
    setEmpEmploymentType("")
    setEmpEmployedThrough("")
    setEmpWorkplace("")
    setEmpOfficePct("")
    setEmpRemotePct("")
    setEmpTaxInfo("")
    setEmpAccountCode("")
    setEmpTaxType("")
    setEmpStartDate("")
    setEmpEndDate("")
    setEmpTermination("")
    setEmpComments("")
    setDisableTrackingSpecificDays(false)
  }, [
    open,
    openEntry,
    member.id,
    member.name,
    member.email,
    member.payment,
    member.weeklyLimit,
    member.limits,
    member.role,
    member.trackingStatus,
    member.dateAdded,
    member.projects,
    member.teams,
    member.memberUid,
  ])

  function buildMemberManageFormSnapshot(): Record<string, unknown> {
    return {
      savedAt: new Date().toISOString(),
      activeTab,
      info: { editFirst, editLast, editEmail, clientIp },
      employment: {
        empJobTitle,
        empDepartment,
        empJobType,
        empWorkAddress,
        empMailing,
        empEmploymentType,
        empEmployedThrough,
        empWorkplace,
        empOfficePct,
        empRemotePct,
        empTaxInfo,
        empAccountCode,
        empTaxType,
        empStartDate,
        empEndDate,
        empTermination,
        empComments,
      },
      roles: { role },
      payBill: { paySegment, payRate, payPeriod },
      workLimits: { weeklyLimit, disableTrackingSpecificDays },
      settings: { ableToTrack, idleMode },
    }
  }

  async function persistMemberFormSnapshot(memberDocId: string, formData: Record<string, unknown>): Promise<void> {
    const base = getApiBaseUrl()
    const res = await fetch(`${base}/api/organization-field-options`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        recordType: "memberFormSnapshot",
        memberDocId,
        modifiedBy: getOrCreateCreatorId(),
        formData,
      }),
    })
    if (!res.ok) {
      const text = await res.text()
      throw new Error(text || "Failed to save member profile snapshot")
    }
  }

  async function handleSave() {
    const formData = buildMemberManageFormSnapshot()
    const name = joinMemberName(editFirst, editLast).trim()
    const body: MemberPatchBody = {}
    if (name && name !== member.name.trim()) body.name = name
    const em = editEmail.trim()
    if (em && em !== member.email) body.email = em
    const pr = Number(payRate)
    const curStr = parseUsdHrPayment(member.payment)
    const curNum = curStr === "" ? 0 : Number(curStr)
    if (Number.isFinite(pr) && pr >= 0 && pr !== curNum) body.payRate = pr
    const nextWeekly = weeklyLimitPayloadFromInput(weeklyLimit)
    const prevWeekly = weeklyLimitPayloadFromInput(weeklyLimitInputFromStored(member.weeklyLimit || member.limits))
    if (nextWeekly !== prevWeekly) body.weeklyLimit = nextWeekly
    if (role !== member.role) body.role = role
    const nextTr: TrackingStatus = ableToTrack ? "tracking" : "offline"
    if (nextTr !== member.trackingStatus) body.trackingStatus = nextTr
    if (clientIp && clientIp !== (member.lastIp ?? "")) {
      body.lastIp = clientIp
    }

    setBusy(true)
    setSaveError(null)
    try {
      if (Object.keys(body).length > 0) {
        await onPatchMember(member.id, body)
      }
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

  function onHeaderResetPassword() {
    setHeaderMenuOpen(false)
    setActiveTab("settings")
    setTimeout(() => {
      document.getElementById("member-reset-password")?.scrollIntoView({ behavior: "smooth", block: "center" })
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
                  Members
                </button>
                <span className="hidden text-slate-300 sm:inline">/</span>
                <h1 className="truncate text-base font-bold text-slate-900 sm:text-lg">{member.name}</h1>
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

            <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6">
              {saveError && (
                <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">{saveError}</div>
              )}

              {activeTab === "info" && (
                <div className="space-y-6">
                  <section>
                    <h3 className="mb-3 text-sm font-bold text-slate-800">Identity</h3>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className={MODAL_LABEL}>Employee ID</label>
                        <input type="text" placeholder="Optional" className={MODAL_INPUT} readOnly />
                      </div>
                      <div>
                        <label className={MODAL_LABEL}>IP address</label>
                        <input
                          type="text"
                          value={member.lastIp || clientIp || "—"}
                          readOnly
                          className={cn(MODAL_INPUT, "bg-slate-50 text-slate-600")}
                          title="Detected on this device; saved when you click Save changes."
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className={MODAL_LABEL}>Name</label>
                        <div className="grid grid-cols-2 gap-3">
                          <input type="text" value={editFirst} onChange={(e) => setEditFirst(e.target.value)} className={MODAL_INPUT} placeholder="First" />
                          <input type="text" value={editLast} onChange={(e) => setEditLast(e.target.value)} className={MODAL_INPUT} placeholder="Last" />
                        </div>
                      </div>
                      <div className="sm:col-span-2">
                        <label className={MODAL_LABEL}>Work email</label>
                        <input type="email" value={editEmail} onChange={(e) => setEditEmail(e.target.value)} className={MODAL_INPUT} />
                      </div>
                    </div>
                  </section>
                  <section>
                    <h3 className="mb-3 text-sm font-bold text-slate-800">Contact</h3>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="sm:col-span-2">
                        <label className={MODAL_LABEL}>Personal email</label>
                        <input type="email" placeholder="name@example.com" className={MODAL_INPUT} />
                      </div>
                    </div>
                  </section>
                </div>
              )}

              {activeTab === "employment" && (
                <div className="space-y-8">
                  <section>
                    <h3 className="mb-3 text-sm font-bold text-slate-800">Job details</h3>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <ManageableFieldOptionsSelect
                        fieldType="jobTitle"
                        label="Job title"
                        placeholder="Select the job title"
                        value={empJobTitle}
                        onChange={setEmpJobTitle}
                      />
                      <ManageableFieldOptionsSelect
                        fieldType="department"
                        label="Department"
                        placeholder="Select the department"
                        value={empDepartment}
                        onChange={setEmpDepartment}
                      />
                      <ManageableFieldOptionsSelect
                        fieldType="jobType"
                        label="Job type"
                        placeholder="Select the job type"
                        value={empJobType}
                        onChange={setEmpJobType}
                      />
                      <div>
                        <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
                          <span className={MODAL_LABEL}>Work address</span>
                          <label className="flex cursor-pointer items-center gap-1.5 text-xs font-medium text-slate-600">
                            <input
                              type="checkbox"
                              checked={empMailing}
                              onChange={(e) => setEmpMailing(e.target.checked)}
                              className="rounded border-slate-300 accent-blue-500"
                            />
                            Mailing address
                          </label>
                        </div>
                        <input
                          type="text"
                          value={empWorkAddress}
                          onChange={(e) => setEmpWorkAddress(e.target.value)}
                          placeholder="Search for an address"
                          className={MODAL_INPUT}
                        />
                      </div>
                    </div>
                  </section>

                  <section>
                    <h3 className="mb-3 text-sm font-bold text-slate-800">Hiring details</h3>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <ManageableFieldOptionsSelect
                        fieldType="employmentType"
                        label="Employment type"
                        placeholder="Select the employment type"
                        value={empEmploymentType}
                        onChange={setEmpEmploymentType}
                        staticOptions={STATIC_EMPLOYMENT_TYPES}
                        compactMenu
                      />
                      <ManageableFieldOptionsSelect
                        fieldType="employedThrough"
                        label="Employed through"
                        placeholder="Select the hiring arrangement"
                        value={empEmployedThrough}
                        onChange={setEmpEmployedThrough}
                        staticOptions={STATIC_EMPLOYED_THROUGH}
                        compactMenu
                      />
                      <div className="sm:col-span-2">
                        <ManageableFieldOptionsSelect
                          fieldType="workplaceModel"
                          label="In-office / Remote"
                          placeholder="Select the workplace model"
                          value={empWorkplace}
                          onChange={setEmpWorkplace}
                          staticOptions={STATIC_WORKPLACE_MODELS}
                          compactMenu
                        />
                      </div>
                      <div>
                        <label className={MODAL_LABEL}>% In-office</label>
                        <div className="flex">
                          <input
                            type="number"
                            min={0}
                            max={100}
                            value={empOfficePct}
                            onChange={(e) => setEmpOfficePct(e.target.value)}
                            placeholder="0"
                            className={cn(MODAL_INPUT, "rounded-r-none border-r-0")}
                          />
                          <span className="flex items-center rounded-r-lg border border-l-0 border-slate-200 bg-slate-100 px-2.5 text-xs font-medium text-slate-500">
                            %
                          </span>
                        </div>
                      </div>
                      <div>
                        <label className={MODAL_LABEL}>% Remote</label>
                        <div className="flex">
                          <input
                            type="number"
                            min={0}
                            max={100}
                            value={empRemotePct}
                            onChange={(e) => setEmpRemotePct(e.target.value)}
                            placeholder="0"
                            className={cn(MODAL_INPUT, "rounded-r-none border-r-0")}
                          />
                          <span className="flex items-center rounded-r-lg border border-l-0 border-slate-200 bg-slate-100 px-2.5 text-xs font-medium text-slate-500">
                            %
                          </span>
                        </div>
                      </div>
                    </div>
                  </section>

                  <section>
                    <h3 className="mb-3 text-sm font-bold text-slate-800">Accounting</h3>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className={MODAL_LABEL}>Tax info</label>
                        <input
                          type="text"
                          value={empTaxInfo}
                          onChange={(e) => setEmpTaxInfo(e.target.value)}
                          placeholder="No tax info"
                          className={MODAL_INPUT}
                        />
                      </div>
                      <div>
                        <label className={MODAL_LABEL}>Account code</label>
                        <input type="text" value={empAccountCode} onChange={(e) => setEmpAccountCode(e.target.value)} className={MODAL_INPUT} />
                      </div>
                      <ManageableFieldOptionsSelect
                        fieldType="taxType"
                        label="Tax type"
                        placeholder="Select the tax type"
                        value={empTaxType}
                        onChange={setEmpTaxType}
                      />
                      <div>
                        <div className="mb-1 flex items-center gap-1">
                          <label className={MODAL_LABEL}>Currency</label>
                          <Info className="h-3.5 w-3.5 text-slate-400" aria-hidden />
                        </div>
                        <input
                          type="text"
                          disabled
                          placeholder="Currency"
                          className={cn(MODAL_INPUT, "cursor-not-allowed bg-slate-50 text-slate-400")}
                        />
                      </div>
                    </div>
                  </section>

                  <section>
                    <h3 className="m-0 p-0 text-sm font-bold leading-none text-slate-800">Timeline</h3>
                    {/* 2×2: tight label strip; !mb-0 avoids MODAL_LABEL’s default mb-1.5 stacking extra air */}
                    <div className="-mt-1 grid grid-cols-1 gap-x-2 gap-y-1 sm:grid-cols-2 sm:gap-y-0">
                      <div className="flex min-h-0 flex-col gap-0">
                        <div className="flex min-h-12 flex-col justify-end gap-0 sm:min-h-14">
                          <div className="flex items-center gap-1">
                            <label className={cn(MODAL_LABEL, "!mb-0 leading-tight")}>Start date</label>
                            <Info className="h-3 w-3 shrink-0 text-slate-400" aria-hidden />
                          </div>
                        </div>
                        <input type="date" value={empStartDate} onChange={(e) => setEmpStartDate(e.target.value)} className={MODAL_INPUT} />
                      </div>
                      <div className="flex min-h-0 flex-col gap-0">
                        <div className="flex min-h-12 flex-col justify-end gap-0 sm:min-h-14">
                          <p className="mb-0 leading-none text-[9px] font-bold uppercase tracking-wider text-slate-400">Termination details</p>
                          <div className="mt-0.5 flex items-center gap-1">
                            <label className={cn(MODAL_LABEL, "!mb-0 leading-tight")}>Termination reason</label>
                            <Info className="h-3 w-3 shrink-0 text-slate-400" aria-hidden />
                          </div>
                        </div>
                        <ManageableFieldOptionsSelect
                          fieldType="terminationReason"
                          label="Termination reason"
                          placeholder="Select the termination reason"
                          value={empTermination}
                          onChange={setEmpTermination}
                          staticOptions={STATIC_TERMINATION_REASONS}
                          compactMenu
                          hideLabel
                        />
                      </div>
                      <div className="flex min-h-0 flex-col gap-0">
                        <div className="flex min-h-12 flex-col justify-end gap-0 sm:min-h-14">
                          <div className="flex flex-wrap items-end justify-between gap-x-1.5 gap-y-0">
                            <div className="flex items-center gap-1">
                              <label className={cn(MODAL_LABEL, "!mb-0 leading-tight")}>End date</label>
                              <Info className="h-3 w-3 shrink-0 text-slate-400" aria-hidden />
                            </div>
                            <button type="button" className="shrink-0 text-[11px] font-semibold leading-none text-blue-600 hover:underline">
                              Begin offboarding
                            </button>
                          </div>
                        </div>
                        <input type="date" value={empEndDate} onChange={(e) => setEmpEndDate(e.target.value)} className={MODAL_INPUT} />
                      </div>
                      <div className="flex min-h-0 flex-col gap-0">
                        <div className="flex min-h-12 flex-col justify-end sm:min-h-14">
                          <label className={cn(MODAL_LABEL, "!mb-0 leading-tight")}>Employment comments</label>
                        </div>
                        <textarea
                          value={empComments}
                          onChange={(e) => setEmpComments(e.target.value)}
                          rows={2}
                          className={cn(MODAL_INPUT, "min-h-16 resize-y")}
                          placeholder="Notes"
                        />
                      </div>
                    </div>
                  </section>
                </div>
              )}

              {activeTab === "roles" && (
                <div className="space-y-6">
                  <div>
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <label className={MODAL_LABEL}>
                        Role <span className="text-red-500">*</span>
                      </label>
                      <button type="button" className="text-xs font-medium text-blue-600 hover:underline">
                        Learn more
                      </button>
                    </div>
                    <SimpleSelect
                      value={role}
                      onChange={(v) => setRole(v as MemberRole)}
                      options={[...ALL_MEMBER_ROLES]}
                      portalToBody
                    />
                  </div>
                  <div className="grid gap-6 lg:grid-cols-2">
                    <div>
                      <div className="mb-2 flex items-center gap-1 text-sm font-semibold text-slate-800">
                        Projects
                        <Info className="h-3.5 w-3.5 text-slate-400" />
                      </div>
                      <p className="mb-1 text-xs text-slate-500">Able to track time on these projects</p>
                      <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-600">
                        {member.projects === 0 ? "No projects assigned" : `${member.projects} project(s)`}
                      </div>
                    </div>
                    <div>
                      <div className="mb-2 flex items-center gap-1 text-sm font-semibold text-slate-800">
                        Teams
                        <Info className="h-3.5 w-3.5 text-slate-400" />
                      </div>
                      <p className="mb-1 text-xs text-slate-500">Member in these teams</p>
                      <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-600">
                        {member.teams.length === 0 ? "None" : member.teams.join(", ")}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "payBill" && (
                <div className="space-y-6">
                  <div>
                    <div className="mb-2 flex items-center gap-1">
                      <span className={MODAL_LABEL}>Payment rates</span>
                      <Info className="h-3.5 w-3.5 text-slate-400" />
                    </div>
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
                  </div>
                  <div>
                    <span className={MODAL_LABEL}>Pay period</span>
                    <SimpleSelect value={payPeriod} onChange={setPayPeriod} options={PAY_PERIODS} portalToBody />
                  </div>
                  <div className="flex flex-wrap items-center gap-3 opacity-60">
                    <Toggle checked={false} onChange={() => {}} />
                    <span className="text-sm text-slate-600">Require timesheet approval</span>
                  </div>
                  {paySegment === "pay" ? (
                    <div className="grid gap-4 sm:grid-cols-2">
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
                      <div>
                        <label className={MODAL_LABEL}>Effective date</label>
                        <input type="date" className={MODAL_INPUT} />
                      </div>
                    </div>
                  ) : (
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className={MODAL_LABEL}>Bill rate</label>
                        <div className="flex">
                          <input type="text" placeholder="0" className={cn(MODAL_INPUT, "rounded-r-none border-r-0")} disabled />
                          <span className="flex items-center rounded-r-lg border border-l-0 border-slate-200 bg-slate-100 px-3 text-xs text-slate-500">
                            USD/hr
                          </span>
                        </div>
                      </div>
                      <div>
                        <label className={MODAL_LABEL}>Effective date</label>
                        <input type="date" className={MODAL_INPUT} />
                      </div>
                    </div>
                  )}
                  <div>
                    <h4 className="mb-2 text-sm font-bold text-slate-800">{paySegment === "pay" ? "Pay rate history" : "Bill rate history"}</h4>
                    <div className="overflow-x-auto rounded-lg border border-slate-200">
                      <table className="w-full min-w-md text-left text-xs">
                        <thead className="border-b border-slate-100 bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          <tr>
                            <th className="px-3 py-2">Status</th>
                            <th className="px-3 py-2">Pay period</th>
                            <th className="px-3 py-2">Rate</th>
                            <th className="px-3 py-2">Type</th>
                            <th className="px-3 py-2">Start date</th>
                            <th className="px-3 py-2">Note</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr className="text-sm text-slate-600">
                            <td className="px-3 py-2">Current</td>
                            <td className="px-3 py-2">—</td>
                            <td className="px-3 py-2">{member.payment === "No rate set" ? "$0.00" : member.payment.replace("/hr", "")}</td>
                            <td className="px-3 py-2">Hourly</td>
                            <td className="px-3 py-2">{member.dateAdded}</td>
                            <td className="px-3 py-2"> </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "workLimits" && (
                <div className="space-y-6">
                  <div className="flex flex-wrap items-center gap-3 opacity-70">
                    <Toggle checked={false} onChange={() => {}} />
                    <span className="text-sm text-slate-600">Use shifts to set work allowance limits</span>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-100 bg-slate-50/60 px-4 py-3">
                    <div className="min-w-0">
                      <span className="text-sm font-semibold text-slate-800">Disable time tracking on specific days</span>
                      <p className="mt-0.5 text-xs text-slate-500">When on, choose days below where tracking is blocked.</p>
                    </div>
                    <Toggle checked={disableTrackingSpecificDays} onChange={() => setDisableTrackingSpecificDays((v) => !v)} />
                  </div>
                  <div className="grid gap-8 lg:grid-cols-2">
                    <div>
                      <span className={MODAL_LABEL}>Weekly work days</span>
                      <p className="mb-3 text-xs text-slate-500">Expected Mon–Fri. Adjustments can follow your schedule policy.</p>
                      <div className="flex flex-wrap gap-2">
                        {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((d, i) => (
                          <button
                            key={d}
                            type="button"
                            className={cn(
                              "flex h-10 w-10 items-center justify-center rounded-full border text-xs font-semibold",
                              i < 5 ? "border-blue-500 bg-blue-500 text-white" : "border-slate-200 bg-white text-slate-500",
                            )}
                          >
                            {d}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="space-y-5">
                      <div>
                        <label className={MODAL_LABEL}>Weekly limit</label>
                        <p className="mb-1 text-xs text-slate-500">Hours allowed to work weekly (this value is saved).</p>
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
                      <div>
                        <label className={MODAL_LABEL}>Daily limit</label>
                        <p className="mb-1 text-xs text-slate-500">For display only; weekly limit is what saves today.</p>
                        <div className={MODAL_INPUT_GROUP}>
                          <input
                            type="number"
                            readOnly
                            placeholder="No daily limit"
                            className={cn(MODAL_INPUT_GROUP_FIELD, "cursor-not-allowed bg-slate-50/80 text-slate-500")}
                          />
                          <span className={MODAL_INPUT_GROUP_SUFFIX}>hrs/day</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "settings" && (
                <div className="space-y-8">
                  <section id="member-time-tracking-settings">
                    <h3 className="mb-4 text-sm font-bold text-slate-800">Time tracking</h3>
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <span className={MODAL_LABEL}>Tracking permissions</span>
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-slate-600">Able to track time</span>
                          <Toggle checked={ableToTrack} onChange={() => setAbleToTrack((v) => !v)} />
                        </div>
                      </div>
                      <div>
                        <div className="mb-2 flex items-center gap-1">
                          <span className={MODAL_LABEL}>Keep idle time</span>
                          <Info className="h-3.5 w-3.5 text-slate-400" />
                        </div>
                        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5">
                          {(["Prompt", "Always", "Never"] as const).map((m) => (
                            <button
                              key={m}
                              type="button"
                              onClick={() => setIdleMode(m)}
                              className={cn(
                                "rounded-md px-3 py-1.5 text-xs font-semibold",
                                idleMode === m ? "bg-white text-slate-900 shadow-sm" : "text-slate-500",
                              )}
                            >
                              {m}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </section>

                  <section id="member-reset-password" className="rounded-xl border border-slate-200 bg-slate-50/50 p-4">
                    <h3 className="mb-2 text-sm font-bold text-slate-800">Password</h3>
                    <p className="mb-3 text-xs text-slate-500">Send a secure link so the member can choose a new password.</p>
                    {resetMessage && <p className="mb-2 text-sm text-emerald-700">{resetMessage}</p>}
                    <button
                      type="button"
                      onClick={() =>
                        setResetMessage(
                          "When outbound email is configured, instructions are sent to the member email on file.",
                        )
                      }
                      className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-800 shadow-sm hover:bg-slate-50"
                    >
                      <KeyRound className="h-4 w-4 text-slate-500" />
                      Reset password…
                    </button>
                  </section>

                  <section className="rounded-xl border border-red-100 bg-red-50/40 p-4">
                    <h3 className="mb-2 text-sm font-bold text-red-900">Remove member</h3>
                    <p className="mb-3 text-sm text-red-800/90">
                      Permanently remove {member.name} from the organization. This cannot be undone.
                    </p>
                    {!removeConfirm ? (
                      <button
                        type="button"
                        onClick={() => setRemoveConfirm(true)}
                        className="rounded-lg bg-red-600 px-3 py-2 text-sm font-semibold text-white hover:bg-red-700"
                      >
                        Remove member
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