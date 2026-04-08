"use client"

import { useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { X, Info, ChevronDown, CheckSquare, Square } from "lucide-react"
import { cn } from "@/lib/utils"
import { SimpleDropdown } from "../components/shared"

// ─── Types ────────────────────────────────────────────────────────────────────

type AccrualSchedule = "None" | "Annual" | "Monthly" | "Hours worked" | "Policy joined date"
type PaidStatus = "Paid" | "Unpaid"
type AmountUnit = "hours / month" | "hours / year"
type AccrualDay = "Monthly anniversary" | "First day of the month" | "Last day of the month"

interface PolicyForm {
  name: string
  accrual: AccrualSchedule
  startingBalance: string
  maxAccrualAmount: string
  accrualAmount: string
  accrualUnit: AmountUnit
  accrualDay: AccrualDay
  allowProrated: boolean
  allowNegative: boolean
  rollsOver: boolean
  requireApproval: boolean
  paidStatus: PaidStatus
}

const ACCRUAL_OPTIONS: AccrualSchedule[] = ["None", "Annual", "Monthly", "Hours worked", "Policy joined date"]
const ACCRUAL_DAY_OPTIONS: AccrualDay[] = ["Monthly anniversary", "First day of the month", "Last day of the month"]
const AMOUNT_UNIT_OPTIONS: AmountUnit[] = ["hours / month", "hours / year"]

const ACCRUAL_TOOLTIPS: Record<AccrualSchedule, string> = {
  None: "Time off will not be automatically accrued for this policy",
  Annual: "Hours are accrued when the member joins the policy, and on January 1st of every year",
  Monthly: "Hours are accrued on the monthly accrual day",
  "Hours worked": "Hours are accrued when time worked is marked as paid",
  "Policy joined date": "Hours are accrued when the member is added to the policy, at a prorated amount for the year. Hours are also accrued on January 1st of every year.",
}

const DEFAULT_FORM: PolicyForm = {
  name: "",
  accrual: "Annual",
  startingBalance: "",
  maxAccrualAmount: "",
  accrualAmount: "",
  accrualUnit: "hours / month",
  accrualDay: "Monthly anniversary",
  allowProrated: true,
  allowNegative: true,
  rollsOver: true,
  requireApproval: false,
  paidStatus: "Paid",
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function Tooltip({ text }: { text: string }) {
  const [visible, setVisible] = useState(false)
  return (
    <span className="relative inline-flex items-center" onMouseEnter={() => setVisible(true)} onMouseLeave={() => setVisible(false)}>
      <Info className="w-3.5 h-3.5 text-slate-400 cursor-help ml-1" />
      <AnimatePresence>
        {visible && (
          <motion.div
            initial={{ opacity: 0, y: 2 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.1 }}
            className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-[9999] w-52 bg-slate-700 text-white text-xs rounded-xl px-3 py-2 leading-relaxed pointer-events-none text-center"
          >
            {text}
          </motion.div>
        )}
      </AnimatePresence>
    </span>
  )
}

function CheckOption({ checked, onToggle, label, description }: { checked: boolean; onToggle: () => void; label: string; description: string }) {
  return (
    <div
      onClick={onToggle}
      className={cn(
        "flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-all",
        checked ? "border-blue-400 bg-blue-50/50" : "border-slate-200 hover:border-slate-300"
      )}
    >
      {checked
        ? <CheckSquare className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
        : <Square className="w-4 h-4 text-slate-300 shrink-0 mt-0.5" />
      }
      <div>
        <p className="text-sm font-semibold text-slate-700">{label}</p>
        <p className="text-xs text-slate-400 mt-0.5">{description}</p>
      </div>
    </div>
  )
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">{children}</p>
}

// ─── Stepper ──────────────────────────────────────────────────────────────────

function Stepper({ step }: { step: 1 | 2 }) {
  return (
    <div className="flex items-center justify-center gap-0 mb-6">
      {([1, 2] as const).map((n, i) => (
        <div key={n} className="flex items-center">
          <div className="flex flex-col items-center gap-1">
            <div className={cn(
              "w-9 h-9 rounded-full border-2 flex items-center justify-center text-sm font-bold",
              step === n ? "border-blue-400 text-blue-500 bg-white" : step > n ? "border-blue-400 bg-blue-400 text-white" : "border-slate-200 text-slate-400"
            )}>
              {n}
            </div>
            <span className={cn("text-[10px] font-bold uppercase tracking-wider", step >= n ? "text-blue-500" : "text-slate-400")}>
              {n === 1 ? "Set up policy" : "Assign members"}
            </span>
          </div>
          {i === 0 && (
            <div className={cn("w-48 h-px mb-5 mx-1", step > 1 ? "bg-blue-400" : "bg-slate-200")} />
          )}
        </div>
      ))}
    </div>
  )
}

// ─── Step 1 ───────────────────────────────────────────────────────────────────

function StepSetupPolicy({ form, setForm, onNext, onClose }: {
  form: PolicyForm
  setForm: React.Dispatch<React.SetStateAction<PolicyForm>>
  onNext: () => void
  onClose: () => void
}) {
  const set = <K extends keyof PolicyForm>(k: K, v: PolicyForm[K]) => setForm(p => ({ ...p, [k]: v }))

  const showStartingBalance = form.accrual === "None"
  const showMonthlyFields = form.accrual === "Monthly"
  const showHoursWorkedFields = form.accrual === "Hours worked"
  const showMaxAccrual = form.accrual !== "None"
  const showOptions = form.accrual !== "None"
  const showProrated = form.accrual === "Monthly"

  return (
    <>
      <div className="flex-1 min-h-0 overflow-y-auto px-8 pb-6 space-y-6" style={{ scrollbarWidth: "none" }}>

        <div>
          <SectionLabel>Policy name*</SectionLabel>
          <input
            value={form.name}
            onChange={e => set("name", e.target.value)}
            placeholder="Enter the policy name"
            className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 transition-colors"
          />
        </div>

        <div>
          <p className="text-base font-bold text-slate-800 mb-4">Accrual</p>

          <SectionLabel>Schedule of accrual</SectionLabel>
          <div className="flex flex-wrap gap-2 mb-5">
            {ACCRUAL_OPTIONS.map(opt => (
              <button
                key={opt}
                onClick={() => set("accrual", opt)}
                className={cn(
                  "relative px-4 py-2 rounded-full border text-sm transition-all",
                  form.accrual === opt ? "border-blue-400 text-blue-500 bg-white font-semibold" : "border-slate-200 text-slate-500 hover:border-slate-300"
                )}
              >
                {opt}
                {form.accrual === opt && (
                  <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-blue-400 border border-white" />
                )}
                <Tooltip text={ACCRUAL_TOOLTIPS[opt]} />
              </button>
            ))}
          </div>

          {showStartingBalance && (
            <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <SectionLabel>Starting balance</SectionLabel>
              <input
                value={form.startingBalance}
                onChange={e => set("startingBalance", e.target.value)}
                placeholder="Enter amount of hours"
                type="number"
                className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            </motion.div>
          )}

          {showMonthlyFields && (
            <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <SectionLabel>
                    Accrual amount*
                    <Tooltip text="Total hours accrued per period" />
                  </SectionLabel>
                  <div className="flex">
                    <input
                      value={form.accrualAmount}
                      onChange={e => set("accrualAmount", e.target.value)}
                      type="number"
                      className="w-24 border border-r-0 border-slate-200 rounded-l-xl px-3 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                    />
                    <div className="border border-slate-200 rounded-r-xl">
                      <SimpleDropdown
                        value={form.accrualUnit}
                        options={AMOUNT_UNIT_OPTIONS}
                        onChange={v => set("accrualUnit", v as AmountUnit)}
                      />
                    </div>
                  </div>
                </div>
                <div>
                  <SectionLabel>
                    Accrual day
                    <Tooltip text="Select which day of the month the days will become available" />
                  </SectionLabel>
                  <SimpleDropdown
                    value={form.accrualDay}
                    options={ACCRUAL_DAY_OPTIONS}
                    onChange={v => set("accrualDay", v as AccrualDay)}
                  />
                </div>
              </div>
              <div className="bg-blue-50 border border-blue-100 rounded-xl px-4 py-3 flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center shrink-0 mt-0.5">
                  <svg className="w-4 h-4 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><rect x="3" y="3" width="7" height="7" rx="1" strokeWidth="2"/><rect x="14" y="3" width="7" height="7" rx="1" strokeWidth="2"/><rect x="3" y="14" width="7" height="7" rx="1" strokeWidth="2"/><rect x="14" y="14" width="7" height="7" rx="1" strokeWidth="2"/></svg>
                </div>
                <div className="flex-1">
                  <p className="text-xs font-bold text-blue-600 mb-0.5">Accrual calculator</p>
                  <div className="flex gap-8 text-xs text-blue-500">
                    <div><span className="text-[10px] font-bold text-blue-400 uppercase tracking-wider">Per month</span><p className="font-semibold">{form.accrualAmount ? `${form.accrualAmount} hrs` : "--"}</p></div>
                    <div><span className="text-[10px] font-bold text-blue-400 uppercase tracking-wider">Per year</span><p className="font-semibold">{form.accrualAmount ? `${(parseFloat(form.accrualAmount) * 12).toFixed(1)} hrs` : "--"}</p></div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {showHoursWorkedFields && (
            <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
              <div className="bg-blue-50 border border-blue-100 rounded-xl px-4 py-3 flex items-start gap-2 text-sm text-slate-600">
                <Info className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                <p>Time off hours accrue only when hours are <strong>marked as paid</strong> — they're included in a payment record, not necessarily paid out. <button className="text-blue-500 underline">Learn more ↗</button></p>
              </div>
              <div>
                <SectionLabel>Amount accrued*</SectionLabel>
                <div className="flex items-center gap-2">
                  <input
                    value={form.accrualAmount}
                    onChange={e => set("accrualAmount", e.target.value)}
                    type="number"
                    className="w-24 border border-slate-200 rounded-xl px-3 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                  />
                  <span className="px-3 py-3 border border-slate-200 rounded-xl text-sm text-slate-500 bg-slate-50">hour(s) accrued for every</span>
                  <input
                    value={form.maxAccrualAmount}
                    onChange={e => set("maxAccrualAmount", e.target.value)}
                    type="number"
                    className="w-24 border border-slate-200 rounded-xl px-3 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                  />
                  <span className="px-3 py-3 border border-slate-200 rounded-xl text-sm text-slate-500 bg-slate-50">hours worked</span>
                </div>
              </div>
            </motion.div>
          )}

          {form.accrual === "Policy joined date" && (
            <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}>
              <div className="bg-blue-50 border border-blue-100 rounded-xl px-4 py-3 flex items-start gap-2 text-sm text-slate-600">
                <Info className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                <p>Balances are prorated and may take up to <strong>24 hours</strong> to display for members added to a time off policy set to "Policy joined date".</p>
              </div>
            </motion.div>
          )}

          {showMaxAccrual && (
            <div className={showMonthlyFields || showHoursWorkedFields || form.accrual === "Policy joined date" ? "mt-4" : ""}>
              <SectionLabel>Maximum accrual amount*</SectionLabel>
              <div className="flex">
                <input
                  value={form.maxAccrualAmount}
                  onChange={e => set("maxAccrualAmount", e.target.value)}
                  type="number"
                  className="w-40 border border-r-0 border-slate-200 rounded-l-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
                <span className="px-4 py-3 border border-slate-200 rounded-r-xl text-sm text-slate-500 bg-slate-50">hours per year</span>
              </div>
            </div>
          )}
        </div>

        {showProrated && (
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form.allowProrated}
              onChange={() => set("allowProrated", !form.allowProrated)}
              className="w-4 h-4 accent-blue-500 rounded"
            />
            <span className="text-sm text-slate-700">Allow prorated time based on start date</span>
            <Tooltip text="Time earned mid-month will be prorated based on start date." />
          </label>
        )}

        {showOptions && (
          <div>
            <p className="text-base font-bold text-slate-800 mb-3">Options</p>
            <div className="grid grid-cols-2 gap-3 mb-3">
              <CheckOption
                checked={form.allowNegative}
                onToggle={() => set("allowNegative", !form.allowNegative)}
                label="Allow negative balances"
                description="Members may request time off even if it lowers their balance to below 0"
              />
              <CheckOption
                checked={form.rollsOver}
                onToggle={() => set("rollsOver", !form.rollsOver)}
                label="Balance rolls over annually"
                description="Any remaining balance will be kept on January 1st"
              />
            </div>
            <CheckOption
              checked={form.requireApproval}
              onToggle={() => set("requireApproval", !form.requireApproval)}
              label="Require approval"
              description="Requests must be manually approved by a manager or team lead"
            />
          </div>
        )}

        <div>
          <p className="text-base font-bold text-slate-800 mb-3">Paid or unpaid</p>
          <div className="inline-flex rounded-lg border border-slate-200 overflow-hidden">
            {(["Paid", "Unpaid"] as PaidStatus[]).map(opt => (
              <button
                key={opt}
                onClick={() => set("paidStatus", opt)}
                className={cn(
                  "px-6 py-2 text-sm font-medium transition-colors",
                  form.paidStatus === opt ? "bg-white text-blue-500 font-bold" : "text-slate-500 hover:text-slate-700"
                )}
              >
                {opt}
              </button>
            ))}
          </div>
          <p className="text-xs text-slate-400 mt-2">Hours in approved time off requests will count towards amounts owed</p>
        </div>
      </div>

      <div className="flex justify-between px-8 py-5 border-t border-slate-100 shrink-0">
        <button onClick={onClose} className="px-6 py-2.5 text-sm border border-slate-200 rounded-xl text-slate-700 hover:bg-slate-50 transition-colors">Cancel</button>
        <button onClick={onNext} className="px-8 py-2.5 text-sm bg-blue-500 hover:bg-blue-600 text-white rounded-xl font-semibold transition-colors">Next</button>
      </div>
    </>
  )
}

// ─── Step 2 ───────────────────────────────────────────────────────────────────

function StepAssignMembers({ onBack, onSave, onClose }: { onBack: () => void; onSave: () => void; onClose: () => void }) {
  const [search, setSearch] = useState("")
  const [selected, setSelected] = useState<string[]>([])

  const members = [
    { id: "1", name: "Alex Johnson", role: "Developer" },
    { id: "2", name: "Maria Garcia", role: "Designer" },
    { id: "3", name: "James Lee", role: "Manager" },
    { id: "4", name: "Sara Kim", role: "QA Engineer" },
    { id: "5", name: "David Chen", role: "Product Lead" },
  ]

  const filtered = members.filter(m =>
    m.name.toLowerCase().includes(search.toLowerCase()) || m.role.toLowerCase().includes(search.toLowerCase())
  )

  const toggle = (id: string) =>
    setSelected(p => p.includes(id) ? p.filter(x => x !== id) : [...p, id])

  return (
    <>
      <div className="flex-1 min-h-0 overflow-y-auto px-8 pb-6 space-y-4" style={{ scrollbarWidth: "none" }}>
        <p className="text-sm text-slate-500">Assign team members to this policy. You can always add more later.</p>
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search members..."
          className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
        />
        <div className="space-y-2">
          {filtered.map(m => (
            <div
              key={m.id}
              onClick={() => toggle(m.id)}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-xl border cursor-pointer transition-all",
                selected.includes(m.id) ? "border-blue-400 bg-blue-50/50" : "border-slate-200 hover:border-slate-300"
              )}
            >
              <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center text-xs font-bold text-blue-600 shrink-0">
                {m.name.split(" ").map(n => n[0]).join("")}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-slate-700">{m.name}</p>
                <p className="text-xs text-slate-400">{m.role}</p>
              </div>
              {selected.includes(m.id)
                ? <CheckSquare className="w-4 h-4 text-blue-500 shrink-0" />
                : <Square className="w-4 h-4 text-slate-300 shrink-0" />
              }
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-between px-8 py-5 border-t border-slate-100 shrink-0">
        <button onClick={onBack} className="px-6 py-2.5 text-sm border border-slate-200 rounded-xl text-slate-700 hover:bg-slate-50 transition-colors">Back</button>
        <div className="flex gap-3">
          <button onClick={onClose} className="px-6 py-2.5 text-sm border border-slate-200 rounded-xl text-slate-700 hover:bg-slate-50 transition-colors">Skip</button>
          <button onClick={onSave} className="px-8 py-2.5 text-sm bg-blue-500 hover:bg-blue-600 text-white rounded-xl font-semibold transition-colors">Save policy</button>
        </div>
      </div>
    </>
  )
}

// ─── Add Policy Modal ─────────────────────────────────────────────────────────

function AddPolicyModal({ onClose }: { onClose: () => void }) {
  const [step, setStep] = useState<1 | 2>(1)
  const [form, setForm] = useState<PolicyForm>(DEFAULT_FORM)

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
    >
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <motion.div
        className="relative z-10 bg-white rounded-2xl shadow-2xl w-full max-w-2xl mx-4 flex flex-col"
        style={{ maxHeight: "90vh" }}
        initial={{ scale: 0.96, opacity: 0, y: 8 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.96, opacity: 0 }}
        transition={{ duration: 0.18 }}
      >
        <div className="flex items-center justify-between px-8 pt-7 pb-2 shrink-0">
          <h2 className="text-xl font-bold text-slate-800">Add time off policy</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600"><X className="w-5 h-5" /></button>
        </div>

        <div className="px-8 pt-4 pb-2 shrink-0">
          <Stepper step={step} />
        </div>

        <AnimatePresence mode="wait">
          {step === 1 ? (
            <motion.div key="step1" className="flex flex-col flex-1 min-h-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <StepSetupPolicy form={form} setForm={setForm} onNext={() => setStep(2)} onClose={onClose} />
            </motion.div>
          ) : (
            <motion.div key="step2" className="flex flex-col flex-1 min-h-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <StepAssignMembers onBack={() => setStep(1)} onSave={onClose} onClose={onClose} />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  )
}

// ─── Tab Bar ──────────────────────────────────────────────────────────────────

function TabBar({ active, onChange }: { active: "active" | "archived"; onChange: (t: "active" | "archived") => void }) {
  return (
    <div className="flex border-b border-slate-200 mb-6">
      {(["active", "archived"] as const).map(tab => (
        <button
          key={tab}
          onClick={() => onChange(tab)}
          className={cn(
            "px-4 py-2.5 text-sm font-bold uppercase tracking-wider border-b-2 -mb-px transition-colors",
            active === tab ? "border-blue-500 text-blue-500" : "border-transparent text-slate-400 hover:text-slate-600"
          )}
        >
          {tab}
        </button>
      ))}
    </div>
  )
}

// ─── Empty State ──────────────────────────────────────────────────────────────

function EmptyState({ tab, onAdd }: { tab: "active" | "archived"; onAdd: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 gap-4">
      <svg width="120" height="130" viewBox="0 0 120 130" fill="none" xmlns="http://www.w3.org/2000/svg">
        <ellipse cx="60" cy="118" rx="40" ry="6" fill="#f1f5f9" />
        <rect x="30" y="20" width="60" height="78" rx="8" fill="#e2e8f0" />
        <rect x="36" y="30" width="48" height="6" rx="3" fill="#cbd5e1" />
        <rect x="36" y="42" width="32" height="5" rx="2.5" fill="#cbd5e1" />
        <rect x="36" y="53" width="40" height="5" rx="2.5" fill="#cbd5e1" />
        <circle cx="80" cy="65" r="20" fill="#3b82f6" />
        <path d="M80 56v9l5 3" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M68 74l5 5 10-10" stroke="white" strokeWidth="0" />
      </svg>
      <p className="text-lg font-bold text-slate-700">No {tab} time off policies</p>
      <p className="text-sm text-slate-400">Set up automatic accrual policies for time off</p>
      {tab === "active" && (
        <button onClick={onAdd} className="mt-2 px-8 py-2.5 bg-blue-500 hover:bg-blue-600 text-white text-sm font-semibold rounded-xl transition-colors">
          Add policy
        </button>
      )}
    </div>
  )
}

// ─── Policy Row ───────────────────────────────────────────────────────────────

interface Policy {
  id: string
  name: string
  accrual: AccrualSchedule
  paid: PaidStatus
  members: number
}

function PolicyRow({ policy, onArchive }: { policy: Policy; onArchive: (id: string) => void }) {
  return (
    <div className="flex items-center gap-4 px-5 py-4 rounded-xl border border-slate-200 hover:border-slate-300 transition-all group">
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-slate-700">{policy.name}</p>
        <p className="text-xs text-slate-400 mt-0.5">{policy.accrual} · {policy.paid}</p>
      </div>
      <span className="text-xs text-slate-400">{policy.members} member{policy.members !== 1 ? "s" : ""}</span>
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-600">Active</span>
      <button
        onClick={() => onArchive(policy.id)}
        className="opacity-0 group-hover:opacity-100 px-3 py-1.5 text-xs border border-slate-200 rounded-lg text-slate-500 hover:bg-slate-50 transition-all"
      >
        Archive
      </button>
    </div>
  )
}

// ─── Main Export ──────────────────────────────────────────────────────────────

export function TimeOffPolicies() {
  const [tab, setTab] = useState<"active" | "archived">("active")
  const [showModal, setShowModal] = useState(false)
  const [policies, setPolicies] = useState<Policy[]>([])

  const archive = (id: string) =>
    setPolicies(p => p.filter(x => x.id !== id))

  return (
    <div>
      <TabBar active={tab} onChange={setTab} />

      {policies.length === 0 ? (
        <EmptyState tab={tab} onAdd={() => setShowModal(true)} />
      ) : (
        <div className="space-y-3">
          <div className="flex justify-end mb-2">
            <button onClick={() => setShowModal(true)} className="px-5 py-2 bg-blue-500 hover:bg-blue-600 text-white text-sm font-semibold rounded-xl transition-colors">
              Add policy
            </button>
          </div>
          {policies.map(p => <PolicyRow key={p.id} policy={p} onArchive={archive} />)}
        </div>
      )}

      <AnimatePresence>
        {showModal && <AddPolicyModal onClose={() => setShowModal(false)} />}
      </AnimatePresence>
    </div>
  )
}
