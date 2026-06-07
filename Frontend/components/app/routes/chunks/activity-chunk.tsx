"use client"

import { useEffect } from "react"
import { ActivityFeedProvider, useActivityFeedContext } from "@/components/activity/activity-feed-context"
import { ActivityShell } from "@/components/activity/activity-shell"
import type { ActivitySubPage } from "@/components/activity/activity-shell-context"
import { ActivityScreenshots } from "@/components/activity/screenshots"
import { ActivityAppsContent } from "@/components/activity/apps"
import { ActivityURLsContent } from "@/components/activity/urls"
import type { PageChunkProps } from "../types"

function ActivityPageContent({ pageId }: { pageId: ActivitySubPage }) {
  switch (pageId) {
    case "activity-apps":
      return <ActivityAppsContent />
    case "activity-urls":
      return <ActivityURLsContent />
    case "activity-screenshots":
    default:
      return <ActivityScreenshots />
  }
}

function ActivityPageGate({ pageId }: PageChunkProps) {
  const { setActivityPageActive } = useActivityFeedContext()
  const subPage: ActivitySubPage =
    pageId === "activity-apps" || pageId === "activity-urls" || pageId === "activity-screenshots"
      ? pageId
      : "activity-screenshots"

  useEffect(() => {
    setActivityPageActive(true)
    return () => setActivityPageActive(false)
  }, [setActivityPageActive])

  return (
    <ActivityShell pageId={subPage}>
      <ActivityPageContent pageId={subPage} />
    </ActivityShell>
  )
}

export default function ActivityChunk(props: PageChunkProps) {
  return (
    <ActivityFeedProvider>
      <ActivityPageGate {...props} />
    </ActivityFeedProvider>
  )
}
