"use client"

import { DashboardContainer } from "@/components/dashboard/dashboard-container/index"
import { CommandCenter } from "@/components/dashboard/command-center/index"
import type { PageChunkProps } from "../types"

export default function DashboardChunk({ pageId, onNavigate }: PageChunkProps) {
  switch (pageId) {
    case "command-center":
    case "dashboard":
      return <CommandCenter onNavigate={onNavigate} />
    case "general":
    case "favorites":
    default:
      return <DashboardContainer onNavigate={onNavigate} />
  }
}
