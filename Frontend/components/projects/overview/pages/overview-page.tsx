"use client"

import { useMemo } from "react"
import { motion } from "framer-motion"
import { useTheme } from "@/components/providers/theme-context"
import { OverviewSkeleton } from "../skeletons"
import { sortProjectsForOverview } from "../lib/overview-sort"
import {
  mapCoreProjects,
  mapPanelActivity,
  mapPanelClient,
  mapPanelTask,
} from "../lib/mappers"
import { useProjectOverview } from "../hooks/use-project-overview"

// Custom Components
import { SummaryStats } from "../components/summary-stats"
import { ProjectHealthGrid } from "../components/project-health-grid"
import { BelowFoldPanels } from "../components/below-fold-panels"

export function ProjectManagementOverview({ onNavigate }: { onNavigate?: (id: string) => void }) {
  const { isDark } = useTheme()

  const {
    core,
    panels,
    isCoreLoading,
    isPanelsLoading,
    panelsError,
    loadPanels,
    belowFoldRef,
  } = useProjectOverview()

  const projects = useMemo(() => (core ? mapCoreProjects(core) : []), [core])

  const sortedActiveProjects = useMemo(
    () => sortProjectsForOverview(projects.filter(p => p.status === "active")),
    [projects],
  )

  const projectNames = useMemo(
    () => Object.fromEntries(projects.map(p => [p.id, p.name])),
    [projects],
  )

  const panelTasks = useMemo(
    () => (panels ? panels.tasks.map(mapPanelTask) : []),
    [panels],
  )

  const panelActivity = useMemo(
    () => (panels ? panels.projectActivity.map(mapPanelActivity) : []),
    [panels],
  )

  const panelClients = useMemo(
    () => (panels ? panels.clients.map(mapPanelClient) : []),
    [panels],
  )

  const assigneeNames = panels?.assignees ?? {}

  if (isCoreLoading || !core) {
    return <OverviewSkeleton isDark={isDark} />
  }

  return (
    <motion.div className="flex h-full min-h-0 flex-col overflow-hidden">
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-4 pt-2 pb-6 scrollbar-hide">
        {/* Above the fold: stats + projects table fill viewport */}
        <section className="flex min-h-full flex-col gap-4">
          <motion.div className="shrink-0" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <SummaryStats summary={core.summary} isDark={isDark} />
          </motion.div>

          <motion.div
            className="flex min-h-0 flex-1 flex-col"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 }}
          >
            <ProjectHealthGrid
              projects={sortedActiveProjects}
              isDark={isDark}
              onNavigate={onNavigate}
              className="h-full min-h-0 flex-1"
            />
          </motion.div>
        </section>

        <BelowFoldPanels
          isDark={isDark}
          onNavigate={onNavigate}
          belowFoldRef={belowFoldRef}
          isPanelsLoading={isPanelsLoading}
          panelsError={panelsError}
          onRetryPanels={() => void loadPanels()}
          tasks={panelTasks}
          projectNames={projectNames}
          assigneeNames={assigneeNames}
          activity={panelActivity}
          clients={panelClients}
        />
      </div>
    </motion.div>
  )
}