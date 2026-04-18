export type SparklineTrend = "up" | "down"

export function computeSparklineTrend(data: number[]): {
  lastValue: number
  avg: number
  diff: number
  isUp: boolean
  trend: SparklineTrend
} {
  if (data.length === 0) {
    return {
      lastValue: 0,
      avg: 0,
      diff: 0,
      isUp: false,
      trend: "down",
    }
  }
  const avg = data.reduce((acc, val) => acc + val, 0) / data.length
  const lastValue = data[data.length - 1]
  const diff = lastValue - avg
  const isUp = diff > 0
  return {
    lastValue,
    avg,
    diff,
    isUp,
    trend: isUp ? "up" : "down",
  }
}

export function formatUsd0(n: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n)
}

/** e.g. 6.75 → "6:45", 847.38 → "847:23" */
export function formatDecimalHoursAsClock(decimalHours: number): string {
  const h = Math.floor(decimalHours)
  let minutes = Math.round((decimalHours - h) * 60)
  let carry = h
  if (minutes === 60) {
    carry += 1
    minutes = 0
  }
  return `${carry}:${minutes.toString().padStart(2, "0")}`
}

/** e.g. 3.33 → "3h 20m" */
export function formatDecimalHoursAsHhMm(decimalHours: number): string {
  const h = Math.floor(decimalHours)
  let m = Math.round((decimalHours - h) * 60)
  let hh = h
  if (m === 60) {
    hh += 1
    m = 0
  }
  return `${hh}h ${m}m`
}


