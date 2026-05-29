"use client"

import { useEffect, useMemo, useState, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { createPortal } from "react-dom"
import { X, Check, Info } from "lucide-react"
import { cn } from "@/lib/utils"
import { getProjects } from "@/lib/api/projects"
import { PORTAL_DROPDOWN_BACKDROP_Z, PORTAL_DROPDOWN_MENU_Z, PROJECT_DROPDOWN_OPTION_CLASS, PROJECT_DROPDOWN_SCROLL_CLASS } from "@/constants/people/members"

export function ProjectSelector({
  selected,
  setSelected,
}: {
  selected: string[]
  setSelected: (v: string[]) => void
}) {
  const [showList, setShowList] = useState(false)
  const [projects, setProjects] = useState<Array<{ id: string; name: string }>>([])
  const triggerRef = useRef<HTMLDivElement | null>(null)
  const [menuPos, setMenuPos] = useState({ top: 0, left: 0, width: 0 })

  useEffect(() => {
    let cancelled = false
    getProjects()
      .then((rows) => {
        if (cancelled) return
        setProjects(rows.map((p) => ({ id: p.id, name: p.name })))
      })
      .catch(() => {
        if (!cancelled) setProjects([])
      })
    return () => {
      cancelled = true
    }
  }, [])

  const nameById = useMemo(
    () => Object.fromEntries(projects.map((p) => [p.id, p.name])),
    [projects],
  )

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
      <div className="mb-1.5 flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">PROJECTS</label>
          <Info className="h-3.5 w-3.5 text-slate-400" />
        </div>
        <button
          type="button"
          className="text-sm text-blue-500 hover:underline disabled:opacity-50"
          disabled={projects.length === 0}
          onClick={() => setSelected(projects.map((p) => p.id))}
        >
          Select all
        </button>
      </div>
      <div className="relative">
        <div
          ref={triggerRef}
          onClick={() => setShowList((v) => !v)}
          className="flex min-h-[42px] w-full cursor-pointer flex-wrap items-start gap-1 rounded-lg border border-slate-200 px-3 py-2.5 text-sm transition-colors hover:border-blue-400"
        >
          {selected.length === 0 ? (
            <span className="text-slate-400">Select projects you want to add team members to</span>
          ) : (
            selected.map((projectId) => (
              <span
                key={projectId}
                className="flex items-center gap-1 rounded-full bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-600"
              >
                {nameById[projectId] || projectId}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    setSelected(selected.filter((x) => x !== projectId))
                  }}
                >
                  <X className="h-3 w-3" />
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
                      "fixed pointer-events-auto rounded-xl border border-slate-100 bg-white py-1 shadow-lg",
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
                      {projects.length === 0 ? (
                        <div className="px-3 py-2 text-sm text-slate-400">No projects available</div>
                      ) : (
                        projects.map((project) => (
                          <button
                            key={project.id}
                            type="button"
                            onClick={() =>
                              setSelected(
                                selected.includes(project.id)
                                  ? selected.filter((x) => x !== project.id)
                                  : [...selected, project.id],
                              )
                            }
                            className={PROJECT_DROPDOWN_OPTION_CLASS}
                          >
                            <div
                              className={cn(
                                "flex h-4 w-4 shrink-0 items-center justify-center rounded border-2",
                                selected.includes(project.id) ? "border-blue-500 bg-blue-500" : "border-slate-300",
                              )}
                            >
                              {selected.includes(project.id) && <Check className="h-2.5 w-2.5 text-white" />}
                            </div>
                            <span className="min-w-0 truncate text-left">{project.name}</span>
                          </button>
                        ))
                      )}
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
