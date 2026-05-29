"use client"

import {
  ProjectManagementOverview,
  Projects,
  Tasks,
  Clients,
  TimeOffRequestsPage,
} from "@/components/projects"
import type { PageChunkProps } from "../types"

export default function ProjectsChunk({ pageId, onNavigate }: PageChunkProps) {
  switch (pageId) {
    case "pm-overview":
      return <ProjectManagementOverview onNavigate={onNavigate} />
    case "pm-projects":
      return <Projects />
    case "pm-tasks":
      return <Tasks />
    case "pm-clients":
      return <Clients />
    case "calendar-timeoff":
      return <TimeOffRequestsPage onNavigate={onNavigate} />
    default:
      return <ProjectManagementOverview onNavigate={onNavigate} />
  }
}
