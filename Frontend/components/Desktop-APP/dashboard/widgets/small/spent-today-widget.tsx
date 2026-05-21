"use client"

import { motion } from "framer-motion"
import { Clock } from "lucide-react"
import { SparklineDeltaBadge } from "../_shared/sparkline-delta-badge"
import { widgetItemMotion } from "../_shared/motion"
import { Sparkline } from "../_shared/sparkline"
import {
  computeSparklineTrend,
  formatDecimalHoursAsClock,
} from "../_shared/sparkline-trend"

export function SpentTodayWidget({ view }: { view: "me" | "all" }) {
  const sparklineData =
    view === "me"
      ? [4, 5, 6, 5.5, 6.5, 6.75]
      : [165, 172, 178, 182, 185, 187.53]

  const { lastValue, diff, trend } = computeSparklineTrend(sparklineData)

  return (
    <motion.div
      variants={widgetItemMotion}
      className="relative bg-white rounded-2xl p-5 shadow-sm border border-slate-100"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="w-10 h-10 rounded-xl bg-cyan-500 flex items-center justify-center">
          <Clock className="w-5 h-5 text-white" />
        </div>
        <SparklineDeltaBadge diff={diff} format="hours1" />
      </div>
      <div className="mt-4">
        <p className="text-2xl font-bold text-slate-800">
          {formatDecimalHoursAsClock(lastValue)}
        </p>
        <p className="text-sm text-slate-500 mt-0.5">Spent today</p>
        <p className="text-xs text-slate-400 mt-1">{diff > 0 ? `+${diff.toFixed(1)}h from yesterday` : 'Same as yesterday'}</p>
      </div>

    </motion.div>
  )
}

