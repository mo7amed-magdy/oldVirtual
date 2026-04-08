"use client"

import { useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { X, Check, Info } from "lucide-react"
import { cn } from "@/lib/utils"
import { useTheme } from "@/components/theme-context"
import { HOLIDAY_PRESET_OPTIONS } from "@/constants/settings/policy"
import { SimpleDropdown } from "@/constants/settings/policy/components/shared"

function HolidayStepper({ step }: { step: 1 | 2 }) {
  return (
    <div className="flex items-center justify-center gap-0 mb-6">
      <div className="flex items-center">
        <div className="flex flex-col items-center gap-1">
          <div
            className={cn(
              "w-9 h-9 rounded-full border-2 flex items-center justify-center text-sm font-bold",
              step > 1
                ? "border-emerald-500 bg-emerald-500 text-white"
                : step === 1
                  ? "border-blue-400 text-blue-500 bg-white"
                  : "border-slate-200 text-slate-400 bg-white"
            )}
          >
            {step > 1 ? <Check className="w-4 h-4 stroke-[3]" /> : "1"}
          </div>
          <span className={cn("text-[10px] font-bold uppercase tracking-wider", step >= 1 ? "text-blue-500" : "text-slate-400")}>
            Set up holiday
          </span>
        </div>
        <div className={cn("w-48 h-px mb-5 mx-1 shrink-0", step > 1 ? "bg-emerald-500" : "bg-slate-200")} />
        <div className="flex flex-col items-center gap-1">
          <div
            className={cn(
              "w-9 h-9 rounded-full border-2 flex items-center justify-center text-sm font-bold",
              step === 2 ? "border-blue-400 text-blue-500 bg-white" : "border-slate-200 text-slate-400 bg-white"
            )}
          >
            2
          </div>
          <span className={cn("text-[10px] font-bold uppercase tracking-wider", step === 2 ? "text-blue-500" : "text-slate-400")}>
            Assign members
          </span>
        </div>
      </div>
    </div>
  )
}

function AddHolidayModal({ onClose }: { onClose: () => void }) {
  const [step, setStep] = useState<1 | 2>(1)
  const [holiday, setHoliday] = useState("")
  const [assignment, setAssignment] = useState("")

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <motion.div
        className="relative z-10 bg-white rounded-2xl shadow-2xl w-full max-w-lg flex flex-col"
        style={{ maxHeight: "90vh" }}
        initial={{ scale: 0.96, opacity: 0, y: 8 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.96, opacity: 0 }}
        transition={{ duration: 0.18 }}
      >
        <div className="flex items-center justify-between px-8 pt-7 pb-2 shrink-0">
          <h2 className="text-xl font-bold text-slate-800">Add holiday</h2>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="px-8 pt-2 pb-2 shrink-0">
          <HolidayStepper step={step} />
        </div>
        {step === 1 ? (
          <>
            <div className="px-8 pb-6 flex-1 overflow-y-auto">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Holiday*</p>
              <SimpleDropdown
                value={holiday}
                options={[...HOLIDAY_PRESET_OPTIONS]}
                onChange={setHoliday}
                placeholder="Select holiday"
                searchable
              />
            </div>
            <div className="flex justify-between px-8 py-5 border-t border-slate-100">
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-2.5 text-sm border border-slate-200 rounded-xl text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => setStep(2)}
                disabled={!holiday}
                className="px-8 py-2.5 text-sm bg-blue-500 hover:bg-blue-600 disabled:opacity-40 text-white rounded-xl font-semibold"
              >
                Next
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="px-8 pb-6 flex-1 overflow-y-auto space-y-4">
              <p className="text-sm text-slate-600">Choose how you want to assign members to this holiday.</p>
              <div className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 flex gap-3 text-sm text-slate-700">
                <Info className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                <p>
                  Members assigned here will see the holiday on their calendar. You can refine assignments after saving.
                </p>
              </div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Members</p>
              <SimpleDropdown
                value={assignment}
                options={["All members", "By team", "By location"]}
                onChange={setAssignment}
                placeholder="Select assignment"
              />
            </div>
            <div className="flex justify-between px-8 py-5 border-t border-slate-100">
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-2.5 text-sm border border-slate-200 rounded-xl text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-6 py-2.5 text-sm border border-slate-200 rounded-xl text-slate-700 hover:bg-slate-50"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-8 py-2.5 text-sm bg-blue-500 hover:bg-blue-600 text-white rounded-xl font-semibold"
                >
                  Save
                </button>
              </div>
            </div>
          </>
        )}
      </motion.div>
    </motion.div>
  )
}

export function HolidaysPanel() {
  const { isDark } = useTheme()
  const [open, setOpen] = useState(false)

  return (
    <div className="w-full">
      <div className="flex flex-col items-center justify-center py-16 gap-4 max-w-md mx-auto text-center">
        <div className="relative w-32 h-32" aria-hidden>
          <svg viewBox="0 0 120 120" className="w-full h-full">
            <rect x="10" y="85" width="100" height="8" rx="2" className={isDark ? "fill-white/10" : "fill-slate-200"} />
            <path
              d="M60 20 L75 55 L60 48 L45 55 Z"
              className={isDark ? "fill-emerald-600" : "fill-emerald-500"}
            />
            <path
              d="M60 35 L82 70 L60 58 L38 70 Z"
              className={isDark ? "fill-emerald-700" : "fill-emerald-600"}
            />
            <path
              d="M60 50 L88 88 L60 72 L32 88 Z"
              className={isDark ? "fill-emerald-800" : "fill-emerald-700"}
            />
            <polygon points="60,12 64,22 56,22" className="fill-amber-400" />
            <rect x="48" y="88" width="24" height="10" rx="2" className={isDark ? "fill-amber-900/80" : "fill-amber-800"} />
            <circle cx="28" cy="62" r="6" className="fill-red-400" />
            <rect x="78" y="78" width="14" height="12" rx="2" className="fill-sky-400" />
            <rect x="88" y="70" width="12" height="10" rx="2" className="fill-indigo-400" />
          </svg>
        </div>
        <h3 className={cn("text-lg font-bold", isDark ? "text-[#dce1fb]" : "text-slate-900")}>No holidays added</h3>
        <p className={cn("text-sm", isDark ? "text-[#bccbb9]" : "text-slate-500")}>Add holidays for time off</p>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="mt-2 px-6 py-2.5 bg-blue-500 hover:bg-blue-600 text-white text-sm font-semibold rounded-lg transition-colors"
        >
          Add holiday
        </button>
      </div>
      <AnimatePresence>{open && <AddHolidayModal onClose={() => setOpen(false)} />}</AnimatePresence>
    </div>
  )
}
