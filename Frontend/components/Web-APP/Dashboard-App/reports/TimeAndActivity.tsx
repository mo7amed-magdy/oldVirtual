"use client"

import { useMemo } from "react"
import { buildDemoDayRows, buildMemberRowsMapFromDays } from "@/lib/reports/time-and-activity"
import {
  ReportCalendarGrid,
  ReportColumnPicker,
  ReportDateRangePicker,
  ReportFilterDropdown,
  ReportFiltersPanel,
  ReportMemberAvatar,
  ReportMemberMetricCell,
  ReportPeriodMetricCell,
  ReportSimpleDropdown,
  ReportSortableTh,
  ReportTimeActivityChart,
  TimeActivityReportView,
} from "./time-activity-report"
import type { TimeActivityReportData } from "@/types/reports/time-and-activity"

export { useTimeAndActivityReport } from "@/hooks/reports/use-time-and-activity-report"
export type { UseTimeAndActivityReportParams } from "@/hooks/reports/use-time-and-activity-report"

export {
  ReportCalendarGrid,
  ReportColumnPicker,
  ReportDateRangePicker,
  ReportFilterDropdown,
  ReportFiltersPanel,
  ReportMemberAvatar,
  ReportMemberMetricCell,
  ReportPeriodMetricCell,
  ReportSimpleDropdown,
  ReportSortableTh,
  ReportTimeActivityChart,
  TimeActivityReportView,
}

/**
 * Builds the demo dataset used by the default report. Replace with API fetch + mapping in your route.
 */
export function buildDefaultTimeActivityReportData(): TimeActivityReportData {
  const days = buildDemoDayRows()
  return { days, memberRows: buildMemberRowsMapFromDays(days) }
}

/**
 * Default Time & Activity report: loads demo data here so UI under `./time-activity-report` stays data-agnostic.
 * For custom data, render `<TimeActivityReportView days={...} memberRows={...} />` or call `useTimeAndActivityReport`.
 */
export function TimeAndActivityReport() {
  const { days, memberRows } = useMemo(() => buildDefaultTimeActivityReportData(), [])
  return <TimeActivityReportView days={days} memberRows={memberRows} />
}


