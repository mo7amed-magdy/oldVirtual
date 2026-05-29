"use client"

import { useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { Check, ChevronDown } from "lucide-react"
import { cn } from "@/lib/utils"
import { useClientFormTheme } from "../../shared/form-styles"
import { LINE_ITEM_GROUPS } from "../constants"

export function LineItemsDropdown({
  value,
  onChange,
}: {
  value: string
  onChange: (v: string) => void
}) {
  const [open, setOpen] = useState(false)
  const [rect, setRect] = useState<DOMRect | null>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const selected = LINE_ITEM_GROUPS.flatMap((g) => g.items).find((i) => i.value === value)
  const theme = useClientFormTheme()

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

  return (
    <div className="relative">
      <button
        ref={triggerRef}
        type="button"
        onClick={toggle}
        className={cn(theme.control, "flex items-center justify-between hover:opacity-95", open && theme.controlOpen)}
      >
        <div className="text-left min-w-0">
          <div className="text-sm text-slate-700 truncate">{selected?.label ?? "Select line item format"}</div>
          {selected && <div className="text-xs text-slate-400 truncate">{selected.example}</div>}
        </div>
        <ChevronDown className={cn("w-3.5 h-3.5 text-slate-400 shrink-0 ml-2 transition-transform", open && "rotate-180")} />
      </button>
      {open &&
        rect &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={menuRef}
            className="fixed bg-white rounded-xl border border-slate-100 shadow-lg py-1 max-h-72 overflow-y-auto"
            style={{
              top: rect.bottom + 4,
              left: rect.left,
              minWidth: rect.width,
              width: rect.width,
              zIndex: 9999,
            }}
          >
            {LINE_ITEM_GROUPS.map((group) => (
              <div key={group.group}>
                <div className="px-3 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider bg-slate-50 border-y border-slate-100 first:border-t-0">
                  {group.group}
                </div>
                {group.items.map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => {
                      onChange(item.value)
                      setOpen(false)
                    }}
                    className={cn(
                      "w-full text-left px-3 py-2.5 hover:bg-slate-50 transition-colors flex items-start justify-between gap-2",
                      item.value === value && theme.accent.selectedBg,
                    )}
                  >
                    <div className="min-w-0">
                      <div className="text-sm text-slate-700">{item.label}</div>
                      <div className="text-xs text-slate-400 mt-0.5">{item.example}</div>
                    </div>
                    {item.value === value && <Check className={cn("mt-1 h-3.5 w-3.5 shrink-0", theme.accent.check)} />}
                  </button>
                ))}
              </div>
            ))}
          </div>,
          document.body,
        )}
    </div>
  )
}
