"use client"

import { motion } from "framer-motion"
import { BarChart3 } from "lucide-react"
import { SparklineDeltaBadge } from "../_shared/sparkline-delta-badge"
import { widgetItemMotion } from "../_shared/motion"
import { Sparkline } from "../_shared/sparkline"
import { computeSparklineTrend } from "../_shared/sparkline-trend"

export function ActivityWeekWidget({ view }: { view: "me" | "all" }) {
  const sparklineData =
    view === "me"
      ? [72, 75, 78, 80, 81, 82]
      : [68, 70, 74, 75, 76, 76]

  const { lastValue, diff, trend } = computeSparklineTrend(sparklineData)

  return (
    <motion.div
      variants={widgetItemMotion}
      className="relative bg-white rounded-xl p-6 shadow-[0_8px_24px_-4px_rgba(0,0,0,0.18),0_4px_8px_-2px_rgba(0,0,0,0.12)] border border-slate-100"
    >
      <div className="flex items-start justify-between">
        <div className="w-10 h-10 rounded-lg bg-rose-500 flex items-center justify-center">
          <BarChart3 className="w-5 h-5 text-white" />
        </div>
        <SparklineDeltaBadge diff={diff} format="percent1" />
      </div>
      <div className="mt-4">
        <p className="text-2xl font-bold text-slate-800">{lastValue}%</p>
        <p className="text-sm text-slate-500 mt-1">Activity this week</p>
      </div>
      <Sparkline data={sparklineData} trend={trend} />
    </motion.div>
  )
}


