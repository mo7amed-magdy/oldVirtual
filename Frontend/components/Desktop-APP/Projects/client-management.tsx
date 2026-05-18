//components/Projects/client-management.tsx
"use client"

import { useEffect, useMemo, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  Search, Upload, Plus, X, ChevronDown, Check, MoreHorizontal,
  Pencil, Trash2, Archive, Users, Building2, ChevronUp,
  MapPin, Phone, Mail, FolderOpen, DollarSign, FileText, AlertCircle, Info,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { createClient, deleteClient, getClients, updateClient } from "@/lib/api"
import { getMembers } from "@/lib/api/members"
import type { Member } from "@/types/people/members"

type ClientStatus = "active" | "archived"
type BudgetType = "hourly" | "fixed" | "retainer" | "none"
type BudgetBase = "per_person" | "per_project" | "total"
type BudgetReset = "monthly" | "quarterly" | "yearly" | "never"

interface Client {
  id: string
  status: ClientStatus
  name: string
  address: string
  phone: string
  email: string
  clientMember: string
  projects: string[]
  budget: {
    type: BudgetType
    basedOn: BudgetBase
    cost: number
    notifyAt: number
    resets: BudgetReset
    startDate: string
  } | null
  invoicing: {
    custom: boolean
    notes: string
    netTerms: number
    taxRate: number
    autoInvoicing: boolean
    autoAmountBasis: "hourly" | "fixed"
    autoFixedAmount: number
    autoFrequency: "weekly" | "biweekly" | "monthly"
    autoDelaySending: number
    autoReminderDays: number
    autoLineItems: string
    autoIncludeNonBillable: boolean
    autoIncludeExpenses: boolean
  }
}

const PROJECTS = [
  "Frontend Architecture", "API Development", "UI/UX Design System",
  "Mobile App", "Backend Services", "Data Pipeline",
]

const INITIAL_CLIENTS: Client[] = [
  {
    id: "c1", status: "active", name: "Acme Corporation", address: "123 Business Ave, New York, NY 10001",
    phone: "+1 (555) 123-4567", email: "billing@acme.com", clientMember: "m1", projects: ["Frontend Architecture", "API Development"],
    budget: { type: "hourly", basedOn: "per_project", cost: 150, notifyAt: 80, resets: "monthly", startDate: "2024-01-01" },
    invoicing: { custom: true, notes: "Net 30 payment terms", netTerms: 30, taxRate: 8.5, autoInvoicing: true, autoAmountBasis: "hourly", autoFixedAmount: 0, autoFrequency: "monthly", autoDelaySending: 0, autoReminderDays: 7, autoLineItems: "detailed_project_user_date", autoIncludeNonBillable: false, autoIncludeExpenses: false },
  },
  {
    id: "c2", status: "active", name: "TechStart Inc.", address: "456 Innovation Dr, San Francisco, CA 94107",
    phone: "+1 (555) 987-6543", email: "accounts@techstart.io", clientMember: "m2", projects: ["Mobile App"],
    budget: { type: "fixed", basedOn: "per_project", cost: 12000, notifyAt: 90, resets: "never", startDate: "2024-02-01" },
    invoicing: { custom: false, notes: "", netTerms: 15, taxRate: 0, autoInvoicing: false, autoAmountBasis: "hourly", autoFixedAmount: 0, autoFrequency: "monthly", autoDelaySending: 0, autoReminderDays: 7, autoLineItems: "detailed_project_user_date", autoIncludeNonBillable: false, autoIncludeExpenses: false },
  },
  {
    id: "c3", status: "active", name: "Global Retail Co.", address: "789 Commerce St, Chicago, IL 60601",
    phone: "+1 (555) 246-8135", email: "finance@globalretail.com", clientMember: "m3", projects: ["UI/UX Design System", "Backend Services"],
    budget: { type: "retainer", basedOn: "per_person", cost: 8000, notifyAt: 75, resets: "monthly", startDate: "2024-01-15" },
    invoicing: { custom: true, notes: "Include PO number on all invoices", netTerms: 45, taxRate: 7, autoInvoicing: true, autoAmountBasis: "hourly", autoFixedAmount: 0, autoFrequency: "monthly", autoDelaySending: 0, autoReminderDays: 7, autoLineItems: "detailed_project_user_date", autoIncludeNonBillable: false, autoIncludeExpenses: false },
  },
  {
    id: "c4", status: "archived", name: "Legacy Systems Ltd.", address: "321 Old Way, Boston, MA 02101",
    phone: "+1 (555) 111-2222", email: "old@legacy.com", clientMember: "", projects: [],
    budget: null,
    invoicing: { custom: false, notes: "", netTerms: 30, taxRate: 5, autoInvoicing: false, autoAmountBasis: "hourly", autoFixedAmount: 0, autoFrequency: "monthly", autoDelaySending: 0, autoReminderDays: 7, autoLineItems: "detailed_project_user_date", autoIncludeNonBillable: false, autoIncludeExpenses: false },
  },
]

const BUDGET_TYPES: { value: BudgetType; label: string }[] = [
  { value: "hourly", label: "Hourly rate" },
  { value: "fixed", label: "Fixed price" },
  { value: "retainer", label: "Retainer" },
  { value: "none", label: "No budget" },
]

const BUDGET_BASES: { value: BudgetBase; label: string }[] = [
  { value: "per_person", label: "Per person" },
  { value: "per_project", label: "Per project" },
  { value: "total", label: "Total" },
]

const BUDGET_RESETS: { value: BudgetReset; label: string }[] = [
  { value: "monthly", label: "Monthly" },
  { value: "quarterly", label: "Quarterly" },
  { value: "yearly", label: "Yearly" },
  { value: "never", label: "Never" },
]

const MODAL_TABS = ["General", "Contact info", "Projects", "Budget", "Invoicing"] as const
type ModalTab = typeof MODAL_TABS[number]

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: () => void; label?: string }) {
  return (
    <label className="flex items-center gap-2.5 cursor-pointer select-none">
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={onChange}
        className={cn("relative inline-flex h-5 w-9 shrink-0 rounded-full border-2 border-transparent transition-colors duration-200", checked ? "bg-[#22C55E]" : "bg-slate-200")}
      >
        <span className={cn("inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform duration-200", checked ? "translate-x-4" : "translate-x-0")} />
      </button>
      {label && <span className="text-sm text-slate-600">{label}</span>}
    </label>
  )
}

