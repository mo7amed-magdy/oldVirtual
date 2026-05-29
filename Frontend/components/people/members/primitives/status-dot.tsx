"use client"

import { cn } from "@/lib/utils"
import type { TrackingStatus } from "@/types/people/members"

export function StatusDot({ status, isDark = false }: { status: TrackingStatus; isDark?: boolean }) {
  const colors: Record<TrackingStatus, string> = {
    online: "bg-sky-400",
    active: "bg-emerald-500",
    tracking: "bg-emerald-500",
    idle: "bg-amber-400",
    offline: isDark ? "bg-[#3d4a3d]" : "bg-slate-300",
  }
  const labels: Record<TrackingStatus, string> = {
    online: "Online",
    active: "Active",
    tracking: "Active",
    idle: "Idle",
    offline: "Offline",
  }
  return (
    <div className="flex items-center gap-1.5">
      <div className={cn("w-2 h-2 rounded-full", colors[status] ?? colors.offline)} />
      <span className={cn("text-sm", isDark ? "text-[#bccbb9]" : "text-slate-600")}>{labels[status] ?? "Offline"}</span>
    </div>
  )
}
