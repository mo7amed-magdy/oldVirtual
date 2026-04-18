"use client"

import { useState, type ReactNode } from "react"
import { motion } from "framer-motion"
import { X, Info, AlertTriangle } from "lucide-react"
import { cn } from "@/lib/utils"
import { SimpleDropdown } from "@/constants/settings/policy/components/shared"
import { PayrollDatePicker } from "./payroll-date-picker"

const FREQUENCY_OPTIONS = [
  "One time (On member's next approved timesheet)",
  "Every pay period (Automatic payments only)",
  "First payroll of the month (Automatic payments only)",
] as const

const ADJUSTMENT_TYPES = ["Addition (+$)", "Deduction (-$)"] as const

const MEMBER_OPTIONS = [
  "All members",
  "Sarah Johnson",
  "Mike Chen",
  "Emily Davis",
  "Alex Thompson",
  "Lisa Wang",
] as const

function FieldLabel({ children, required }: { children: ReactNode; required?: boolean }) {
  return (
    <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
      {children}
      {required && <span className="text-red-500"> *</span>}
    </p>
  )
}

export function CreatePayrollAdjustmentModal({ onClose }: { onClose: () => void }) {
  const [name, setName] = useState("")
  const [frequency, setFrequency] = useState<string>(FREQUENCY_OPTIONS[0])
  const [members, setMembers] = useState("")
  const [adjType, setAdjType] = useState<string>(ADJUSTMENT_TYPES[0])
  const [amount, setAmount] = useState("")
  const [endsOn, setEndsOn] = useState(false)
  const [endDate, setEndDate] = useState("2026-07-31")

  const amountNum = Number.parseFloat(amount.replace(/[^0-9.-]/g, ""))
  const valid =
    name.trim().length > 0 &&
    members.trim().length > 0 &&
    amount.trim().length > 0 &&
    !Number.isNaN(amountNum) &&
    (!endsOn || endDate.length > 0)

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.15 }}
    >
      <div className="absolute inset-0 bg-black/40" onClick={onClose} aria-hidden />
      <motion.div
        className="relative z-10 flex w-full max-w-lg flex-col overflow-visible rounded-2xl bg-white shadow-2xl"
        style={{ maxHeight: "min(92vh, 820px)" }}
        initial={{ scale: 0.96, opacity: 0, y: 8 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.96, opacity: 0, y: 8 }}
        transition={{ duration: 0.18 }}
      >
        <div className="flex shrink-0 items-center justify-between border-b border-slate-100 px-6 py-4">
          <h2 className="text-lg font-bold text-slate-800">Create payroll adjustment</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-50 hover:text-slate-600"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div
          className={cn(
            "min-h-0 flex-1 overflow-y-auto overflow-x-visible px-6 py-5 space-y-5",
            "scrollbar-none [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          )}
        >
          <div>
            <FieldLabel required>Name</FieldLabel>
            <input
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="Adjustment name"
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-400/30"
            />
          </div>

          <div>
            <FieldLabel>Frequency</FieldLabel>
            <SimpleDropdown
              value={frequency}
              options={[...FREQUENCY_OPTIONS]}
              onChange={setFrequency}
              placeholder="Select frequency"
            />
          </div>

          <div>
            <FieldLabel>Members</FieldLabel>
            <SimpleDropdown
              value={members}
              options={[...MEMBER_OPTIONS]}
              onChange={setMembers}
              placeholder="Select members"
              searchable
            />
            <p className="mt-2 flex items-start gap-2 text-xs text-slate-500">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
              <span>
                Only members with time worked, PTO, or holidays will receive adjustments.{" "}
                <a href="#" className="font-medium text-blue-500 hover:text-blue-600">
                  Contact support.
                </a>
              </span>
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <FieldLabel>Adjustment type</FieldLabel>
              <SimpleDropdown
                value={adjType}
                options={[...ADJUSTMENT_TYPES]}
                onChange={setAdjType}
                placeholder="Type"
              />
            </div>
            <div>
              <FieldLabel required>Amount per member</FieldLabel>
              <div className="relative">
                <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm text-slate-400">USD</span>
                <input
                  value={amount}
                  onChange={e => setAmount(e.target.value)}
                  placeholder="0.00"
                  inputMode="decimal"
                  className="w-full rounded-xl border border-slate-200 py-3 pl-14 pr-4 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-400/30"
                />
              </div>
            </div>
          </div>

          <div>
            <FieldLabel>Ends on</FieldLabel>
            <div className="flex items-center gap-3">
              <button
                type="button"
                role="switch"
                aria-checked={endsOn}
                onClick={() => setEndsOn(v => !v)}
                className={cn(
                  "relative h-7 w-12 shrink-0 rounded-full transition-colors",
                  endsOn ? "bg-blue-500" : "bg-slate-200"
                )}
              >
                <span
                  className={cn(
                    "absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-transform",
                    endsOn ? "left-5" : "left-0.5"
                  )}
                />
              </button>
              <span className="text-sm text-slate-600">{endsOn ? "End after date" : "No end date"}</span>
            </div>
            {endsOn ? (
              <div className="mt-3">
                <PayrollDatePicker valueYMD={endDate} onChangeYMD={setEndDate} />
              </div>
            ) : (
              <input
                type="text"
                readOnly
                disabled
                value="Forever"
                className="mt-3 w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-400"
              />
            )}
            {endsOn && (
              <div className="mt-3 flex gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs text-amber-900">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                <p>
                  The end date relates to the end of timesheet / pay period. Depending on your organization payroll settings,
                  the actual payment might happen a few days later and still include this adjustment.
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="flex shrink-0 justify-end gap-3 border-t border-slate-100 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-blue-500 bg-white px-6 py-2.5 text-sm font-semibold text-blue-500 hover:bg-blue-50"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!valid}
            onClick={onClose}
            className="rounded-xl bg-blue-500 px-8 py-2.5 text-sm font-semibold text-white hover:bg-blue-600 disabled:opacity-40"
          >
            Create
          </button>
        </div>
      </motion.div>
    </motion.div>
  )
}


