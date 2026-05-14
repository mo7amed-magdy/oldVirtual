"use client"

import { cn } from "@/lib/utils"
import type { TrackingStatus } from "@/types/people/members"

export function StatusDot({ status, isDark = false }: { status: TrackingStatus; isDark?: boolean }) {
  const colors = { tracking: "bg-emerald-500", idle: "bg-amber-400", offline: isDark ? "bg-[#3d4a3d]" : "bg-slate-300" }
  const labels = { tracking: "Active", idle: "Idle", offline: "Offline" }
  return (
    <div className="flex items-center gap-1.5">
      <div className={cn("w-2 h-2 rounded-full", colors[status])} />
      <span className={cn("text-sm", isDark ? "text-[#bccbb9]" : "text-slate-600")}>{labels[status]}</span>
    </div>
  )
}
