"use client"

import { useEffect, useMemo, useState } from "react"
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
import { getClientFormConfig } from "@/lib/api/client-form"
import type { Member } from "@/types/people/members"
import { getMemberContactFromFieldData, memberDetailsFromRecord } from "../../lib/member-contact"
import { BUDGET_BASES, BUDGET_RESETS, BUDGET_TYPES } from "../../constants"
import { MODAL_TABS, type ClientFormData, type ModalTab } from "../../types"
import type { Client as ApiClient } from "@/lib/api/clients"
import { emptyClient } from "../../utils"
import { FORM_FIELD, FORM_GRID, FORM_STACK, useClientFormTheme } from "../../../shared/form-styles"
import {
  DatePickerField,
  FormField,
  Input,
  PreviewField,
  SelectField,
  Toggle,
} from "../../../shared/primitives"
import { ClientMemberSelector } from "../../selectors/client-member-selector"
import { LineItemsDropdown } from "../../selectors/line-items-dropdown"
import { ProjectsSelector, type ProjectOption } from "../../selectors/projects-selector"

const SCROLL_HIDDEN =
  "overflow-y-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"

export type ClientSaveMeta = {
  mode: "create" | "edit"
  clientId?: string
  budgetId?: string
  invoicingId?: string
}

export function ClientModal({
  onClose,
  onSave,
  members,
  initialMemberId,
  mode = "create",
  initialData,
  editClientId,
}: {
  onClose: () => void
  onSave: (c: ClientFormData, meta: ClientSaveMeta) => void | Promise<void>
  members: Member[]
  initialMemberId?: string
  mode?: "create" | "edit"
  initialData?: ApiClient
  editClientId?: string
}) {
  const isEdit = mode === "edit"
  const [tab, setTab] = useState<ModalTab>("General")
  const [form, setForm] = useState<ClientFormData>(() =>
    initialData
      ? {
          ...initialData,
          budget: initialData.budget ?? emptyClient().budget,
        }
      : emptyClient(),
  )
  const [addressExpanded, setAddressExpanded] = useState(false)
  const [projectOptions, setProjectOptions] = useState<ProjectOption[]>([])
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)

  const eligibleMembers = useMemo(() => {
    const isClientRole = (role: string) => role.toLowerCase().replace(/\s+/g, "") === "client"
    return members.filter((member) => isClientRole(member.role))
  }, [members])

  useEffect(() => {
    let cancelled = false
    getClientFormConfig()
      .then((config) => {
        if (cancelled) return
        setProjectOptions(
          config.options.projects
            .filter((p) => p.id)
            .map((p) => ({ id: p.id!, name: p.label })),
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
    if (!initialData) return
    setForm({
      ...initialData,
      budget: initialData.budget ?? emptyClient().budget,
    })
  }, [initialData])

  useEffect(() => {
    if (isEdit || !initialMemberId) return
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

  async function handleSave() {
    if (!form.name.trim() || saving) return
    setSaving(true)
    setSaveError(null)
    try {
      await Promise.resolve(
        onSave(form, {
          mode,
          clientId: editClientId,
          budgetId: initialData?.budgetId,
          invoicingId: initialData?.invoicingId,
        }),
      )
      onClose()
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : "Failed to save client")
    } finally {
      setSaving(false)
    }
  }

  const theme = useClientFormTheme()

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
      className={cn("fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6", theme.modal.overlay)}
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0, y: 8 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 8 }}
        transition={{ duration: 0.18 }}
        className={cn(
          "flex w-full max-w-3xl flex-col overflow-hidden rounded-2xl shadow-2xl",
          theme.modal.panel,
        )}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal header */}
        <div className={cn("flex shrink-0 items-center justify-between border-b px-5 py-4", theme.modal.headerBorder)}>
          <div>
            <h2 className={cn("text-lg font-bold", theme.modal.title)}>
              {isEdit ? "Edit client" : "New client"}
            </h2>
            <p className={cn("mt-0.5 text-sm", theme.modal.subtitle)}>
              {isEdit ? "Update client details and linked projects" : "Fill in the details to create a new client"}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className={cn(
              "rounded-lg p-2 transition-colors",
              theme.isDark ? "hover:bg-[#2e3447]" : "hover:bg-slate-100",
            )}
          >
            <X className={cn("h-5 w-5", theme.isDark ? "text-[#bccbb9]" : "text-slate-400")} />
          </button>
        </div>

        {/* Tab bar */}
        <div className={cn("flex shrink-0 gap-1 overflow-x-auto border-b px-5", theme.modal.headerBorder)}>
          {MODAL_TABS.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={cn(
                "flex items-center gap-1.5 px-3 py-3 text-xs font-semibold whitespace-nowrap border-b-2 transition-colors",
                tab === t ? theme.tab.active : theme.tab.inactive,
              )}
            >
              {TAB_ICONS[t]}{t.toUpperCase()}
            </button>
          ))}
        </div>

        {/* Tab content */}
        <div
          className={cn(
            "min-h-[320px] max-h-[55vh] px-5 py-5",
            tab === "Projects" || tab === "Invoicing" ? "flex flex-col overflow-hidden" : SCROLL_HIDDEN,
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
                <motion.div className={FORM_STACK}>
                  <ClientMemberSelector
                    selected={form.clientMember}
                    onChange={(memberId) => void handleMemberSelect(memberId)}
                    members={eligibleMembers}
                    disabled={isEdit}
                  />
                  <FormField label="Name" required hint="Filled from the selected client member">
                    <PreviewField value={form.name} placeholder="Select a client member" />
                  </FormField>
                  <div className={FORM_FIELD}>
                    <div className="mb-1.5 flex items-center justify-between">
                      <span className={theme.label}>Address</span>
                      <button
                        type="button"
                        onClick={() => setAddressExpanded((v) => !v)}
                        className={cn(
                          "flex items-center gap-1 text-xs transition-colors",
                          theme.isDark ? "text-[#bccbb9] hover:text-[#dce1fb]" : "text-slate-400 hover:text-slate-600",
                        )}
                      >
                        <MapPin className="w-3 h-3" />
                        {addressExpanded ? "Collapse" : "Expand"}
                        {addressExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                      </button>
                    </div>
                    {addressExpanded ? (
                      <div className={FORM_STACK}>
                        <Input value={form.address} onChange={(v) => set("address", v)} placeholder="Street address" />
                        <div className={FORM_GRID}>
                          <Input value={form.city} onChange={(v) => set("city", v)} placeholder="City" />
                          <Input value={form.state} onChange={(v) => set("state", v)} placeholder="State / Province" />
                        </div>
                        <div className={FORM_GRID}>
                          <Input value={form.zip} onChange={(v) => set("zip", v)} placeholder="ZIP / Postal code" />
                          <Input value={form.country} onChange={(v) => set("country", v)} placeholder="Country" />
                        </div>
                      </div>
                    ) : (
                      <Input value={form.address} onChange={(v) => set("address", v)} placeholder="Full address (click expand for fields)" />
                    )}
                  </div>
                </motion.div>
              )}

              {tab === "Contact info" && (
                <div className={FORM_STACK}>
                  <FormField label="Phone number">
                    <div className="relative">
                      <Phone
                        className={cn(
                          "absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2",
                          theme.isDark ? "text-[#bccbb9]" : "text-slate-400",
                        )}
                      />
                      <input
                        type="tel"
                        value={form.phone}
                        onChange={(e) => set("phone", e.target.value)}
                        placeholder="+1 (555) 000-0000"
                        className={cn(theme.control, "pl-9")}
                      />
                    </div>
                  </FormField>
                  <FormField label="Email addresses" hint="Preview from member profile; not editable here">
                    <PreviewField value={form.email} placeholder="Select a client member" />
                  </FormField>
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
                <div className={FORM_STACK}>
                  <div className={FORM_GRID}>
                    <FormField label="Type" required>
                      <SelectField value={form.budget?.type ?? "none"} onChange={(v) => setBudget("type", v)} options={BUDGET_TYPES} />
                    </FormField>
                    <FormField label="Based on" required>
                      <SelectField value={form.budget?.basedOn ?? "per_project"} onChange={(v) => setBudget("basedOn", v)} options={BUDGET_BASES} />
                    </FormField>
                  </div>
                  <div className={FORM_GRID}>
                    <FormField label="Cost" required>
                      <div className="relative">
                        <span className={cn("absolute left-3 top-1/2 -translate-y-1/2 text-sm", theme.isDark ? "text-[#bccbb9]" : "text-slate-400")}>$</span>
                        <input
                          type="number"
                          min={0}
                          value={form.budget?.cost ?? 0}
                          onChange={(e) => setBudget("cost", parseFloat(e.target.value) || 0)}
                          className={cn(theme.control, "pl-7")}
                        />
                      </div>
                    </FormField>
                    <FormField label="Notify at">
                      <div className="relative">
                        <input
                          type="number"
                          min={0}
                          max={100}
                          value={form.budget?.notifyAt ?? 80}
                          onChange={(e) => setBudget("notifyAt", parseFloat(e.target.value) || 0)}
                          className={cn(theme.control, "pr-8")}
                        />
                        <span className={cn("absolute right-3 top-1/2 -translate-y-1/2 text-sm", theme.isDark ? "text-[#bccbb9]" : "text-slate-400")}>%</span>
                      </div>
                    </FormField>
                  </div>
                  <div className={FORM_GRID}>
                    <FormField label="Resets" required>
                      <SelectField value={form.budget?.resets ?? "monthly"} onChange={(v) => setBudget("resets", v)} options={BUDGET_RESETS} />
                    </FormField>
                    <FormField label="Start date">
                      <DatePickerField
                        value={form.budget?.startDate ?? ""}
                        onChange={(v) => setBudget("startDate", v)}
                        placeholder="Select date"
                      />
                    </FormField>
                  </div>
                </div>
              )}

              {tab === "Invoicing" && (
                <div className={cn("flex-1 min-h-0", SCROLL_HIDDEN)}>
                  <div className={cn(FORM_STACK, "pr-1")}>
                  {/* Custom toggle */}
                  <div className={cn("flex items-center justify-between", theme.card)}>
                    <div>
                      <p className={cn("font-medium", theme.bodyText)}>Custom for this client</p>
                      <p className={cn("mt-0.5 text-xs", theme.hint)}>Override global invoicing settings</p>
                    </div>
                    <Toggle checked={form.invoicing.custom} onChange={() => setInvoicing("custom", !form.invoicing.custom)} />
                  </div>

                  <AnimatePresence>
                    {form.invoicing.custom && (
                        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className={cn(FORM_STACK, "overflow-hidden")}>
                        <FormField label="Notes (shown on invoices)">
                          <textarea
                            value={form.invoicing.notes}
                            onChange={(e) => setInvoicing("notes", e.target.value)}
                            placeholder="Payment terms, special instructions..."
                            rows={2}
                            className={theme.textarea}
                          />
                        </FormField>
                        <div className={FORM_GRID}>
                          <FormField label="Net terms">
                            <div className="relative">
                              <input
                                type="number"
                                min={0}
                                value={form.invoicing.netTerms}
                                onChange={(e) => setInvoicing("netTerms", parseInt(e.target.value) || 0)}
                                className={cn(theme.control, "pr-12")}
                              />
                              <span className={cn("absolute right-3 top-1/2 -translate-y-1/2 text-xs", theme.isDark ? "text-[#bccbb9]" : "text-slate-400")}>days</span>
                            </div>
                          </FormField>
                          <FormField label="Tax rate">
                            <div className="relative">
                              <input
                                type="number"
                                min={0}
                                max={100}
                                step={0.1}
                                value={form.invoicing.taxRate}
                                onChange={(e) => setInvoicing("taxRate", parseFloat(e.target.value) || 0)}
                                className={cn(theme.control, "pr-8")}
                              />
                              <span className={cn("absolute right-3 top-1/2 -translate-y-1/2 text-sm", theme.isDark ? "text-[#bccbb9]" : "text-slate-400")}>%</span>
                            </div>
                          </FormField>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Auto invoicing */}
                  <div className={cn("border-t pt-4", theme.modal.headerBorder)}>
                    <div className="mb-1 flex items-center justify-between">
                      <div>
                        <p className={cn("font-medium", theme.bodyText)}>Auto invoicing</p>
                        <p className={cn("mt-0.5 text-xs", theme.hint)}>
                          <a href="/settings/invoicing" className={cn(theme.accent.link, "hover:underline")}>
                            Set up auto-invoicing for all your clients at once.
                          </a>
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={cn("text-xs", theme.hint)}>{form.invoicing.autoInvoicing ? "Custom" : "Off"}</span>
                        <Toggle checked={form.invoicing.autoInvoicing} onChange={() => setInvoicing("autoInvoicing", !form.invoicing.autoInvoicing)} />
                      </div>
                    </div>

                    <AnimatePresence>
                      {form.invoicing.autoInvoicing && (
                        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className={cn(FORM_STACK, "overflow-hidden pt-4")}>

                          {/* Amount based on */}
                          <FormField label="Amount based on">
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
                                      ? theme.segment.active
                                      : theme.segment.inactive
                                  )}
                                >
                                  {opt.label}
                                </button>
                              ))}
                            </div>
                            {form.invoicing.autoAmountBasis === "fixed" && (
                              <div className="mt-2 flex items-center gap-2">
                                <div className="relative flex-1">
                                  <span className={cn("absolute left-3 top-1/2 -translate-y-1/2 text-sm", theme.isDark ? "text-[#bccbb9]" : "text-slate-400")}>$</span>
                                  <input
                                    type="number"
                                    min={0}
                                    value={form.invoicing.autoFixedAmount}
                                    onChange={(e) => setInvoicing("autoFixedAmount", parseFloat(e.target.value) || 0)}
                                    placeholder="0.00"
                                    className={cn(theme.control, "pl-7")}
                                  />
                                </div>
                                <span className={cn("shrink-0 text-sm", theme.hint)}>USD</span>
                              </div>
                            )}
                          </FormField>

                          {/* Frequency */}
                          <FormField label="Frequency">
                            <SelectField
                              value={form.invoicing.autoFrequency}
                              onChange={(v) => setInvoicing("autoFrequency", v)}
                              options={[
                                { value: "monthly", label: "Monthly" },
                                { value: "weekly", label: "Weekly" },
                                { value: "biweekly", label: "Bi-weekly" },
                              ]}
                            />
                          </FormField>

                          {/* Delay sending + Reminder */}
                          <div className={FORM_GRID}>
                            <FormField label="Delay sending">
                              <div className="relative">
                                <input
                                  type="number"
                                  min={0}
                                  value={form.invoicing.autoDelaySending}
                                  onChange={(e) => setInvoicing("autoDelaySending", parseInt(e.target.value) || 0)}
                                  className={cn(theme.control, "pr-12")}
                                />
                                <span className={cn("absolute right-3 top-1/2 -translate-y-1/2 text-xs", theme.isDark ? "text-[#bccbb9]" : "text-slate-400")}>days</span>
                              </div>
                            </FormField>
                            <FormField label="Send reminder after due">
                              <div className="relative">
                                <input
                                  type="number"
                                  min={0}
                                  value={form.invoicing.autoReminderDays}
                                  onChange={(e) => setInvoicing("autoReminderDays", parseInt(e.target.value) || 0)}
                                  className={cn(theme.control, "pr-12")}
                                />
                                <span className={cn("absolute right-3 top-1/2 -translate-y-1/2 text-xs", theme.isDark ? "text-[#bccbb9]" : "text-slate-400")}>days</span>
                              </div>
                            </FormField>
                          </div>

                          {/* Line items */}
                          <FormField label="Line items">
                            <LineItemsDropdown value={form.invoicing.autoLineItems} onChange={(v) => setInvoicing("autoLineItems", v)} />
                          </FormField>

                          {/* Toggles */}
                          <div className="space-y-3 pt-1">
                            <div className="flex items-center justify-between">
                              <span className={theme.mutedText}>Include non-billable time</span>
                              <Toggle checked={form.invoicing.autoIncludeNonBillable} onChange={() => setInvoicing("autoIncludeNonBillable", !form.invoicing.autoIncludeNonBillable)} />
                            </div>
                            <div className="flex items-center justify-between">
                              <span className={theme.mutedText}>Include expenses</span>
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
        {saveError ? (
          <motion.div className="mx-5 mb-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
            {saveError}
          </motion.div>
        ) : null}
        <div className={cn("flex shrink-0 items-center justify-between border-t px-5 py-4", theme.footer.border, theme.modal.footerBg)}>
          <div className="flex gap-1">
            {MODAL_TABS.map((t) => (
              <div
                key={t}
                className={cn(
                  "h-1.5 w-1.5 rounded-full transition-colors",
                  tab === t ? theme.accent.dot : theme.footer.dotInactive,
                )}
              />
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className={cn("rounded-lg px-4 py-2 text-sm font-medium transition-colors", theme.footer.cancel)}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => void handleSave()}
              disabled={!form.name.trim() || saving}
              className={cn(
                "rounded-lg px-4 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40",
                theme.accent.primarySolid,
              )}
            >
              {saving ? "Saving…" : isEdit ? "Save changes" : "Save client"}
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}