function FieldLabel({ children, required }: { children: React.ReactNode; required?: boolean }) {
  return (
    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
      {children}{required && <span className="text-red-400 ml-0.5">*</span>}
    </label>
  )
}

function Input({ value, onChange, placeholder, type = "text" }: { value: string | number; onChange: (v: string) => void; placeholder?: string; type?: string }) {
  return (
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#22C55E]/20 focus:border-[#22C55E] transition-colors"
    />
  )
}

function SelectField<T extends string>({ value, onChange, options }: { value: T; onChange: (v: T) => void; options: { value: T; label: string }[] }) {
  const [open, setOpen] = useState(false)
  const label = options.find((o) => o.value === value)?.label ?? "Select"
  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-700 hover:bg-slate-50 transition-colors focus:outline-none focus:ring-2 focus:ring-[#22C55E]/20 focus:border-[#22C55E]"
      >
        <span>{label}</span>
        <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
      </button>
      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: -4 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -4 }}
              transition={{ duration: 0.12 }}
              className="absolute left-0 top-10 z-20 w-full bg-white rounded-xl border border-slate-100 shadow-lg py-1"
            >
              {options.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => { onChange(opt.value); setOpen(false) }}
                  className="w-full flex items-center justify-between px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 transition-colors"
                >
                  {opt.label}
                  {opt.value === value && <Check className="w-3.5 h-3.5 text-[#22C55E]" />}
                </button>
              ))}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}

