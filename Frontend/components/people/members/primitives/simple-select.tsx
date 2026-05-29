"use client"

import { useEffect, useState, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { createPortal } from "react-dom"
import { ChevronDown, Check } from "lucide-react"
import { cn } from "@/lib/utils"
import { PORTAL_DROPDOWN_BACKDROP_Z, PORTAL_DROPDOWN_MENU_Z } from "@/constants/people/members"

export function SimpleSelect({
  value,
  onChange,
  options,
  portalToBody = false,
  disabled = false,
}: {
  value: string
  onChange: (v: string) => void
  options: string[]
  portalToBody?: boolean
  disabled?: boolean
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
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setOpen((v) => !v)}
        className={cn(
          "w-full flex items-center justify-between px-3 py-2.5 bg-white border border-slate-200 rounded-lg text-sm text-slate-700 transition-colors",
          disabled ? "cursor-not-allowed opacity-60" : "hover:border-blue-400",
        )}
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
                        className="w-full flex items-center justify-between px-3 py-2 text-sm text-slate-600 hover:bg-blue-50 transition-colors"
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
                    className="w-full flex items-center justify-between px-3 py-2 text-sm text-slate-600 hover:bg-blue-50 transition-colors"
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
