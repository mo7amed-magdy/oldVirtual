"use client"

import React from "react"
import { Minus } from "lucide-react"
import { cn } from "@/lib/utils"
import { getAuthStyles } from "./style-utils"

interface DecorativeSectionProps {
  isDark: boolean
  position: "left" | "right"
}

export function DecorativeSection({ isDark, position }: DecorativeSectionProps) {
  const u = getAuthStyles(isDark)

  if (position === "left") {
    return (
      <section className="relative col-span-3 hidden h-full items-center lg:flex">
        <div className={cn("absolute left-1 top-[25%] h-16 w-32 border sm:left-2", u.decoHollow)} />
        <div className={cn("absolute bottom-[15%] left-1 h-44 w-16 sm:left-2", u.decoAccent)} />
        <div className={cn("absolute bottom-[15%] left-16 h-32 w-16 border sm:left-20", u.decoHollow)} />
      </section>
    )
  }

  return (
    <section className="relative col-span-3 hidden h-full items-center lg:flex">
      <div className={cn("absolute right-1 top-[28%] flex h-14 w-14 items-center justify-center border sm:right-2", u.decoHollow)}>
        <Minus className={cn("h-4 w-4", u.iconMuted)} />
      </div>
      <div className={cn("absolute bottom-[16%] right-14 h-36 w-16 sm:right-20", u.decoAccent)} />
      <div className={cn("absolute bottom-[15%] right-0 h-32 w-20 border", u.decoHollow)} />
    </section>
  )
}
