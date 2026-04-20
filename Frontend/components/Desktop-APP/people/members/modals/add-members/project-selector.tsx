"use client"

import { useEffect, useState, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { createPortal } from "react-dom"
import { X, Check, Info } from "lucide-react"
import { cn } from "@/lib/utils"
import { PORTAL_DROPDOWN_BACKDROP_Z, PORTAL_DROPDOWN_MENU_Z, PROJECT_DROPDOWN_OPTION_CLASS, PROJECT_DROPDOWN_SCROLL_CLASS, PROJECTS_LIST } from "@/constants/people/members"

export function ProjectSelector({
  selected,
  setSelected,
}: {
  selected: string[]
  setSelected: (v: string[]) => void
}) {
  const [showList, setShowList] = useState(false)
  const triggerRef = useRef<HTMLDivElement | null>(null)
  const [menuPos, setMenuPos] = useState({ top: 0, left: 0, width: 0 })

  useEffect(() => {
    if (!showList) return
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
  }, [showList])

  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <div className="flex items-center gap-1.5">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">PROJECTS</label>
          <Info className="w-3.5 h-3.5 text-slate-400" />
        </div>
        <button
          type="button"
          className="text-sm text-blue-500 hover:underline"
          onClick={() => setSelected(PROJECTS_LIST)}
        >
          Select all
        </button>
      </div>
      <div className="relative">
        <div
          ref={triggerRef}
          onClick={() => setShowList((v) => !v)}
          className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm cursor-pointer hover:border-blue-400 transition-colors min-h-[42px] flex items-start flex-wrap gap-1"
        >
          {selected.length === 0 ? (
            <span className="text-slate-400">Select projects you want to add team members to</span>
          ) : (
            selected.map((p) => (
              <span
                key={p}
                className="flex items-center gap-1 px-2 py-0.5 bg-blue-50 text-blue-600 rounded-full text-xs font-medium"
              >
                {p}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    setSelected(selected.filter((x) => x !== p))
                  }}
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))
          )}
        </div>
        <AnimatePresence>
          {showList && (
            <>
              {createPortal(
                <div className={cn("fixed inset-0 pointer-events-none", PORTAL_DROPDOWN_BACKDROP_Z)}>
                  <div className="absolute inset-0 pointer-events-auto" aria-hidden onClick={() => setShowList(false)} />
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.1 }}
                    className={cn(
                      "fixed pointer-events-auto bg-white rounded-xl border border-slate-100 shadow-lg py-1",
                      PORTAL_DROPDOWN_MENU_Z,
                    )}
                    style={{
                      top: menuPos.top,
                      left: menuPos.left,
                      width: menuPos.width,
                    }}
                  >
                    <div
                      className={PROJECT_DROPDOWN_SCROLL_CLASS}
                      style={{ msOverflowStyle: "none", scrollbarWidth: "none" }}
                    >
                      {PROJECTS_LIST.map((p) => (
                        <button
                          key={p}
                          type="button"
                          onClick={() =>
                            setSelected(selected.includes(p) ? selected.filter((x) => x !== p) : [...selected, p])
                          }
                          className={PROJECT_DROPDOWN_OPTION_CLASS}
                        >
                          <div
                            className={cn(
                              "w-4 h-4 rounded border-2 flex items-center justify-center shrink-0",
                              selected.includes(p) ? "bg-blue-500 border-blue-500" : "border-slate-300",
                            )}
                          >
                            {selected.includes(p) && <Check className="w-2.5 h-2.5 text-white" />}
                          </div>
                          <span className="min-w-0 truncate text-left">{p}</span>
                        </button>
                      ))}
                    </div>
                  </motion.div>
                </div>,
                document.body,
              )}
            </>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
