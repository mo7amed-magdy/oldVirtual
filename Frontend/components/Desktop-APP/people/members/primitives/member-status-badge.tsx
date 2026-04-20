"use client"

import { cn } from "@/lib/utils"
import type { MemberStatus } from "@/types/people/members"

export function MemberStatusBadge({ status }: { status: MemberStatus }) {
  const cfg = {
    active: "bg-emerald-50 text-emerald-700",
    inactive: "bg-slate-100 text-slate-500",
    paused: "bg-amber-50 text-amber-700",
  }
  return (
    <span className={cn("px-2.5 py-0.5 rounded-full text-xs font-medium capitalize", cfg[status])}>{status}</span>
  )
}
