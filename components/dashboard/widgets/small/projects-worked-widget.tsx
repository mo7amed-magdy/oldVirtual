"use client"

import { motion } from "framer-motion"
import { Folder, ArrowUpRight } from "lucide-react"
import { widgetItemMotion } from "../_shared/motion"
import { Sparkline } from "../_shared/sparkline"

export function ProjectsWorkedWidget({ view }: { view: "me" | "all" }) {
  const count = view === "me" ? 3 : 18
  const sparklineData = [8, 12, 10, 15, 14, 18]

  return (
    <motion.div variants={widgetItemMotion} className="relative bg-white rounded-xl p-6 shadow-sm border border-slate-100">
      <div className="flex items-start justify-between">
        <div className="w-10 h-10 rounded-lg bg-violet-500 flex items-center justify-center">
          <Folder className="w-5 h-5 text-white" />
        </div>
        <span className="flex items-center gap-1 text-xs font-medium text-emerald-600">
          <ArrowUpRight className="w-3 h-3" />
          +2
        </span>
      </div>
      <div className="mt-4">
        <p className="text-2xl font-bold text-slate-800">{count}</p>
        <p className="text-sm text-slate-500 mt-1">Projects worked</p>
      </div>
      <Sparkline data={sparklineData} trend="up" />
    </motion.div>
  )
}
