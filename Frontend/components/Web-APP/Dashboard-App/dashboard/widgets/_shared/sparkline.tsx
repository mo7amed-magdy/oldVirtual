"use client"

import { useMemo } from "react"
import { Line, LineChart, ResponsiveContainer, XAxis, YAxis } from "recharts"

/** Map raw values to 0–1 so the line uses the full chart height (hidden axes). */
function toNormalizedChartData(values: number[]): { index: number; y: number }[] {
  if (values.length === 0) return []
  const min = Math.min(...values)
  const max = Math.max(...values)
  if (min === max) {
    return values.map((_, index) => ({ index, y: 0.5 }))
  }
  return values.map((value, index) => ({
    index,
    y: (value - min) / (max - min),
  }))
}

export function Sparkline({
  data,
  trend,
  layout = "overlay",
}: {
  data: number[]
  trend: "up" | "down"
  /** overlay: absolute bottom-right on the card; inline: fills parent (e.g. h-14 w-24) */
  layout?: "overlay" | "inline"
}) {
  const chartData = useMemo(() => toNormalizedChartData(data), [data])

  const color = trend === "up" ? "#22C55E" : "#EF4444"

  const chart =
    chartData.length === 0 ? null : (
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={chartData}
          margin={{ top: 2, right: 2, bottom: 2, left: 2 }}
        >
          <XAxis
            dataKey="index"
            type="number"
            domain={["dataMin", "dataMax"]}
            hide
            padding={{ left: 0, right: 0 }}
          />
          <YAxis domain={[-0.06, 1.06]} hide />
          <Line
            type="linear"
            dataKey="y"
            stroke={color}
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            isAnimationActive={false}
            dot={(props: { cx?: number; cy?: number; index?: number }) => {
              const { cx, cy, index } = props
              if (
                cx == null ||
                cy == null ||
                index == null ||
                index !== chartData.length - 1
              ) {
                return <g key={`dot-empty-${index}`} />
              }
              return (
                <circle
                  key={`dot-end-${index}`}
                  cx={cx}
                  cy={cy}
                  r={3.5}
                  fill={color}
                  stroke="white"
                  strokeWidth={1.5}
                />
              )
            }}
          />
        </LineChart>
      </ResponsiveContainer>
    )

  if (chartData.length === 0) {
    return layout === "inline" ? (
      <div className="h-full w-full" aria-hidden />
    ) : (
      <div
        className="pointer-events-none absolute bottom-3 right-3 h-14 w-24"
        aria-hidden
      />
    )
  }

  if (layout === "inline") {
    return (
      <div className="pointer-events-none relative h-full w-full">{chart}</div>
    )
  }

  return (
    <div className="pointer-events-none absolute bottom-3 right-3 h-14 w-24">
      {chart}
    </div>
  )
}


