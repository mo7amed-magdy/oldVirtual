"use client"

import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

export type PeopleTableScrollProps = {
  fillsRemaining?: boolean
  visibleRowCount?: number
  children: (distributedRowHeight: number | undefined) => ReactNode
  className?: string
}

/** Scroll wrapper for people tables — keeps natural row heights and scrolls when needed. */
export function PeopleTableScroll({ children, className }: PeopleTableScrollProps) {
  return (
    <div
      className={cn("scrollbar-hide min-h-0 flex-1 overflow-auto", className)}
      style={{ msOverflowStyle: "none", scrollbarWidth: "none" }}
    >
      {children(undefined)}
    </div>
  )
}
