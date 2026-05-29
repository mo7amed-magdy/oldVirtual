"use client"

import { useTheme } from "@/components/providers/theme-context"
import { cn } from "@/lib/utils"

export function RoutePlaceholder({ title }: { title: string }) {
  const { isDark } = useTheme()
  return (
    <div className="flex h-full min-h-[60vh] flex-col items-center justify-center gap-3">
      <div
        className={cn(
          "flex h-14 w-14 items-center justify-center rounded-2xl",
          isDark ? "bg-[#191f31]" : "bg-slate-100",
        )}
      >
        <svg
          className={cn("h-7 w-7", isDark ? "text-[#3d4a3d]" : "text-slate-300")}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.5}
        >
          <rect x="3" y="3" width="7" height="7" rx="1" />
          <rect x="14" y="3" width="7" height="7" rx="1" />
          <rect x="3" y="14" width="7" height="7" rx="1" />
          <rect x="14" y="14" width="7" height="7" rx="1" />
        </svg>
      </div>
      <p className={cn("text-lg font-semibold", isDark ? "text-[#dce1fb]" : "text-slate-700")}>{title}</p>
      <p className={cn("text-sm", isDark ? "text-[#bccbb9]" : "text-slate-400")}>This page is coming soon.</p>
    </div>
  )
}
