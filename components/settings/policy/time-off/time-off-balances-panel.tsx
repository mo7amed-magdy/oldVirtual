"use client"

import { cn } from "@/lib/utils"
import { useTheme } from "@/components/theme-context"

export function TimeOffBalancesPanel() {
  const { isDark } = useTheme()

  return (
    <div className="w-full flex flex-col items-center justify-center py-20 gap-3 max-w-md mx-auto text-center">
      <div
        className={cn(
          "w-16 h-16 rounded-2xl flex items-center justify-center mb-2",
          isDark ? "bg-white/5" : "bg-slate-100"
        )}
      >
        <svg className={cn("w-8 h-8", isDark ? "text-white/25" : "text-slate-300")} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      </div>
      <h3 className={cn("text-lg font-bold", isDark ? "text-[#dce1fb]" : "text-slate-900")}>No balances to show</h3>
      <p className={cn("text-sm", isDark ? "text-[#bccbb9]" : "text-slate-500")}>
        Time off balances appear here once policies are assigned to members.
      </p>
    </div>
  )
}
