"use client"

import { LineChart, Line, ResponsiveContainer } from "recharts"

export function Sparkline({ data, trend }: { data: number[]; trend: "up" | "down" }) {
  const chartData = data.map((value, index) => ({ value, index }))
  const color = trend === "up" ? "#22C55E" : "#EF4444"

  return (
    <div className="absolute bottom-3 right-3 w-24 h-14 opacity-70">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData}>
          <Line type="monotone" dataKey="value" stroke={color} strokeWidth={2} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}