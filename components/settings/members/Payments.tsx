"use client"

import { useState } from "react"
import { Info } from "lucide-react"
import { cn } from "@/lib/utils"
import { useTheme } from "@/components/theme-context"
import { SectionLabel, NumberInput, UnitBadge, Tooltip } from "./primitives"

export default function Payments({ onNavigate }: { onNavigate: (id: string) => void }) {
  const { isDark } = useTheme()
  const [processMode, setProcessMode] = useState<"Manually" | "Automatically">("Manually")
  const [delayDays, setDelayDays] = useState("0")
  const [proofOn, setProofOn] = useState(true)

  return (
    <div className="space-y-8 max-w-xl">
      <div className="flex items-center justify-between">
        <h3 className={cn("text-lg font-bold", isDark ? "text-white" : "text-slate-800")}>Payment Settings</h3>
        <div className="flex items-center gap-2">
          <button className={cn("px-4 py-1.5 text-sm font-medium transition-colors", isDark ? "text-white/50 hover:text-white/80" : "text-slate-500 hover:text-slate-700")}>Cancel</button>
          <button className="px-4 py-1.5 text-sm font-semibold bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors">Save</button>
        </div>
      </div>

      <div>
        <h3 className={cn("text-base font-bold mb-1 flex items-center gap-1.5", isDark ? "text-white" : "text-slate-800")}>
          Process Payments
          <Tooltip text="Choose how payments are sent to members">
            <Info className="w-4 h-4 text-blue-400 cursor-help" />
          </Tooltip>
        </h3>
        <p className={cn("text-sm mb-3", isDark ? "text-white/40" : "text-slate-500")}>Choose whether you want to manually send payments or have them automatically processed.</p>
        <div className={cn("inline-flex rounded-full border p-0.5", isDark ? "border-white/10 bg-white/5" : "border-slate-200 bg-slate-50")}>
          {(["Manually", "Automatically"] as const).map(opt => (
            <button key={opt} onClick={() => setProcessMode(opt)}
              className={cn("px-5 py-1.5 text-sm font-medium rounded-full transition-colors",
                processMode === opt
                  ? isDark ? "bg-white/10 text-white" : "bg-white text-slate-800 shadow-sm"
                  : isDark ? "text-white/40 hover:text-white/60" : "text-slate-500 hover:text-slate-700"
              )}>
              {opt}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className={cn("text-base font-bold mb-1 flex items-center gap-1.5", isDark ? "text-white" : "text-slate-800")}>
          Delay payroll
          <Tooltip text="Set a delay before payments are processed">
            <Info className="w-4 h-4 text-blue-400 cursor-help" />
          </Tooltip>
        </h3>
        <p className={cn("text-sm mb-3", isDark ? "text-white/40" : "text-slate-500")}>Set a payroll delay so that all payments can be made at one time</p>
        <SectionLabel label="Send Payments After" info="Number of days to delay after the pay period ends" isDark={isDark} />
        <div className="flex items-center gap-2">
          <NumberInput value={delayDays} onChange={setDelayDays} isDark={isDark} />
          <UnitBadge label="days" isDark={isDark} />
        </div>
      </div>

      <div>
        <h3 className={cn("text-base font-bold mb-1 flex items-center gap-2", isDark ? "text-white" : "text-slate-800")}>
          Proof of Payment PDF
          <span className={cn("px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase rounded-full", isDark ? "bg-white/10 text-white/60" : "bg-slate-200 text-slate-600")}>New</span>
          <Tooltip text="Members receive a PDF with payment details">
            <Info className="w-4 h-4 text-blue-400 cursor-help" />
          </Tooltip>
        </h3>
        <p className={cn("text-sm mb-3", isDark ? "text-white/40" : "text-slate-500")}>
          Choose whether you want members paid through payroll integrations (Wise, PayPal or Payoneer) to receive emails with PDF attachments (amounts listed in organization currency).
        </p>
        <div className={cn("inline-flex rounded-full border p-0.5 mb-4", isDark ? "border-white/10 bg-white/5" : "border-slate-200 bg-slate-50")}>
          {(["Off", "On"] as const).map(opt => (
            <button key={opt} onClick={() => setProofOn(opt === "On")}
              className={cn("px-6 py-1.5 text-sm font-medium rounded-full transition-colors",
                (proofOn ? opt === "On" : opt === "Off")
                  ? isDark ? "bg-white/10 text-white" : "bg-white text-slate-800 shadow-sm"
                  : isDark ? "text-white/40 hover:text-white/60" : "text-slate-500 hover:text-slate-700"
              )}>
              {opt}
            </button>
          ))}
        </div>
        {proofOn && (
          <div className={cn("p-4 rounded-xl border text-sm space-y-1", isDark ? "bg-blue-500/10 border-blue-500/20 text-blue-300" : "bg-blue-50 border-blue-100 text-blue-800")}>
            <div className="flex items-start gap-2">
              <Info className="w-4 h-4 mt-0.5 shrink-0" />
              <p>Member and organization details will be included in the PDF attachment</p>
            </div>
            <div className="pl-6 space-y-0.5">
              <p>• Update fields in the <button onClick={() => onNavigate("people-members")} className="text-blue-500 hover:underline">Member profiles</button></p>
              <p>• Update fields in the <button onClick={() => onNavigate("settings-organization")} className="text-blue-500 hover:underline">Organization setting</button></p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
