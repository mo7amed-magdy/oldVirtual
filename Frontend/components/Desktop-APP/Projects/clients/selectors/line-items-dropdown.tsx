"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Check, ChevronDown } from "lucide-react"
import { cn } from "@/lib/utils"
import { LINE_ITEM_GROUPS } from "../constants"

export function LineItemsDropdown({
  value,
  onChange,
}: {
  value: string
  onChange: (v: string) => void
}) {
  const [open, setOpen] = useState(false)
  const selected = LINE_ITEM_GROUPS.flatMap((g) => g.items).find((i) => i.value === value)
  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm hover:bg-slate-50 transition-colors focus:outline-none focus:ring-2 focus:ring-[#22C55E]/20 focus:border-[#22C55E]"
      >
        <div className="text-left min-w-0">
          <div className="text-sm text-slate-700 truncate">{selected?.label ?? "Select line item format"}</div>
          {selected && <div className="text-xs text-slate-400 truncate">{selected.example}</div>}
        </div>
        <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0 ml-2" />
      </button>
      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: -4 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -4 }}
              transition={{ duration: 0.12 }}
              className="absolute left-0 top-full mt-1 z-20 w-full bg-white rounded-xl border border-slate-100 shadow-lg py-1 max-h-72 overflow-y-auto"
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
                        item.value === value && "bg-[#22C55E]/5",
                      )}
                    >
                      <div className="min-w-0">
                        <div className="text-sm text-slate-700">{item.label}</div>
                        <div className="text-xs text-slate-400 mt-0.5">{item.example}</div>
                      </div>
                      {item.value === value && <Check className="w-3.5 h-3.5 text-[#22C55E] shrink-0 mt-1" />}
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
