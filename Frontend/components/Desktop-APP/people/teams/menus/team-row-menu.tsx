"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { MoreHorizontal, Pencil, Trash2 } from "lucide-react"
import { cn } from "@/lib/utils"

interface TeamRowMenuProps {
  onEdit: () => void
  onDelete: () => void
  isDark?: boolean
}

export function TeamRowMenu({ onEdit, onDelete, isDark = false }: TeamRowMenuProps) {
  const [open, setOpen] = useState(false)

  const items = [
    { label: "Edit team", icon: <Pencil className="w-3.5 h-3.5" />, action: onEdit },
    { label: "Delete team", icon: <Trash2 className="w-3.5 h-3.5" />, action: onDelete, danger: true },
  ]

  return (
    <div className="relative">
      <button
        onClick={(e) => {
          e.stopPropagation()
          setOpen((v) => !v)
        }}
        className={cn("p-1.5 rounded-lg transition-colors opacity-0 group-hover:opacity-100", isDark ? "hover:bg-[#191f31]" : "hover:bg-slate-100")}
      >
        <MoreHorizontal className={cn("w-4 h-4", isDark ? "text-[#bccbb9]" : "text-slate-400")} />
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
              className={cn("absolute right-0 top-8 z-20 rounded-xl shadow-lg py-1 w-40", isDark ? "bg-[#191f31] border border-[#3d4a3d]/40" : "bg-white border border-slate-100")}
            >
              {items.map((item) => (
                <button
                  key={item.label}
                  onClick={(e) => {
                    e.stopPropagation()
                    item.action()
                    setOpen(false)
                  }}
                  className={cn(
                    "w-full flex items-center gap-2.5 px-3 py-2 text-xs transition-colors",
                    item.danger
                      ? isDark ? "text-red-400 hover:bg-red-400/10" : "text-red-500 hover:bg-red-50"
                      : isDark ? "text-[#dce1fb] hover:bg-[#2e3447]" : "text-slate-600 hover:bg-slate-50"
                  )}
                >
                  {item.icon}
                  {item.label}
                </button>
              ))}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}
