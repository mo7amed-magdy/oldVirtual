"use client"

import { useEffect, useState, type ReactNode } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { ChevronDown, Upload } from "lucide-react"
import { cn } from "@/lib/utils"

export function BatchActionsDropdown({
  disabled,
  selectedIds,
  onRemoveMembers,
  isDark = false,
}: {
  disabled: boolean
  selectedIds: string[]
  onRemoveMembers: (ids: string[]) => Promise<void>
  isDark?: boolean
}) {
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (disabled) setOpen(false)
  }, [disabled])

  const groups = [
    { label: null, items: [{ label: "Import list to bulk update", icon: <Upload className="w-3.5 h-3.5" /> }] },
    { label: "BATCH EDIT MEMBERS", items: [
      { label: "Edit pay rate" },
      { label: "Edit bill rate" },
      { label: "Edit pay period" },
      { label: "Manage weekly limit" },
      { label: "Manage daily limit" },
      { label: "Remove member", danger: true, action: "remove" as const },
    ]},
  ]
  return (
    <div className="relative">
      <button type="button" disabled={disabled || busy} onClick={() => setOpen((v) => !v)}
        className={cn(
          "flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium shadow-sm transition-colors",
          isDark
            ? "border-[#3d4a3d]/40 bg-[#191f31] text-[#bccbb9] hover:bg-[#2e3447]"
            : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50",
          disabled ? "cursor-not-allowed opacity-50" : ""
        )}>
        Batch actions<ChevronDown className={cn("h-4 w-4", isDark ? "text-[#bccbb9]" : "text-slate-500")} />
      </button>
      <AnimatePresence>
        {open && !disabled && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
            <motion.div initial={{ opacity: 0, scale: 0.95, y: -4 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: -4 }} transition={{ duration: 0.12 }}
              className={cn("absolute left-0 top-10 z-20 w-56 rounded-xl border py-2 shadow-lg", isDark ? "border-[#3d4a3d]/40 bg-[#191f31]" : "border-slate-100 bg-white")}>
              {groups.map((group, gi) => (
                <div key={gi}>
                  {group.label && <div className={cn("px-4 pt-3 pb-1.5 text-[10px] font-bold uppercase tracking-wider", isDark ? "text-[#bccbb9]/60" : "text-slate-400")}>{group.label}</div>}
                  {gi > 0 && <div className={cn("my-1 border-t", isDark ? "border-[#3d4a3d]/40" : "border-slate-100")} />}
                  {group.items.map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      disabled={busy}
                      onClick={() => {
                        const action = (item as { action?: string }).action
                        if (action === "remove") {
                          setBusy(true)
                          void onRemoveMembers(selectedIds).finally(() => {
                            setBusy(false)
                            setOpen(false)
                          })
                          return
                        }
                        setOpen(false)
                      }}
                      className={cn(
                        "flex w-full items-center gap-2.5 px-4 py-2 text-sm transition-colors",
                        (item as { danger?: boolean }).danger
                          ? isDark ? "text-red-400 hover:bg-red-400/10" : "text-red-500 hover:bg-red-50"
                          : isDark ? "text-[#dce1fb] hover:bg-[#2e3447]" : "text-slate-600 hover:bg-slate-50",
                      )}
                    >
                      {(item as { icon?: ReactNode }).icon}{item.label}
                    </button>
                  ))}
                </div>
              ))}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}
