"use client"

import { motion } from "framer-motion"
import { TrendingUp, ArrowUpRight } from "lucide-react"
import { widgetItemMotion } from "../_shared/motion"
import { Sparkline } from "../_shared/sparkline"

export function WorkedWeekWidget({ view }: { view: "me" | "all" }) {
  const value = view === "me" ? "38:42" : "892:15"
  const sparklineData = [32,35,36,38,37,38.7]

  return (
    <motion.div variants={widgetItemMotion} className="relative bg-white rounded-xl p-6 shadow-[0_8px_24px_-4px_rgba(0,0,0,0.18),0_4px_8px_-2px_rgba(0,0,0,0.12)] border border-slate-100">
      <div className="flex items-start justify-between">
        <div className="w-10 h-10 rounded-lg bg-indigo-500 flex items-center justify-center">
          <TrendingUp className="w-5 h-5 text-white" />
        </div>
        <span className="flex items-center gap-1 text-xs font-medium text-emerald-600">
          <ArrowUpRight className="w-3 h-3" />
          +5%
        </span>
      </div>
      <div className="mt-4">
        <p className="text-2xl font-bold text-slate-800">{value}</p>
        <p className="text-sm text-slate-500 mt-1">Worked this week</p>
      </div>
      <Sparkline data={sparklineData} trend="up" />
    </motion.div>
  )
}