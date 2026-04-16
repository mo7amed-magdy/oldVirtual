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

export function EarnedTodayWidget({ view }: { view: "me" | "all" }) {
  const sparklineData =
    view === "me"
      ? [320, 380, 420, 450, 470, 485]
      : [8200, 8800, 9000, 9200, 9400, 9540]

  const { lastValue, diff, trend } = computeSparklineTrend(sparklineData)

  return (
    <motion.div
      variants={widgetItemMotion}
      className="relative bg-white rounded-xl p-6 shadow-[0_8px_24px_-4px_rgba(0,0,0,0.18),0_4px_8px_-2px_rgba(0,0,0,0.12)] border border-slate-100"
    >
      <div className="flex items-start justify-between">
        <div className="w-10 h-10 rounded-lg bg-teal-500 flex items-center justify-center">
          <Wallet className="w-5 h-5 text-white" />
        </div>
        <SparklineDeltaBadge diff={diff} format="usd" />
      </div>
      <div className="mt-4">
        <p className="text-2xl font-bold text-slate-800">
          {formatUsd0(lastValue)}
        </p>
        <p className="text-sm text-slate-500 mt-1">Earned today</p>
      </div>
      <Sparkline data={sparklineData} trend={trend} />
    </motion.div>
  )
}


