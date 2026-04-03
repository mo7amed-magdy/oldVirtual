"use client"

import {
  LineChart,
  Line,
  ResponsiveContainer,
  Area,
  AreaChart,
} from "recharts"

export function Sparkline({
  data,
  trend,
}: {
  data: number[]
  trend: "up" | "down"
}) {
  const chartData = data.map((value, index) => ({ value, index }))

  const color = trend === "up" ? "#22C55E" : "#EF4444"

  return (
    <div className="absolute bottom-3 right-3 w-28 h-16 opacity-80">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData}>
          <defs>
            <linearGradient id="colorTrend" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={color} stopOpacity={0.4} />
              <stop offset="95%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>

          {/* 🔥 Area Fill */}
          <Area
            type="monotone"
            dataKey="value"
            stroke="none"
            fill="url(#colorTrend)"
          />

          {/* 🔥 Main Line */}
          <Line
            type="monotone"
            dataKey="value"
            stroke={color}
            strokeWidth={2.5}
            dot={false}
            activeDot={{ r: 4 }}
          />

          {/* 🔥 Highlight Last Point */}
          <Line
            type="monotone"
            dataKey="value"
            stroke="transparent"
            dot={(props: any) => {
              const { cx, cy, index } = props
              if (index === data.length - 1) {
                return (
                  <circle
                    cx={cx}
                    cy={cy}
                    r={4}
                    fill={color}
                    stroke="white"
                    strokeWidth={2}
                  />
                )
              }
              return null
            }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}