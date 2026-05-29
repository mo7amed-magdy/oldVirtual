"use client"

import { motion } from "framer-motion"
import { CalendarDays } from "lucide-react"
import { SparklineDeltaBadge } from "../_shared/sparkline-delta-badge"
import { widgetItemMotion } from "../_shared/motion"
import { Sparkline } from "../_shared/sparkline"
import {
  computeSparklineTrend,
  formatDecimalHoursAsClock,
} from "../_shared/sparkline-trend"

export function SpentWeekWidget({ view }: { view: "me" | "all" }) {
  const sparklineData =
    view === "me"
      ? [28, 32, 30, 35, 33, 38]
      : [780, 800, 820, 835, 840, 847.38]

  const { lastValue, diff, trend } = computeSparklineTrend(sparklineData)

  return (
    <motion.div
      variants={widgetItemMotion}
      className="relative bg-white rounded-2xl p-5 shadow-sm border border-slate-100"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center">
          <CalendarDays className="w-5 h-5 text-white" />
        </div>
        <SparklineDeltaBadge diff={diff} format="hours1" />
      </div>
      <div className="mt-4">
        <p className="text-2xl font-bold text-slate-800">
          {formatDecimalHoursAsClock(lastValue)}
        </p>
        <p className="text-sm text-slate-500 mt-0.5">Spent this week</p>
        <p className="text-xs text-slate-400 mt-1">{diff > 0 ? `+${diff.toFixed(1)}h from last week` : 'Same as last week'}</p>
      </div>

    </motion.div>
  )
}

