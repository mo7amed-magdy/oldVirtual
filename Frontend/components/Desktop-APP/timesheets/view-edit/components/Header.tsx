"use client"

import { motion } from "framer-motion"
import { Download, Filter, Plus } from "lucide-react"
import { cn } from "@/lib/utils"

interface HeaderProps {
  showOnlyPending: boolean
  onTogglePending: () => void
  onExport: () => void
  onAddEntry: () => void
}

export function Header({ showOnlyPending, onTogglePending, onExport, onAddEntry }: HeaderProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
    >
      <div>
        <h1 className="text-2xl font-bold text-slate-800">View & Edit Timesheets</h1>
        <p className="text-slate-500 mt-1">Review and modify time entries for your team</p>
      </div>
      <div className="flex items-center gap-3">
        <button
          onClick={onTogglePending}
          className={cn(
            "flex items-center gap-2 px-4 py-2 text-sm font-medium bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors",
            showOnlyPending ? "text-amber-700 border-amber-200 bg-amber-50" : "text-slate-600"
          )}
        >
          <Filter className="w-4 h-4" />
          {showOnlyPending ? "Pending only" : "Filter"}
        </button>
        <button
          onClick={onExport}
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
        >
          <Download className="w-4 h-4" />
          Export
        </button>
        <button
          onClick={onAddEntry}
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#22C55E] rounded-lg hover:bg-[#16A34A] transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Entry
        </button>
      </div>
    </motion.div>
  )
}
