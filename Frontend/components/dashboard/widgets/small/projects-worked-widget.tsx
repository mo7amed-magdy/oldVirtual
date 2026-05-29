"use client"

import { motion } from "framer-motion"
import { Folder } from "lucide-react"
import { SparklineDeltaBadge } from "../_shared/sparkline-delta-badge"
import { widgetItemMotion } from "../_shared/motion"
import { Sparkline } from "../_shared/sparkline"
import { computeSparklineTrend } from "../_shared/sparkline-trend"

export function ProjectsWorkedWidget({ view }: { view: "me" | "all" }) {
  const sparklineData =
    view === "me"
      ? [8, 12, 10, 15, 14, 18,10,6]
      : [2, 2, 3, 3, 2, 3]

  const { lastValue, diff, trend } = computeSparklineTrend(sparklineData)

  return (
    <motion.div
      variants={widgetItemMotion}
      className="relative bg-white rounded-2xl p-5 shadow-sm border border-slate-100"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="w-10 h-10 rounded-xl bg-violet-500 flex items-center justify-center">
          <Folder className="w-5 h-5 text-white" />
        </div>
        <SparklineDeltaBadge diff={diff} format="int" />
      </div>
      <div className="mt-4">
        <p className="text-2xl font-bold text-slate-800">
          {Math.round(lastValue)}
        </p>
        <p className="text-sm text-slate-500 mt-0.5">Projects worked</p>
        <p className="text-xs text-slate-400 mt-1">{diff !== 0 ? `${diff > 0 ? '+' : ''}${Math.round(diff)} from yesterday` : 'Same as yesterday'}</p>
      </div>

    </motion.div>
  )
}

