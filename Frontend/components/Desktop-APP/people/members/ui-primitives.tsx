"use client"

import { useEffect, useState, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { createPortal } from "react-dom"
import { ChevronDown, Check } from "lucide-react"
import { cn } from "@/lib/utils"
import { PORTAL_DROPDOWN_BACKDROP_Z, PORTAL_DROPDOWN_MENU_Z } from "./constants"
import type { MemberStatus, TrackingStatus } from "./types"

export function Avatar({
  initials,
  color,
  size = "md",
}: {
  initials: string
  color: string
  size?: "sm" | "md" | "lg"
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

export function Toggle({ checked, onChange }: { checked: boolean; onChange: () => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onChange}
      className={cn(
        "relative inline-flex h-5 w-9 shrink-0 rounded-full border-2 border-transparent transition-colors duration-200",
        checked ? "bg-blue-500" : "bg-slate-200",
      )}
    >
      <span
        className={cn(
          "inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform duration-200",
          checked ? "translate-x-4" : "translate-x-0",
        )}
      />
    </button>
  )
}

export function SimpleSelect({
  value,
  onChange,
  options,
  portalToBody = false,
}: {
  value: string
  onChange: (v: string) => void
  options: string[]
  portalToBody?: boolean
}) {
  const [open, setOpen] = useState(false)
  const triggerRef = useRef<HTMLDivElement | null>(null)
  const [menuPos, setMenuPos] = useState({ top: 0, left: 0, width: 0 })

  useEffect(() => {
    if (!open || !portalToBody) return

    const updatePosition = () => {
      if (!triggerRef.current) return
      const rect = triggerRef.current.getBoundingClientRect()
      setMenuPos({
        top: rect.bottom + 6,
        left: rect.left,
        width: rect.width,
      })
    }

    updatePosition()
    window.addEventListener("resize", updatePosition)
    window.addEventListener("scroll", updatePosition, true)
    return () => {
      window.removeEventListener("resize", updatePosition)
      window.removeEventListener("scroll", updatePosition, true)
    }
  }, [open, portalToBody])

  return (
    <div className="relative" ref={triggerRef}>
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between px-3 py-2.5 bg-white border border-slate-200 rounded-lg text-sm text-slate-700 hover:border-blue-400 transition-colors"
      >
        {value}
        <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
      </button>
      <AnimatePresence>
        {open && (
          <>
            {!portalToBody && <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />}
            {portalToBody ? (
              createPortal(
                <div className={cn("fixed inset-0 pointer-events-none", PORTAL_DROPDOWN_BACKDROP_Z)}>
                  <div className="absolute inset-0 pointer-events-auto" aria-hidden onClick={() => setOpen(false)} />
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.1 }}
                    className={cn(
                      "fixed pointer-events-auto bg-white rounded-xl border border-slate-100 shadow-lg py-1",
                      PORTAL_DROPDOWN_MENU_Z,
                    )}
                    style={{ top: menuPos.top, left: menuPos.left, width: menuPos.width }}
                  >
                    {options.map((o) => (
                      <button
                        key={o}
                        onClick={() => {
                          onChange(o)
                          setOpen(false)
                        }}
                        className="w-full flex items-center justify-between px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 transition-colors"
                      >
                        {o}
                        {o === value && <Check className="w-3.5 h-3.5 text-blue-500" />}
                      </button>
                    ))}
                  </motion.div>
                </div>,
                document.body,
              )
            ) : (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.1 }}
                className="absolute left-0 top-full mt-1 z-20 w-full bg-white rounded-xl border border-slate-100 shadow-lg py-1"
              >
                {options.map((o) => (
                  <button
                    key={o}
                    onClick={() => {
                      onChange(o)
                      setOpen(false)
                    }}
                    className="w-full flex items-center justify-between px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 transition-colors"
                  >
                    {o}
                    {o === value && <Check className="w-3.5 h-3.5 text-blue-500" />}
                  </button>
                ))}
              </motion.div>
            )}
          </>
        )}
      </AnimatePresence>
    </div>
  )
}
