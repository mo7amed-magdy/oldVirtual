"use client"

import React from "react"
import { cn } from "@/lib/utils"
import { getAuthStyles } from "./style-utils"

interface AuthFooterProps {
  isDark: boolean
}

export function AuthFooter({ isDark }: AuthFooterProps) {
  const u = getAuthStyles(isDark)

  return (
    <footer className={cn("mt-5 w-full px-1 text-center text-xs leading-relaxed sm:mt-6 sm:text-sm", u.footer)}>
      <p>
        © {new Date().getFullYear()} Virtual Tracker
        <span className={cn("mx-2 sm:mx-3", u.dot)}>·</span>
        Time tracking and productivity
      </p>
      <p className={cn("mt-1.5", u.footer)}>
        <button type="button" className={cn("font-medium underline-offset-2 hover:underline", u.footerBtn)}>
          Privacy
        </button>
        <span className={cn("mx-2", u.dot)}>·</span>
        <button type="button" className={cn("font-medium underline-offset-2 hover:underline", u.footerBtn)}>
          Terms
        </button>
        <span className={cn("mx-2", u.dot)}>·</span>
        <button type="button" className={cn("font-medium underline-offset-2 hover:underline", u.footerBtn)}>
          Help
        </button>
      </p>
    </footer>
  )
}
