"use client"

import { useState, type ReactNode } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { cn } from "@/lib/utils"

export function IconTooltip({
  text,
  children,
  isDark,
  className,
}: {
  text: string
  children: ReactNode
  isDark?: boolean
  className?: string
}) {
  const [show, setShow] = useState(false)

  return (
    <div
      className={cn("relative inline-flex", className)}
      onMouseEnter={() => setShow(true)}
      onMouseLeave={() => setShow(false)}
    >
      {children}
      <AnimatePresence>
        {show ? (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.12 }}
            role="tooltip"
            className={cn(
              "pointer-events-none absolute top-full left-1/2 z-50 mt-2 -translate-x-1/2 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-medium shadow-lg",
              isDark ? "bg-[#2e3447] text-[#dce1fb]" : "bg-slate-800 text-white",
            )}
          >
            <div
              className={cn(
                "absolute bottom-full left-1/2 -translate-x-1/2 border-4 border-transparent",
                isDark ? "border-b-[#2e3447]" : "border-b-slate-800",
              )}
            />
            {text}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  )
}
