"use client"

import React, { useState } from "react"
import { ArrowRight, Globe } from "lucide-react"
import { cn } from "@/lib/utils"
import { getAuthStyles } from "./style-utils"

interface AuthHeaderProps {
  isDark: boolean
  onTryDemo: () => void
}

export function AuthHeader({ isDark, onTryDemo }: AuthHeaderProps) {
  const u = getAuthStyles(isDark)
  const [wipHover, setWipHover] = useState(false)
  const [wipClick, setWipClick] = useState(false)

  return (
    <header
      className={cn(
        "flex w-full shrink-0 items-center justify-between px-3 pb-1.5 pt-2 transition-colors duration-300 sm:px-4",
        u.header
      )}
    >
      <div className="flex items-center gap-2">
        <img
          src={isDark ? "/stopwatch-green.png" : "/stopwatch-black.png"}
          alt="Virtual Tracker"
          className="h-8 w-8 shrink-0"
          width={32}
          height={32}
        />
        <div>
          <h1 className={cn("text-xl font-black leading-none tracking-tight", u.brandTitle)}>Virtual Tracker</h1>
          <button
            type="button"
            className={cn("mt-0.5 inline-flex items-center gap-0.5 text-xs leading-tight", u.brandLink)}
          >
            virtualtracker.com
            <ArrowRight className="h-3 w-3" />
          </button>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <div
          className="relative"
          onMouseEnter={() => setWipHover(true)}
          onMouseLeave={() => setWipHover(false)}
        >
          <button
            type="button"
            aria-expanded={wipHover || wipClick}
            aria-haspopup="true"
            className={cn("rounded-full p-2 transition-colors sm:p-2.5", u.globeBtn)}
            onClick={() => setWipClick((c) => !c)}
          >
            <Globe className="h-5 w-5 sm:h-6 sm:w-6" strokeWidth={2} />
          </button>
          {wipHover || wipClick ? (
            <div
              role="tooltip"
              className={cn(
                "absolute right-0 top-full z-70 mt-1.5 w-[min(17rem,calc(100vw-2rem))] rounded-lg px-3 py-2.5 text-left text-xs leading-snug",
                u.wipPopover
              )}
            >
              Translation is still in progress. Only English is available right now.
            </div>
          ) : null}
        </div>
        <button
          type="button"
          onClick={onTryDemo}
          className={cn(
            "rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors sm:px-5 sm:py-3 sm:text-base",
            u.tryDemo
          )}
        >
          Try Demo now
        </button>
      </div>
    </header>
  )
}
