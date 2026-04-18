"use client"

import { motion } from "framer-motion"
import { Clock } from "lucide-react"
import { SparklineDeltaBadge } from "../_shared/sparkline-delta-badge"
import { widgetItemMotion } from "../_shared/motion"
import { Sparkline } from "../_shared/sparkline"
import {
  computeSparklineTrend,
  formatDecimalHoursAsHhMm,
} from "../_shared/sparkline-trend"

export function ManualTimeWidget() {
  const sparklineData = [1.2, 2, 2.5, 2.8, 3.1, 3.33]

  const { lastValue, diff, trend } = computeSparklineTrend(sparklineData)

  return (
    <motion.div
      variants={widgetItemMotion}
      className="relative flex min-h-[168px] flex-col bg-white rounded-xl p-6 shadow-[0_8px_24px_-4px_rgba(0,0,0,0.18),0_4px_8px_-2px_rgba(0,0,0,0.12)] border border-slate-100"
    >
      <div className="flex shrink-0 items-start justify-between">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-500">
          <Clock className="h-5 w-5 text-white" />
        </div>
        <SparklineDeltaBadge diff={diff} format="hours1" />
      </div>
      <div className="mt-4 flex min-h-0 flex-1 flex-row items-end gap-2">
        <div className="min-w-0 flex-1">
          <p className="text-2xl font-bold tabular-nums tracking-tight text-slate-800 whitespace-nowrap">
            {formatDecimalHoursAsHhMm(lastValue)}
          </p>
          <p className="mt-1 line-clamp-2 min-h-10 text-sm leading-snug text-slate-500">
            Manual time added
          </p>
        </div>
        <div className="h-14 w-24 shrink-0">
          <Sparkline data={sparklineData} trend={trend} layout="inline" />
        </div>
      </div>
    </motion.div>
  )
}


