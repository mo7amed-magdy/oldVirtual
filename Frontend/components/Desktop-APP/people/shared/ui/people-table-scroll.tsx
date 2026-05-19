"use client"

import { useRef, type ReactNode } from "react"
import { cn } from "@/lib/utils"
import { useDistributedRowHeight } from "../hooks/use-distributed-row-height"

export type PeopleTableScrollProps = {
  fillsRemaining: boolean
  visibleRowCount: number
  children: (distributedRowHeight: number | undefined) => ReactNode
  className?: string
}

/** Scroll wrapper that grows with the card and feeds row-height distribution to sparse tables. */
export function PeopleTableScroll({
  fillsRemaining,
  visibleRowCount,
  children,
  className,
}: PeopleTableScrollProps) {
  const bodyRef = useRef<HTMLDivElement>(null)
  const distributedRowHeight = useDistributedRowHeight(
    bodyRef,
    fillsRemaining && visibleRowCount > 0,
    visibleRowCount,
  )

  return (
    <div
      ref={bodyRef}
      className={cn(
        "scrollbar-hide min-h-0",
        fillsRemaining
          ? "flex flex-1 flex-col overflow-hidden"
          : "shrink-0 overflow-x-auto",
        className,
      )}
      style={{ msOverflowStyle: "none", scrollbarWidth: "none" }}
    >
      <div
        className={cn(
          fillsRemaining && "min-h-0 flex-1 overflow-x-auto overflow-y-hidden",
        )}
      >
        {children(distributedRowHeight)}
      </div>
    </div>
  )
}
