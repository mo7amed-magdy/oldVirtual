"use client"

import { useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { Check, ChevronDown, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { FORM_SCROLL_HIDDEN, useClientFormTheme } from "../form-styles"

export type MultiSelectFieldOption = {
  label: string
  value: string
  meta?: React.ReactNode
}

export function MultiSelectField({
  placeholder,
  options,
  selected,
  onChange,
}: {
  placeholder: string
  options: MultiSelectFieldOption[]
  selected: string[]
  onChange: (values: string[]) => void
}) {
  const [open, setOpen] = useState(false)
  const [rect, setRect] = useState<DOMRect | null>(null)
  const [search, setSearch] = useState("")
  const triggerRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const theme = useClientFormTheme()

  const filtered = options.filter((o) => o.label.toLowerCase().includes(search.toLowerCase()))

  useEffect(() => {
    const onMouseDown = (e: MouseEvent) => {
      const target = e.target as Node
      if (menuRef.current?.contains(target) || triggerRef.current?.contains(target)) return
      setOpen(false)
    }
    document.addEventListener("mousedown", onMouseDown)
    return () => document.removeEventListener("mousedown", onMouseDown)
  }, [])

  useEffect(() => {
    if (!open) return
    const update = () => {
      if (triggerRef.current) setRect(triggerRef.current.getBoundingClientRect())
    }
    update()
    window.addEventListener("scroll", update, true)
    window.addEventListener("resize", update)
    return () => {
      window.removeEventListener("scroll", update, true)
      window.removeEventListener("resize", update)
    }
  }, [open])

  function toggle() {
    if (triggerRef.current) setRect(triggerRef.current.getBoundingClientRect())
    setOpen((v) => !v)
  }

  function getLabel(value: string): string {
    return options.find((o) => o.value === value)?.label ?? value
  }

  function toggleValue(value: string) {
    onChange(selected.includes(value) ? selected.filter((x) => x !== value) : [...selected, value])
  }

  return (
    <div className="relative">
      <button
        ref={triggerRef}
        type="button"
        onClick={toggle}
        className={cn(
          theme.control,
          "flex min-h-10 flex-wrap items-center gap-1 text-left hover:bg-slate-50/80",
          open && theme.controlOpen,
        )}
      >
        {selected.length === 0 ? (
          <span className={theme.isDark ? "text-[#bccbb9]/70" : "text-slate-400"}>{placeholder}</span>
        ) : (
          selected.map((value) => (
            <span
              key={value}
              className={cn(
                "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium",
                theme.isDark ? "bg-[#4be277]/15 text-[#4be277]" : "bg-blue-50 text-blue-600",
              )}
              onClick={(e) => e.stopPropagation()}
            >
              {getLabel(value)}
              <span
                role="button"
                tabIndex={0}
                onClick={(e) => {
                  e.stopPropagation()
                  onChange(selected.filter((x) => x !== value))
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault()
                    e.stopPropagation()
                    onChange(selected.filter((x) => x !== value))
                  }
                }}
                className="rounded-full p-0.5 hover:bg-black/10"
              >
                <X className="h-3 w-3" />
              </span>
            </span>
          ))
        )}
        <ChevronDown
          className={cn("ml-auto h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform", open && "rotate-180")}
        />
      </button>
      {open &&
        rect &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={menuRef}
            className={cn(
              "fixed overflow-hidden rounded-xl border shadow-lg",
              theme.isDark ? "border-[#3d4a3d]/40 bg-[#151b2d]" : "border-slate-100 bg-white",
            )}
            style={{
              top: rect.bottom + 4,
              left: rect.left,
              minWidth: rect.width,
              width: rect.width,
              zIndex: 9999,
            }}
          >
            <div className={cn("border-b p-2", theme.isDark ? "border-[#3d4a3d]/40" : "border-slate-50")}>
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search"
                className={cn(
                  "w-full rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-2",
                  theme.isDark
                    ? "bg-[#191f31] text-[#dce1fb] placeholder:text-[#bccbb9]/50 focus:ring-[#4be277]/20"
                    : "bg-slate-50 text-slate-700 placeholder:text-slate-400 focus:ring-blue-500/20",
                )}
              />
            </div>
            <div className={cn("max-h-44 py-1", FORM_SCROLL_HIDDEN)}>
              {filtered.length === 0 ? (
                <p className={cn("px-3 py-2 text-sm", theme.isDark ? "text-[#bccbb9]" : "text-slate-400")}>
                  No results
                </p>
              ) : (
                filtered.map((opt) => {
                  const isSelected = selected.includes(opt.value)
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => toggleValue(opt.value)}
                      className={cn(
                        "flex w-full items-center gap-2.5 px-3 py-2 text-sm transition-colors",
                        theme.isDark ? "text-[#dce1fb] hover:bg-[#2e3447]" : "text-slate-600 hover:bg-slate-50",
                        isSelected && theme.accent.selectedBg,
                      )}
                    >
                      <div
                        className={cn(
                          "flex h-4 w-4 shrink-0 items-center justify-center rounded border-2 transition-colors",
                          isSelected
                            ? theme.isDark
                              ? "border-[#4be277] bg-[#4be277]"
                              : "border-blue-500 bg-blue-500"
                            : theme.isDark
                              ? "border-[#3d4a3d]/60"
                              : "border-slate-300",
                        )}
                      >
                        {isSelected ? <Check className="h-2.5 w-2.5 text-white" /> : null}
                      </div>
                      {opt.meta}
                      <span className="truncate">{opt.label}</span>
                    </button>
                  )
                })
              )}
            </div>
          </div>,
          document.body,
        )}
    </div>
  )
}