function ProjectsSelector({ selected, onChange }: { selected: string[]; onChange: (v: string[]) => void }) {
  function toggle(p: string) {
    onChange(selected.includes(p) ? selected.filter((x) => x !== p) : [...selected, p])
  }
  const allSelected = selected.length === PROJECTS.length
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <FieldLabel>Projects / work orders</FieldLabel>
        <button
          type="button"
          onClick={() => onChange(allSelected ? [] : [...PROJECTS])}
          className="text-xs font-medium text-[#22C55E] hover:text-[#16a34a] transition-colors"
        >
          {allSelected ? "Deselect all" : "Select all"}
        </button>
      </div>
      <div className="space-y-1 max-h-48 overflow-y-auto pr-1">
        {PROJECTS.map((p) => (
          <label key={p} className="flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-slate-50 cursor-pointer transition-colors">
            <div
              onClick={() => toggle(p)}
              className={cn("w-4 h-4 rounded border-2 flex items-center justify-center shrink-0 transition-colors cursor-pointer", selected.includes(p) ? "bg-[#22C55E] border-[#22C55E]" : "border-slate-300")}
            >
              {selected.includes(p) && <Check className="w-2.5 h-2.5 text-white" />}
            </div>
            <span className="text-sm text-slate-600">{p}</span>
          </label>
        ))}
      </div>
    </div>
  )
}

