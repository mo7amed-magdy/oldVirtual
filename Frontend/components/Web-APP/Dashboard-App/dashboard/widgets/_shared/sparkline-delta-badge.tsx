"use client"

import { ArrowDownRight, ArrowUpRight } from "lucide-react"
import { formatUsd0 } from "./sparkline-trend"

export type SparklineDeltaFormat = "percent1" | "usd" | "hours1" | "int"

function formatDeltaAbs(diff: number, format: SparklineDeltaFormat): string {
  const v = Math.abs(diff)
  switch (format) {
    case "percent1":
      return `${v.toFixed(1)}%`
    case "usd":
      return formatUsd0(v)
    case "hours1":
      return `${v.toFixed(1)}h`
    case "int":
      return `${Math.round(v)}`
  }
}

export function SparklineDeltaBadge({
  diff,
  format: fmt,
}: {
  diff: number
  format: SparklineDeltaFormat
}) {
  const isUp = diff > 0
  return (
    <span
      className={`flex items-center gap-1 text-xs font-medium ${
        isUp ? "text-green-500" : "text-red-500"
      }`}
    >
      {isUp ? (
        <ArrowUpRight className="w-3 h-3" />
      ) : (
        <ArrowDownRight className="w-3 h-3" />
      )}
      {formatDeltaAbs(diff, fmt)}
    </span>
  )
}


