"use client"

import type { TeamMember } from "../types"

import { cn } from "@/lib/utils"

interface AvatarStackProps {
  members: TeamMember[]
  max?: number
  isDark?: boolean
}

export function AvatarStack({ members, max = 4, isDark = false }: AvatarStackProps) {
  const visible = members.slice(0, max)
  const extra = members.length - max

  return (
    <div className="flex items-center">
      {visible.map((m, i) => (
        <div
          key={i}
          title={m.name}
          className={cn("w-7 h-7 rounded-full border-2 flex items-center justify-center text-[10px] font-bold text-white shrink-0", isDark ? "border-[#151b2d]" : "border-white")}
          style={{
            backgroundColor: m.color,
            marginLeft: i === 0 ? 0 : -8,
            zIndex: visible.length - i,
          }}
        >
          {m.avatar}
        </div>
      ))}
      {extra > 0 && (
        <div
          className={cn("w-7 h-7 rounded-full border-2 flex items-center justify-center text-[10px] font-bold shrink-0", isDark ? "border-[#151b2d] bg-[#2e3447] text-[#bccbb9]" : "border-white bg-slate-200 text-slate-500")}
          style={{ marginLeft: -8 }}
        >
          +{extra}
        </div>
      )}
    </div>
  )
}
