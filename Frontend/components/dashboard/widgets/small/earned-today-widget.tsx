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
      className="relative bg-white rounded-2xl p-5 shadow-sm border border-slate-100"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="w-10 h-10 rounded-xl bg-teal-500 flex items-center justify-center">
          <Wallet className="w-5 h-5 text-white" />
        </div>
        <SparklineDeltaBadge diff={diff} format="usd" />
      </div>
      <div className="mt-4">
        <p className="text-2xl font-bold text-slate-800">
          {formatUsd0(lastValue)}
        </p>
        <p className="text-sm text-slate-500 mt-0.5">Earned today</p>
        <p className="text-xs text-slate-400 mt-1">{diff > 0 ? `+$${diff.toFixed(0)} from yesterday` : 'Same as yesterday'}</p>
      </div>

    </motion.div>
  )
}

