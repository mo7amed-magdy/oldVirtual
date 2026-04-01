"use client"

import { motion } from "framer-motion"
import { Clock } from "lucide-react"
import { widgetItemMotion } from "../_shared/motion"
import { Sparkline } from "../_shared/sparkline"

export function ManualTimeWidget() {
  const sparklineData = [2, 2.5, 3, 2.8, 3.2, 3.33]

  return (
    <motion.div variants={widgetItemMotion} className="relative bg-white rounded-xl p-6 shadow-[0_8px_24px_-4px_rgba(0,0,0,0.18),0_4px_8px_-2px_rgba(0,0,0,0.12)] border border-slate-100">
      <div className="flex items-start justify-between">
        <div className="w-10 h-10 rounded-lg bg-orange-500 flex items-center justify-center">
          <Clock className="w-5 h-5 text-white" />
        </div>
        <span className="text-xs font-medium text-slate-400">Pending</span>
      </div>
      <div className="mt-4">
        <p className="text-2xl font-bold text-slate-800">3h 20m</p>
        <p className="text-sm text-slate-500 mt-1">Manual time added</p>
      </div>
      <Sparkline data={sparklineData} trend="up" />
    </motion.div>
  )
}