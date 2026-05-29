"use client"

import { TimeAndActivityReport } from "@/components/reports/TimeAndActivity"
import { AmountsOwedReport } from "@/components/reports/AmountsOwed"
import { DailyTotalsReport } from "@/components/reports/DailyTotals"
import { ReportsAllPage } from "@/components/reports/reports-all-page"
import { WorkSessionsReport } from "@/components/reports/WorkSessions"
import { ManualTimeEditsReport } from "@/components/reports/manual-time-edits-report"
import { WorkBreaksReport } from "@/components/reports/work-breaks-report"
import { AuditLogReport } from "@/components/reports/AuditLog"
import { ProjectBudgetsReport } from "@/components/reports/project-budgets/project-budgets-report"
import { ReportEmptyState, StandardReportLayout } from "@/components/reports/standard-report-layout"
import { SHIFT_STYLE_HUB_REPORTS } from "@/constants/reports/hub-shift-style-reports"
import { RoutePlaceholder } from "../placeholder"
import type { PageChunkProps } from "../types"

export default function ReportsChunk({ pageId, onNavigate }: PageChunkProps) {
  const shiftStyle = SHIFT_STYLE_HUB_REPORTS[pageId]
  if (shiftStyle) {
    return (
      <StandardReportLayout
        title={shiftStyle.title}
        onNavigate={onNavigate}
        exportFileBaseName={shiftStyle.exportFileBaseName}
      >
        <ReportEmptyState />
      </StandardReportLayout>
    )
  }

  switch (pageId) {
    case "reports-project-budgets":
      return <ProjectBudgetsReport onNavigate={onNavigate} />
    case "reports-time":
      return <TimeAndActivityReport />
    case "reports-daily":
      return <DailyTotalsReport />
    case "reports-amounts":
      return <AmountsOwedReport />
    case "reports-all":
      return <ReportsAllPage onNavigate={onNavigate} />
    case "reports-custom":
      return <RoutePlaceholder title="Customized Reports" />
    case "reports-work-sessions":
      return <WorkSessionsReport onNavigate={onNavigate} />
    case "reports-manual-edits":
      return <ManualTimeEditsReport onNavigate={onNavigate} />
    case "reports-work-breaks":
      return <WorkBreaksReport onNavigate={onNavigate} />
    case "reports-audit":
      return <AuditLogReport onNavigate={onNavigate} />
    case "reports-apps-urls":
      return (
        <StandardReportLayout
          title="Apps & URLs report"
          titleTone="muted"
          onNavigate={onNavigate}
          exportFileBaseName="apps-urls"
        >
          <ReportEmptyState />
        </StandardReportLayout>
      )
    case "reports-expenses":
      return (
        <StandardReportLayout
          title="Expenses"
          titleTone="muted"
          onNavigate={onNavigate}
          exportFileBaseName="expenses"
        >
          <ReportEmptyState />
        </StandardReportLayout>
      )
    default:
      return <ReportsAllPage onNavigate={onNavigate} />
  }
}
