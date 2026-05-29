"use client"

import { motion } from "framer-motion"
import { Clock } from "lucide-react"

interface SummaryCardsProps {
  totalMinutes: number
  entriesCount: number
  pendingCount: number
  memberCount: number
  formatMinutes: (minutes: number) => string
}

export function SummaryCards({
  totalMinutes,
  entriesCount,
  pendingCount,
  memberCount,
  formatMinutes,
}: SummaryCardsProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="grid grid-cols-1 md:grid-cols-4 gap-4"
    >
      <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
            <Clock className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <p className="text-sm text-slate-500">Total Hours</p>
            <p className="text-xl font-bold text-slate-800">{formatMinutes(totalMinutes)}</p>
          </div>
        </div>
      </div>
      <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center">
            <span className="text-emerald-600 font-bold">{entriesCount}</span>
          </div>
          <div>
            <p className="text-sm text-slate-500">Entries</p>
            <p className="text-xl font-bold text-slate-800">{entriesCount} Total</p>
          </div>
        </div>
      </div>
      <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center">
            <span className="text-amber-600 font-bold">{pendingCount}</span>
          </div>
          <div>
            <p className="text-sm text-slate-500">Pending</p>
            <p className="text-xl font-bold text-slate-800">{pendingCount} Entries</p>
          </div>
        </div>
      </div>
      <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-violet-100 flex items-center justify-center">
            <span className="text-violet-600 font-bold">{memberCount}</span>
          </div>
          <div>
            <p className="text-sm text-slate-500">Members</p>
            <p className="text-xl font-bold text-slate-800">{memberCount} Active</p>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
