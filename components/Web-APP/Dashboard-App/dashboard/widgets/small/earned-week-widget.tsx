"use client"

import { motion } from "framer-motion"
import { Wallet } from "lucide-react"
import { SparklineDeltaBadge } from "../_shared/sparkline-delta-badge"
import { widgetItemMotion } from "../_shared/motion"
import { Sparkline } from "../_shared/sparkline"
import {
  computeSparklineTrend,
  formatUsd0,
} from "../_shared/sparkline-trend"

export function EarnedWeekWidget({ view }: { view: "me" | "all" }) {
  const sparklineData =
    view === "me"
      ? [1800, 2100, 2200, 2350, 2400, 2450]
      : [42000, 43200, 44500, 46200, 47500, 48720]

  const { lastValue, diff, trend } = computeSparklineTrend(sparklineData)

  return (
    <motion.div
      variants={widgetItemMotion}
      className="relative bg-white rounded-xl p-6 shadow-[0_8px_24px_-4px_rgba(0,0,0,0.18),0_4px_8px_-2px_rgba(0,0,0,0.12)] border border-slate-100"
    >
      <div className="flex items-start justify-between">
        <div className="w-10 h-10 rounded-lg bg-green-500 flex items-center justify-center">
          <Wallet className="w-5 h-5 text-white" />
        </div>
        <SparklineDeltaBadge diff={diff} format="usd" />
      </div>
      <div className="mt-4">
        <p className="text-2xl font-bold text-slate-800">
          {formatUsd0(lastValue)}
        </p>
        <p className="text-sm text-slate-500 mt-1">Earned this week</p>
      </div>
      <Sparkline data={sparklineData} trend={trend} />
    </motion.div>
  )
}


