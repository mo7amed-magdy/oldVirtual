"use client"

import { useEffect, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  X,
  ChevronDown,
  ChevronUp,
  MapPin,
  Phone,
  Building2,
  FolderOpen,
  DollarSign,
  FileText,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { getProjects } from "@/lib/api"
import type { Member } from "@/types/people/members"
import { getMemberContactFromFieldData, memberDetailsFromRecord } from "../../lib/member-contact"
import { BUDGET_BASES, BUDGET_RESETS, BUDGET_TYPES } from "../../constants"
import { MODAL_TABS, type ClientFormData, type ModalTab } from "../../types"
import { emptyClient } from "../../utils"
import { FieldLabel, Input, PreviewField, SelectField, Toggle } from "../../../shared/primitives"
import { ClientMemberSelector } from "../../selectors/client-member-selector"
import { LineItemsDropdown } from "../../selectors/line-items-dropdown"
import { ProjectsSelector, type ProjectOption } from "../../selectors/projects-selector"

const SCROLL_HIDDEN =
  "overflow-y-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"

export function ClientModal({
  onClose,
  onSave,
  members,
  initialMemberId,
}: {
  onClose: () => void
  onSave: (c: ClientFormData) => void
  members: Member[]
  /** Pre-select a member (e.g. from unlinked client members list). */
  initialMemberId?: string
}) {
  const [tab, setTab] = useState<ModalTab>("General")
  const [form, setForm] = useState(emptyClient())
  const [addressExpanded, setAddressExpanded] = useState(false)
  const [projectOptions, setProjectOptions] = useState<ProjectOption[]>([])

  useEffect(() => {
    let cancelled = false
    getProjects()
      .then((rows) => {
        if (cancelled) return
        setProjectOptions(
          rows
            .filter((p) => p.status === "active")
            .map((p) => ({ id: p.id, name: p.name })),
        )
      })
      .catch(() => {
        if (!cancelled) setProjectOptions([])
      })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (!initialMemberId) return
    const member = members.find((m) => m.id === initialMemberId)
    if (!member) return
    void handleMemberSelect(initialMemberId)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- preset member when modal opens
  }, [initialMemberId, members])

  async function handleMemberSelect(memberId: string) {
    const member = members.find((m) => m.id === memberId)
    if (!member) {
      set("clientMember", memberId)
      return
    }
    const fromRow = memberDetailsFromRecord(member)
    let email = fromRow.email
    let phone = fromRow.phone
    try {
      const fromFieldData = await getMemberContactFromFieldData(member)
      if (fromFieldData.email) email = fromFieldData.email
      if (fromFieldData.phone) phone = fromFieldData.phone
    } catch {
      // Fall back to member row fields only.
    }
    setForm((prev) => ({
      ...prev,
      clientMember: memberId,
      name: member.name,
      email: email || prev.email,
      phone: phone || prev.phone,
    }))
  }

  function set<K extends keyof typeof form>(key: K, val: (typeof form)[K]) {
    setForm((prev) => ({ ...prev, [key]: val }))
  }

  function setBudget<K extends keyof NonNullable<typeof form.budget>>(key: K, val: any) {
    setForm((prev) => ({ ...prev, budget: prev.budget ? { ...prev.budget, [key]: val } : prev.budget }))
  }

  function setInvoicing<K extends keyof typeof form.invoicing>(key: K, val: any) {
    setForm((prev) => ({ ...prev, invoicing: { ...prev.invoicing, [key]: val } }))
  }

  function handleSave() {
    if (!form.name.trim()) return
    onSave(form)
    onClose()
  }

  const TAB_ICONS: Record<ModalTab, React.ReactNode> = {
    "General": <Building2 className="w-3.5 h-3.5" />,
    "Contact info": <Phone className="w-3.5 h-3.5" />,
    "Projects": <FolderOpen className="w-3.5 h-3.5" />,
    "Budget": <DollarSign className="w-3.5 h-3.5" />,
    "Invoicing": <FileText className="w-3.5 h-3.5" />,
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0, y: 8 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 8 }}
        transition={{ duration: 0.18 }}
        className="bg-white rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal header */}
        <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-lg font-bold text-slate-800">New client</h2>
            <p className="text-sm text-slate-500 mt-0.5">Fill in the details to create a new client</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
            <X className="w-5 h-5 text-slate-400" />
          </button>
        </div>

        {/* Tab bar */}
        <div className="flex border-b border-slate-100 px-6 gap-1 overflow-x-auto">
          {MODAL_TABS.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={cn(
                "flex items-center gap-1.5 px-3 py-3 text-xs font-semibold whitespace-nowrap border-b-2 transition-colors",
                tab === t ? "border-[#22C55E] text-[#22C55E]" : "border-transparent text-slate-500 hover:text-slate-700"
              )}
            >
              {TAB_ICONS[t]}{t.toUpperCase()}
            </button>
          ))}
        </div>

        {/* Tab content */}
        <div
          className={cn(
            "px-6 py-5 min-h-[320px] max-h-[55vh]",
            tab === "Projects" || tab === "Invoicing" ? "flex flex-col overflow-hidden" : "overflow-y-auto",
          )}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={tab}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.12 }}
              className={cn((tab === "Projects" || tab === "Invoicing") && "flex flex-col flex-1 min-h-0")}
            >

              {tab === "General" && (
                <div className="space-y-4">
                  <ClientMemberSelector
                    selected={form.clientMember}
                    onChange={(memberId) => void handleMemberSelect(memberId)}
                    members={members}
                  />
                  <div>
                    <FieldLabel required>Name</FieldLabel>
                    <PreviewField value={form.name} placeholder="Select a client member" />
                    <p className="text-xs text-slate-400 mt-1.5">Filled from the selected client member</p>
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <FieldLabel>Address</FieldLabel>
                      <button type="button" onClick={() => setAddressExpanded((v) => !v)} className="flex items-center gap-1 text-xs text-slate-400 hover:text-slate-600 transition-colors">
                        <MapPin className="w-3 h-3" />
                        {addressExpanded ? "Collapse" : "Expand"}
                        {addressExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                      </button>
                    </div>
                    {addressExpanded ? (
                      <div className="space-y-2">
                        <Input value={form.address} onChange={(v) => set("address", v)} placeholder="Street address" />
                        <div className="grid grid-cols-2 gap-2">
                          <Input value="" onChange={() => {}} placeholder="City" />
                          <Input value="" onChange={() => {}} placeholder="State / Province" />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <Input value="" onChange={() => {}} placeholder="ZIP / Postal code" />
                          <Input value="" onChange={() => {}} placeholder="Country" />
                        </div>
                      </div>
                    ) : (
                      <Input value={form.address} onChange={(v) => set("address", v)} placeholder="Full address (click expand for fields)" />
                    )}
                  </div>
                </div>
              )}

              {tab === "Contact info" && (
                <div className="space-y-4">
                  <div>
                    <FieldLabel>Phone number</FieldLabel>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input
                        type="tel"
                        value={form.phone}
                        onChange={(e) => set("phone", e.target.value)}
                        placeholder="+1 (555) 000-0000"
                        className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#22C55E]/20 focus:border-[#22C55E]"
                      />
                    </div>
                  </div>
                  <div>
                    <FieldLabel>Email addresses</FieldLabel>
                    <PreviewField value={form.email} placeholder="Select a client member" />
                    <p className="text-xs text-slate-400 mt-1.5">Preview from member profile; not editable here</p>
                  </div>
                </div>
              )}

              {tab === "Projects" && (
                <div className="flex-1 min-h-0">
                  <ProjectsSelector
                    projects={projectOptions}
                    selected={form.projects}
                    onChange={(v) => set("projects", v)}
                    fillHeight
                  />
                </div>
              )}

              {tab === "Budget" && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <FieldLabel required>Type</FieldLabel>
                      <SelectField value={form.budget?.type ?? "none"} onChange={(v) => setBudget("type", v)} options={BUDGET_TYPES} />
                    </div>
                    <div>
                      <FieldLabel required>Based on</FieldLabel>
                      <SelectField value={form.budget?.basedOn ?? "per_project"} onChange={(v) => setBudget("basedOn", v)} options={BUDGET_BASES} />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <FieldLabel required>Cost</FieldLabel>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">$</span>
                        <input
                          type="number"
                          min={0}
                          value={form.budget?.cost ?? 0}
                          onChange={(e) => setBudget("cost", parseFloat(e.target.value) || 0)}
                          className="w-full pl-7 pr-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#22C55E]/20 focus:border-[#22C55E]"
                        />
                      </div>
                    </div>
                    <div>
                      <FieldLabel>Notify at</FieldLabel>
                      <div className="relative">
                        <input
                          type="number"
                          min={0}
                          max={100}
                          value={form.budget?.notifyAt ?? 80}
                          onChange={(e) => setBudget("notifyAt", parseFloat(e.target.value) || 0)}
                          className="w-full pl-3 pr-8 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#22C55E]/20 focus:border-[#22C55E]"
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">%</span>
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <FieldLabel required>Resets</FieldLabel>
                      <SelectField value={form.budget?.resets ?? "monthly"} onChange={(v) => setBudget("resets", v)} options={BUDGET_RESETS} />
                    </div>
                    <div>
                      <FieldLabel>Start date</FieldLabel>
                      <input
                        type="date"
                        value={form.budget?.startDate ?? ""}
                        onChange={(e) => setBudget("startDate", e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#22C55E]/20 focus:border-[#22C55E]"
                      />
                    </div>
                  </div>
                </div>
              )}

              {tab === "Invoicing" && (
                <div className={cn("flex-1 min-h-0", SCROLL_HIDDEN)}>
                  <div className="space-y-5 pr-1">
                  {/* Custom toggle */}
                  <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <div>
                      <p className="text-sm font-medium text-slate-700">Custom for this client</p>
                      <p className="text-xs text-slate-400 mt-0.5">Override global invoicing settings</p>
                    </div>
                    <Toggle checked={form.invoicing.custom} onChange={() => setInvoicing("custom", !form.invoicing.custom)} />
                  </div>

                  <AnimatePresence>
                    {form.invoicing.custom && (
                      <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="space-y-4 overflow-hidden">
                        <div>
                          <FieldLabel>Notes (shown on invoices)</FieldLabel>
                          <textarea
                            value={form.invoicing.notes}
                            onChange={(e) => setInvoicing("notes", e.target.value)}
                            placeholder="Payment terms, special instructions..."
                            rows={2}
                            className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-700 placeholder:text-slate-400 resize-none focus:outline-none focus:ring-2 focus:ring-[#22C55E]/20 focus:border-[#22C55E]"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <FieldLabel>Net terms</FieldLabel>
                            <div className="relative">
                              <input
                                type="number"
                                min={0}
                                value={form.invoicing.netTerms}
                                onChange={(e) => setInvoicing("netTerms", parseInt(e.target.value) || 0)}
                                className="w-full pl-3 pr-12 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#22C55E]/20 focus:border-[#22C55E]"
                              />
                              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">days</span>
                            </div>
                          </div>
                          <div>
                            <FieldLabel>Tax rate</FieldLabel>
                            <div className="relative">
                              <input
                                type="number"
                                min={0}
                                max={100}
                                step={0.1}
                                value={form.invoicing.taxRate}
                                onChange={(e) => setInvoicing("taxRate", parseFloat(e.target.value) || 0)}
                                className="w-full pl-3 pr-8 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#22C55E]/20 focus:border-[#22C55E]"
                              />
                              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">%</span>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Auto invoicing */}
                  <div className="border-t border-slate-100 pt-4">
                    <div className="flex items-center justify-between mb-1">
                      <div>
                        <p className="text-sm font-medium text-slate-700">Auto invoicing</p>
                        <p className="text-xs text-slate-400 mt-0.5">
                          <a href="/settings/invoicing" className="text-[#22C55E] hover:underline">Set up auto-invoicing for all your clients at once.</a>
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-slate-400">{form.invoicing.autoInvoicing ? "Custom" : "Off"}</span>
                        <Toggle checked={form.invoicing.autoInvoicing} onChange={() => setInvoicing("autoInvoicing", !form.invoicing.autoInvoicing)} />
                      </div>
                    </div>

                    <AnimatePresence>
                      {form.invoicing.autoInvoicing && (
                        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="space-y-4 overflow-hidden pt-4">

                          {/* Amount based on */}
                          <div>
                            <FieldLabel>Amount based on</FieldLabel>
                            <div className="flex gap-2">
                              {([
                                { value: "hourly", label: "Hourly" },
                                { value: "fixed", label: "Fixed price" },
                              ] as const).map((opt) => (
                                <button
                                  key={opt.value}
                                  type="button"
                                  onClick={() => setInvoicing("autoAmountBasis", opt.value)}
                                  className={cn(
                                    "flex-1 py-2 rounded-lg text-sm font-medium border-2 transition-colors",
                                    form.invoicing.autoAmountBasis === opt.value
                                      ? "border-[#22C55E] bg-[#22C55E]/5 text-[#22C55E]"
                                      : "border-slate-200 text-slate-500 hover:border-slate-300"
                                  )}
                                >
                                  {opt.label}
                                </button>
                              ))}
                            </div>
                            {form.invoicing.autoAmountBasis === "fixed" && (
                              <div className="mt-2 flex items-center gap-2">
                                <div className="relative flex-1">
                                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">$</span>
                                  <input
                                    type="number"
                                    min={0}
                                    value={form.invoicing.autoFixedAmount}
                                    onChange={(e) => setInvoicing("autoFixedAmount", parseFloat(e.target.value) || 0)}
                                    placeholder="0.00"
                                    className="w-full pl-7 pr-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#22C55E]/20 focus:border-[#22C55E]"
                                  />
                                </div>
                                <span className="text-sm text-slate-400 shrink-0">USD</span>
                              </div>
                            )}
                          </div>

                          {/* Frequency */}
                          <div>
                            <FieldLabel>Frequency</FieldLabel>
                            <SelectField
                              value={form.invoicing.autoFrequency}
                              onChange={(v) => setInvoicing("autoFrequency", v)}
                              options={[
                                { value: "monthly", label: "Monthly" },
                                { value: "weekly", label: "Weekly" },
                                { value: "biweekly", label: "Bi-weekly" },
                              ]}
                            />
                          </div>

                          {/* Delay sending + Reminder */}
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <FieldLabel>Delay sending</FieldLabel>
                              <div className="relative">
                                <input
                                  type="number"
                                  min={0}
                                  value={form.invoicing.autoDelaySending}
                                  onChange={(e) => setInvoicing("autoDelaySending", parseInt(e.target.value) || 0)}
                                  className="w-full pl-3 pr-12 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#22C55E]/20 focus:border-[#22C55E]"
                                />
                                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">days</span>
                              </div>
                            </div>
                            <div>
                              <FieldLabel>Send reminder after due</FieldLabel>
                              <div className="relative">
                                <input
                                  type="number"
                                  min={0}
                                  value={form.invoicing.autoReminderDays}
                                  onChange={(e) => setInvoicing("autoReminderDays", parseInt(e.target.value) || 0)}
                                  className="w-full pl-3 pr-12 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#22C55E]/20 focus:border-[#22C55E]"
                                />
                                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">days</span>
                              </div>
                            </div>
                          </div>

                          {/* Line items */}
                          <div>
                            <FieldLabel>Line items</FieldLabel>
                            <LineItemsDropdown value={form.invoicing.autoLineItems} onChange={(v) => setInvoicing("autoLineItems", v)} />
                          </div>

                          {/* Toggles */}
                          <div className="space-y-3 pt-1">
                            <div className="flex items-center justify-between">
                              <span className="text-sm text-slate-600">Include non-billable time</span>
                              <Toggle checked={form.invoicing.autoIncludeNonBillable} onChange={() => setInvoicing("autoIncludeNonBillable", !form.invoicing.autoIncludeNonBillable)} />
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-sm text-slate-600">Include expenses</span>
                              <Toggle checked={form.invoicing.autoIncludeExpenses} onChange={() => setInvoicing("autoIncludeExpenses", !form.invoicing.autoIncludeExpenses)} />
                            </div>
                          </div>

                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                  </div>
                </div>
              )}

            </motion.div>
          </AnimatePresence>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-slate-100 bg-slate-50/50">
          <div className="flex gap-1">
            {MODAL_TABS.map((t, i) => (
              <div key={t} className={cn("w-1.5 h-1.5 rounded-full transition-colors", tab === t ? "bg-[#22C55E]" : "bg-slate-200")} />
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors">
              Cancel
            </button>
            <button type="button" onClick={handleSave} disabled={!form.name.trim()} className="px-4 py-2 text-sm font-medium text-white bg-[#22C55E] rounded-lg hover:bg-[#16a34a] transition-colors disabled:opacity-40 disabled:cursor-not-allowed">
              Save client
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}