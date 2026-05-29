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
      className="relative bg-white rounded-2xl p-5 shadow-sm border border-slate-100"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="w-10 h-10 rounded-xl bg-rose-500 flex items-center justify-center">
          <BarChart3 className="w-5 h-5 text-white" />
        </div>
        <SparklineDeltaBadge diff={diff} format="percent1" />
      </div>
      <div className="mt-4">
        <p className="text-2xl font-bold text-slate-800">{lastValue}%</p>
        <p className="text-sm text-slate-500 mt-0.5">Activity this week</p>
        <p className="text-xs text-slate-400 mt-1">{diff !== 0 ? `${diff > 0 ? '+' : ''}${diff.toFixed(0)}% from last week` : 'Same as last week'}</p>
      </div>

    </motion.div>
  )
}

