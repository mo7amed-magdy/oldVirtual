"use client"

import { TimesheetsViewEdit } from "@/components/timesheets/view-edit"
import { TimesheetsApprovalsContent } from "@/components/timesheets/approvals"
import { ReportEmptyState, StandardReportLayout } from "@/components/reports/standard-report-layout"
import type { PageChunkProps } from "../types"

export default function TimesheetsChunk({ pageId, onNavigate }: PageChunkProps) {
  switch (pageId) {
    case "timesheets-approvals":
      return <TimesheetsApprovalsContent />
    case "reports-timesheet-approvals":
      return (
        <StandardReportLayout
          title="Timesheet approvals report"
          titleTone="muted"
          onNavigate={onNavigate}
          exportFileBaseName="timesheet-approvals"
        >
          <ReportEmptyState />
        </StandardReportLayout>
      )
    case "timesheets-view":
    default:
      return <TimesheetsViewEdit />
  }
}
