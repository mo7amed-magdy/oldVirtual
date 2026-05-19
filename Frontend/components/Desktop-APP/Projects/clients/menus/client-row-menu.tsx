"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Archive, MoreHorizontal, Pencil, Trash2 } from "lucide-react"
import { cn } from "@/lib/utils"
import type { Client } from "../types"

export function ClientRowMenu({
  client,
  onArchive,
  onDelete,
}: {
  client: Client
  onArchive: () => void
  onDelete: () => void
}) {
  const [open, setOpen] = useState(false)
  return (
    <div className="relative">
      <button
        onClick={(e) => {
          e.stopPropagation()
          setOpen((v) => !v)
        }}
        className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
      >
        <MoreHorizontal className="w-4 h-4 text-slate-400" />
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
              className="absolute right-0 top-8 z-20 bg-white rounded-xl border border-slate-100 shadow-lg py-1 w-40"
            >
              {[
                { icon: <Pencil className="w-3.5 h-3.5" />, label: "Edit", action: () => setOpen(false) },
                {
                  icon: <Archive className="w-3.5 h-3.5" />,
                  label: client.status === "active" ? "Archive" : "Unarchive",
                  action: () => {
                    onArchive()
                    setOpen(false)
                  },
                },
                {
                  icon: <Trash2 className="w-3.5 h-3.5" />,
                  label: "Delete",
                  action: () => {
                    onDelete()
                    setOpen(false)
                  },
                  danger: true,
                },
              ].map((item) => (
                <button
                  key={item.label}
                  onClick={(e) => {
                    e.stopPropagation()
                    item.action()
                  }}
                  className={cn(
                    "w-full flex items-center gap-2.5 px-3 py-2 text-xs hover:bg-slate-50 transition-colors",
                    item.danger ? "text-red-500 hover:bg-red-50" : "text-slate-600",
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
