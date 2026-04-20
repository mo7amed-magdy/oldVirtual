"use client"

import { cn } from "@/lib/utils"
import type { TrackingStatus } from "@/types/people/members"

export function StatusDot({ status }: { status: TrackingStatus }) {
  const colors = { tracking: "bg-emerald-500", idle: "bg-amber-400", offline: "bg-slate-300" }
  const labels = { tracking: "Tracking", idle: "Idle", offline: "Offline" }
  return (
    <div className="flex items-center gap-1.5">
      <div className={cn("w-2 h-2 rounded-full", colors[status])} />
      <span className="text-sm text-slate-600">{labels[status]}</span>
    </div>
  )
}
