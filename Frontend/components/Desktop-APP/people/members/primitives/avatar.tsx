"use client"

import { cn } from "@/lib/utils"

export function Avatar({
  initials,
  color,
  size = "md",
  isDark = false,
}: {
  initials: string
  color: string
  size?: "sm" | "md" | "lg"
  isDark?: boolean
}) {
  const dim =
    size === "sm" ? "w-7 h-7 text-[10px]" : size === "lg" ? "w-10 h-10 text-sm" : "w-8 h-8 text-xs"
  return (
    <div
      className={cn("rounded-full flex items-center justify-center font-bold text-white shrink-0", dim)}
      style={{ backgroundColor: color }}
    >
      {initials}
    </div>
  )
}
