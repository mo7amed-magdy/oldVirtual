"use client"

import { cn } from "@/lib/utils"
import { useTheme } from "@/components/theme-context"

export function OvertimeTab() {
  const { isDark } = useTheme()

  return (
    <div className="w-full flex flex-col items-center justify-center py-20 gap-3 max-w-lg mx-auto text-center">
      <div
        className={cn(
          "w-16 h-16 rounded-2xl flex items-center justify-center mb-1",
          isDark ? "bg-white/5" : "bg-slate-100"
        )}
      >
        <svg className={cn("w-8 h-8", isDark ? "text-white/30" : "text-slate-400")} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
          />
        </svg>
      </div>
      <h3 className={cn("text-lg font-bold", isDark ? "text-[#dce1fb]" : "text-slate-900")}>Overtime</h3>
      <p className={cn("text-sm", isDark ? "text-[#bccbb9]" : "text-slate-500")}>
        Set weekly thresholds, daily overtime, and rates. Overtime policy tools will appear here in a future update.
      </p>
    </div>
  )
}
