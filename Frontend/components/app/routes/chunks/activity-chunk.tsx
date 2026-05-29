"use client"

import { ActivityScreenshots } from "@/components/activity/screenshots"
import { ActivityAppsContent } from "@/components/activity/apps"
import { ActivityURLsContent } from "@/components/activity/urls"
import { ReportEmptyState, StandardReportLayout } from "@/components/reports/standard-report-layout"
import type { PageChunkProps } from "../types"

export default function ActivityChunk({ pageId, onNavigate }: PageChunkProps) {
  switch (pageId) {
    case "activity-screenshots":
      return <ActivityScreenshots />
    case "activity-apps":
      return (
        <StandardReportLayout
          title="Apps & URLs report"
          titleTone="muted"
          onNavigate={onNavigate}
          exportFileBaseName="apps-urls"
        >
          <ActivityAppsContent />
        </StandardReportLayout>
      )
    case "activity-urls":
      return (
        <StandardReportLayout
          title="URLs report"
          titleTone="muted"
          onNavigate={onNavigate}
          exportFileBaseName="urls"
        >
          <ActivityURLsContent />
        </StandardReportLayout>
      )
    default:
      return <ActivityScreenshots />
  }
}