function ClientMemberSelector({ selected, onChange, members }: { selected: string; onChange: (v: string) => void; members: Member[] }) {
  const [open, setOpen] = useState(false)
  const selectedMember = members.find(m => m.id === selected)

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-1.5">
        <FieldLabel>Client member</FieldLabel>
        <button
          type="button"
          onClick={() => setOpen(v => !v)}
          className="p-1 hover:bg-slate-100 rounded-full transition-colors"
        >
        </button>
      </div>
      <div className="relative">
        <button
          type="button"
          onClick={() => setOpen(v => !v)}
          className="w-full flex items-center justify-between px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-700 hover:bg-slate-50 transition-colors focus:outline-none focus:ring-2 focus:ring-[#22C55E]/20 focus:border-[#22C55E]"
        >
          {selectedMember ? (
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-white" style={{ backgroundColor: selectedMember.avatarColor }}>
                {selectedMember.avatar}
              </div>
              <span>{selectedMember.name}</span>
            </div>
          ) : (
            <span className="text-slate-400">Select a member</span>
          )}
          <ChevronDown className={cn("w-3.5 h-3.5 text-slate-400 transition-transform", open && "rotate-180")} />
        </button>
        <AnimatePresence>
          {open && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: -4 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: -4 }}
                transition={{ duration: 0.12 }}
                className="absolute left-0 top-full mt-1 z-20 w-full bg-white rounded-xl border border-slate-100 shadow-lg py-1 max-h-48 overflow-y-auto"
              >
                {members.map((member) => (
                  <button
                    key={member.id}
                    type="button"
                    onClick={() => { onChange(member.id); setOpen(false) }}
                    className={cn("w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-slate-50 transition-colors", selected === member.id && "bg-[#22C55E]/5")}
                  >
                    <div className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-white shrink-0" style={{ backgroundColor: member.avatarColor }}>
                      {member.avatar}
                    </div>
                    <div className="text-left min-w-0">
                      <div className="text-slate-700">{member.name}</div>
                      <div className="text-xs text-slate-400">{member.email}</div>
                    </div>
                    {selected === member.id && <Check className="w-3.5 h-3.5 text-[#22C55E] shrink-0" />}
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

const LINE_ITEM_GROUPS = [
  {
    group: "Detailed by project",
    items: [
      { value: "detailed_project_user_date", label: "By user, project, and date", example: "Jon Doe · Development (Thu, Jan 1, 2026)" },
      { value: "detailed_project_date", label: "By project and date", example: "Development (Thu, Jan 1, 2026)" },
      { value: "detailed_project_user", label: "By user and project", example: "Jon Doe · Development (Jan 1 – Jan 8, 2026)" },
    ],
  },
  {
    group: "Detailed by to-do",
    items: [
      { value: "detailed_todo_user_date", label: "By user, to-do, and date", example: "Jon Doe · Upgrade database (Thu, Jan 1, 2026)" },
      { value: "detailed_todo_date", label: "By to-do and date", example: "Upgrade database (Thu, Jan 1, 2026)" },
      { value: "detailed_todo_user", label: "By user and to-do", example: "Jon Doe · Upgrade database (Jan 1 – Jan 8, 2026)" },
    ],
  },
  {
    group: "Summary",
    items: [
      { value: "summary_user_date", label: "By user and date", example: "Jon Doe (Thu, Jan 1, 2026)" },
      { value: "summary_user", label: "By user", example: "Jon Doe (Jan 1 – Jan 8, 2026)" },
      { value: "summary_project", label: "By project", example: "Development (Jan 1 – Jan 8, 2026)" },
      { value: "summary_todo", label: "By to-do", example: "Upgrade database (Jan 1 – Jan 8, 2026)" },
      { value: "summary_date", label: "By date", example: "Thu, Jan 1, 2026" },
    ],
  },
]

function LineItemsDropdown({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [open, setOpen] = useState(false)
  const selected = LINE_ITEM_GROUPS.flatMap((g) => g.items).find((i) => i.value === value)
  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm hover:bg-slate-50 transition-colors focus:outline-none focus:ring-2 focus:ring-[#22C55E]/20 focus:border-[#22C55E]"
      >
        <div className="text-left min-w-0">
          <div className="text-sm text-slate-700 truncate">{selected?.label ?? "Select line item format"}</div>
          {selected && <div className="text-xs text-slate-400 truncate">{selected.example}</div>}
        </div>
        <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0 ml-2" />
      </button>
      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: -4 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -4 }}
              transition={{ duration: 0.12 }}
              className="absolute left-0 top-full mt-1 z-20 w-full bg-white rounded-xl border border-slate-100 shadow-lg py-1 max-h-72 overflow-y-auto"
            >
              {LINE_ITEM_GROUPS.map((group) => (
                <div key={group.group}>
                  <div className="px-3 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider bg-slate-50 border-y border-slate-100 first:border-t-0">
                    {group.group}
                  </div>
                  {group.items.map((item) => (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => { onChange(item.value); setOpen(false) }}
                      className={cn("w-full text-left px-3 py-2.5 hover:bg-slate-50 transition-colors flex items-start justify-between gap-2", item.value === value && "bg-[#22C55E]/5")}
                    >
                      <div className="min-w-0">
                        <div className="text-sm text-slate-700">{item.label}</div>
                        <div className="text-xs text-slate-400 mt-0.5">{item.example}</div>
                      </div>
                      {item.value === value && <Check className="w-3.5 h-3.5 text-[#22C55E] shrink-0 mt-1" />}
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

function emptyClient(): Omit<Client, "id" | "status"> {
  return {
    name: "", address: "", phone: "", email: "", clientMember: "",
    projects: [],
    budget: { type: "hourly", basedOn: "per_project", cost: 0, notifyAt: 80, resets: "monthly", startDate: "" },
    invoicing: { custom: false, notes: "", netTerms: 30, taxRate: 0, autoInvoicing: false, autoAmountBasis: "hourly", autoFixedAmount: 0, autoFrequency: "monthly", autoDelaySending: 0, autoReminderDays: 7, autoLineItems: "detailed_project_user_date", autoIncludeNonBillable: false, autoIncludeExpenses: false },
  }
}

function ClientModal({ onClose, onSave, members }: { onClose: () => void; onSave: (c: Omit<Client, "id" | "status">) => void; members: Member[] }) {
  const [tab, setTab] = useState<ModalTab>("General")
  const [form, setForm] = useState(emptyClient())
  const [addressExpanded, setAddressExpanded] = useState(false)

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
        <div className="px-6 py-5 min-h-[320px] overflow-y-auto max-h-[55vh]">
          <AnimatePresence mode="wait">
            <motion.div key={tab} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.12 }}>

              {tab === "General" && (
                <div className="space-y-4">
                  <div>
                    <FieldLabel required>Name</FieldLabel>
                    <Input value={form.name} onChange={(v) => set("name", v)} placeholder="Client or company name" />
                  </div>
                  <ClientMemberSelector selected={form.clientMember} onChange={(v) => set("clientMember", v)} members={members} />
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
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input
                        type="email"
                        value={form.email}
                        onChange={(e) => set("email", e.target.value)}
                        placeholder="billing@company.com"
                        className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#22C55E]/20 focus:border-[#22C55E]"
                      />
                    </div>
                    <p className="text-xs text-slate-400 mt-1.5">Separate multiple emails with a comma</p>
                  </div>
                </div>
              )}

              {tab === "Projects" && (
                <ProjectsSelector selected={form.projects} onChange={(v) => set("projects", v)} />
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
                <div className="space-y-5">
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

function RowMenu({ client, onArchive, onDelete }: { client: Client; onArchive: () => void; onDelete: () => void }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="relative">
      <button
        onClick={(e) => { e.stopPropagation(); setOpen((v) => !v) }}
        className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
      >
        <MoreHorizontal className="w-4 h-4 text-slate-400" />
      </button>
      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: -4 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -4 }}
              transition={{ duration: 0.12 }}
              className="absolute right-0 top-8 z-20 bg-white rounded-xl border border-slate-100 shadow-lg py-1 w-40"
            >
              {[
                { icon: <Pencil className="w-3.5 h-3.5" />, label: "Edit", action: () => setOpen(false) },
                { icon: <Archive className="w-3.5 h-3.5" />, label: client.status === "active" ? "Archive" : "Unarchive", action: () => { onArchive(); setOpen(false) } },
                { icon: <Trash2 className="w-3.5 h-3.5" />, label: "Delete", action: () => { onDelete(); setOpen(false) }, danger: true },
              ].map((item) => (
                <button
                  key={item.label}
                  onClick={(e) => { e.stopPropagation(); item.action() }}
                  className={cn("w-full flex items-center gap-2.5 px-3 py-2 text-xs hover:bg-slate-50 transition-colors", item.danger ? "text-red-500 hover:bg-red-50" : "text-slate-600")}
                >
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

function BudgetDisplay({ budget }: { budget: Client["budget"] }) {
  if (!budget || budget.type === "none") return <span className="text-xs text-slate-300">—</span>
  const typeLabel = BUDGET_TYPES.find((t) => t.value === budget.type)?.label ?? budget.type
  return (
    <div>
      <div className="text-sm font-medium text-slate-700">${budget.cost.toLocaleString()}</div>
      <div className="text-xs text-slate-400">{typeLabel} · resets {budget.resets}</div>
    </div>
  )
}

function AutoInvoicingBadge({ invoicing }: { invoicing: Client["invoicing"] }) {
  if (!invoicing.autoInvoicing) {
    return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-100 text-slate-500">Off</span>
  }
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-50 text-emerald-600">
      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
      {invoicing.autoFrequency.charAt(0).toUpperCase() + invoicing.autoFrequency.slice(1)}
    </span>
  )
}

export function Clients() {
  const [tab, setTab] = useState<ClientStatus>("active")
  const [search, setSearch] = useState("")
  const [showModal, setShowModal] = useState(false)
  const [clients, setClients] = useState<Client[]>([])
  const [members, setMembers] = useState<Member[]>([])
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    let cancelled = false
    setLoading(true)
    Promise.all([getClients(), getMembers()])
      .then(([clientRows, memberRows]) => {
        if (cancelled) return
        setClients(clientRows as unknown as Client[])
        setMembers(memberRows)
      })
      .catch((err) => {
        console.error("Failed to fetch data:", err)
        if (!cancelled) {
          setClients(INITIAL_CLIENTS)
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const counts = useMemo(() => ({
    active: clients.filter((c) => c.status === "active").length,
    archived: clients.filter((c) => c.status === "archived").length,
  }), [clients])

  const filtered = useMemo(() => clients.filter((c) =>
    c.status === tab && c.name.toLowerCase().includes(search.toLowerCase())
  ), [clients, tab, search])

  async function addClient(data: Omit<Client, "id" | "status">) {
    const created = await createClient(data as any, "desktop-clients")
    setClients((prev) => [...prev, created as unknown as Client])
  }

  async function archiveClient(id: string) {
    const current = clients.find((c) => c.id === id)
    const nextStatus = current?.status === "active" ? "archived" : "active"
    await updateClient(id, { status: nextStatus } as any, "desktop-clients")
    setClients((prev) => prev.map((c) => (c.id === id ? { ...c, status: nextStatus } : c)))
  }

  async function deleteClientRow(id: string) {
    await deleteClient(id)
    setClients((prev) => prev.filter((c) => c.id !== id))
  }

  async function handleExportClients() {
    const ExcelJS = await import("exceljs")
    const workbook = new ExcelJS.Workbook()
    const worksheet = workbook.addWorksheet("Clients")
    
    // Add headers
    worksheet.columns = [
      { header: "Name", key: "name", width: 20 },
      { header: "Status", key: "status", width: 15 },
      { header: "Budget Type", key: "budgetType", width: 15 },
      { header: "Budget Cost", key: "budgetCost", width: 15 },
      { header: "Budget Resets", key: "budgetResets", width: 15 },
      { header: "Auto-invoicing", key: "autoInvoicing", width: 20 },
      { header: "Auto Amount Basis", key: "autoAmountBasis", width: 20 },
      { header: "Projects Count", key: "projectsCount", width: 15 },
      { header: "Projects", key: "projects", width: 30 },
    ]
    
    // Add data rows
    const rows = filtered.map((client) => {
      const budgetType = client.budget
        ? client.budget.type === "fixed"
          ? "Fixed fee"
          : "Hourly"
        : "—"
      const budgetCost = client.budget
        ? client.budget.type === "fixed"
          ? `$${client.budget.cost.toLocaleString()}`
          : `$${client.budget.cost}/h`
        : "—"
      const budgetResets = client.budget ? client.budget.resets : "—"
      const projectsLabel =
        client.projects.length > 0 ? client.projects.join(", ") : "No projects assigned"
      const autoInvoicingLabel = client.invoicing.autoInvoicing
        ? `On (${client.invoicing.autoFrequency})`
        : "Off"
      
      return {
        name: client.name,
        status: client.status,
        budgetType,
        budgetCost,
        budgetResets,
        autoInvoicing: autoInvoicingLabel,
        autoAmountBasis: client.invoicing.autoAmountBasis,
        projectsCount: client.projects.length,
        projects: projectsLabel,
      }
    })
    
    rows.forEach(row => worksheet.addRow(row))
    
    // Add metadata at the end
    worksheet.addRow({})
    worksheet.addRow(["Tab", tab])
    worksheet.addRow(["Search", search || "—"])
    worksheet.addRow(["Exported At", new Date().toLocaleString()])
    
    const buffer = await workbook.xlsx.writeBuffer()
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `clients-${tab}.xlsx`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="p-6 space-y-5">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold text-slate-800">Clients</h1>
        <p className="text-slate-500 text-sm">Manage your client relationships and billing</p>
      </motion.div>

      {/* Tab switch */}
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="inline-flex bg-slate-100 rounded-xl p-1 gap-1">
        {(["active", "archived"] as const).map((t) => (
          <button
            key={t}
            onClick={() => { setTab(t); setSearch("") }}
            className={cn("flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all", tab === t ? "bg-white shadow-sm text-slate-800" : "text-slate-500 hover:text-slate-700")}
          >
            <Users className="w-4 h-4" />
            {t.charAt(0).toUpperCase() + t.slice(1)}
            <span className={cn("text-[11px] font-semibold px-1.5 py-0.5 rounded-full", tab === t ? "bg-[#22C55E]/10 text-[#22C55E]" : "bg-slate-200 text-slate-400")}>
              {counts[t]}
            </span>
          </button>
        ))}
      </motion.div>

      {/* Search + Actions */}
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }} className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search clients..."
            className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#22C55E]/20 focus:border-[#22C55E]"
          />
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={handleExportClients}
            className="flex items-center gap-2 px-3.5 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
          >
            <Upload className="w-4 h-4" />Export clients
          </button>
          <button onClick={() => setShowModal(true)} className="flex items-center gap-2 px-3.5 py-2 text-sm font-medium text-white bg-[#22C55E] rounded-lg hover:bg-[#16a34a] transition-colors">
            <Plus className="w-4 h-4" />Add client
          </button>
        </div>
      </motion.div>

      {/* Table */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 }} className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100">
              {[
                { label: "Name", icon: <Building2 className="w-3.5 h-3.5" /> },
                { label: "Budget", icon: <DollarSign className="w-3.5 h-3.5" /> },
                { label: "Auto-invoicing", icon: <FileText className="w-3.5 h-3.5" /> },
              ].map((col) => (
                <th key={col.label} className="text-left px-5 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  <div className="flex items-center gap-1.5">
                    <span className="text-slate-300">{col.icon}</span>{col.label}
                  </div>
                </th>
              ))}
              <th className="w-10 px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            <AnimatePresence>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-5 py-16 text-center">
                    <div className="flex flex-col items-center gap-2">
                      <Users className="w-8 h-8 text-slate-200" />
                      <p className="text-sm text-slate-400">No {tab} clients found</p>
                    </div>
                  </td>
                </tr>
              ) : filtered.map((client, index) => (
                <motion.tr
                  key={client.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  transition={{ delay: index * 0.04 }}
                  className="group hover:bg-slate-50/80 transition-colors"
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-linear-to-br from-slate-100 to-slate-200 flex items-center justify-center shrink-0">
                        <Building2 className="w-4 h-4 text-slate-400" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-700">{client.name}</p>
                        <p className="text-xs text-slate-400 mt-0.5">
                          {client.projects.length > 0 ? `${client.projects.length} project${client.projects.length !== 1 ? "s" : ""}` : "No projects assigned"}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <BudgetDisplay budget={client.budget} />
                  </td>
                  <td className="px-5 py-4">
                    <AutoInvoicingBadge invoicing={client.invoicing} />
                  </td>
                  <td className="px-4 py-4">
                    <RowMenu client={client} onArchive={() => void archiveClient(client.id)} onDelete={() => void deleteClientRow(client.id)} />
                  </td>
                </motion.tr>
              ))}
            </AnimatePresence>
          </tbody>
        </table>

        {filtered.length > 0 && (
          <div className="px-5 py-3 border-t border-slate-50 flex items-center justify-between">
            <span className="text-xs text-slate-400">{filtered.length} client{filtered.length !== 1 ? "s" : ""}</span>
            <span className="text-xs text-slate-300">{tab === "active" ? "Showing all active clients" : "Showing all archived clients"}</span>
          </div>
        )}
      </motion.div>

      {/* Modal */}
      <AnimatePresence>
        {showModal && <ClientModal onClose={() => setShowModal(false)} onSave={(c) => void addClient(c)} members={members} />}
      </AnimatePresence>
    </div>
  )
}

