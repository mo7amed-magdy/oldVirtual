import {
  DEMO_ACTIVITY_PCT,
  DEMO_MEMBER_COUNTS,
  DEMO_TRACKED_HOURS,
  MEMBER_ROSTER,
  ALL_MEMBERS_VALUE,
} from "@/constants/reports/time-and-activity"
import type { TimeActivityDayRow, TimeActivityMemberSubRow } from "@/types/reports/time-and-activity"

export function formatDecimalHoursClock(total: number): string {
  const h = Math.floor(total)
  const rem = (total - h) * 3600
  const m = Math.floor(rem / 60)
  const s = Math.floor(rem % 60)
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`
}

export function buildDemoDayRows(): TimeActivityDayRow[] {
  const start = new Date(2026, 2, 9)
  return DEMO_TRACKED_HOURS.map((tracked, i) => {
    const d = new Date(start)
    d.setDate(start.getDate() + i)
    const y = d.getFullYear()
    const mo = String(d.getMonth() + 1).padStart(2, "0")
    const da = String(d.getDate()).padStart(2, "0")
    const date = `${y}-${mo}-${da}`
    const dateLabel = d.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    })
    const activityPct = DEMO_ACTIVITY_PCT[i] ?? 35
    const memberCount = DEMO_MEMBER_COUNTS[i] ?? 5
    const clock = formatDecimalHoursClock(tracked)
    return {
      date,
      dateLabel,
      memberCount,
      projectCount: memberCount,
      client: "-",
      team: "-",
      todo: "-",
      regularHours: clock,
      breakTime: "0:00:00",
      totalHours: clock,
      activityPct,
      idlePct: "-",
      idleHr: "0:00:00",
      totalSpent: "$0.00",
      trackedHours: Math.round(tracked * 100) / 100,
      manualHours: 0,
    }
  })
}

export function buildMemberRowsForDay(day: TimeActivityDayRow): TimeActivityMemberSubRow[] {
  const n = Math.min(day.memberCount, MEMBER_ROSTER.length)
  const weights = Array.from({ length: n }, (_, i) => 1 + (i % 4) * 0.12)
  const wsum = weights.reduce((a, b) => a + b, 0)
  return MEMBER_ROSTER.slice(0, n).map((m, i) => {
    const th = (day.trackedHours * weights[i]!) / wsum
    const activityPct = Math.min(95, Math.max(12, day.activityPct + (i % 6) * 4 - 10))
    const clock = formatDecimalHoursClock(th)
    return {
      name: m.name,
      avatar: m.avatar,
      regularHours: clock,
      breakTime: "0:00:00",
      totalHours: clock,
      activityPct,
      idlePct: "-",
      idleHr: "0:00:00",
      totalSpent: "$0.00",
      trackedHours: Math.round(th * 100) / 100,
      manualHours: 0,
    }
  })
}

export function buildMemberRowsMapFromDays(
  days: TimeActivityDayRow[]
): Record<string, TimeActivityMemberSubRow[]> {
  return Object.fromEntries(days.map((d) => [d.date, buildMemberRowsForDay(d)]))
}

export function getMemberFilterOptions(
  memberRows: Record<string, TimeActivityMemberSubRow[]>
): { value: string; label: string }[] {
  const names = Array.from(new Set(Object.values(memberRows).flatMap((rows) => rows.map((r) => r.name)))).sort()
  return [{ value: ALL_MEMBERS_VALUE, label: "All members" }, ...names.map((name) => ({ value: name, label: name }))]
}
