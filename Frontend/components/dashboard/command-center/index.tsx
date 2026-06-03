"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { ALL_PROJECTS, type ProjectData } from "./data"
import { ProjectSelector } from "./components/project-selector"
import { StatCardsSection } from "./components/stat-cards-section"
import { ProductivityTrendsSection } from "./components/productivity-trends-section"
import { MilestonesSection } from "./components/milestones-section"
import { ActivityFeedSection } from "./components/activity-feed-section"
import { TeamUtilizationSection } from "./components/team-utilization-section"

export function CommandCenter({ onNavigate }: { onNavigate?: (id: string, state?: Record<string, unknown>) => void }) {
  const [selectedProject, setSelectedProject] = useState<ProjectData>(ALL_PROJECTS[0])
  const d = selectedProject

  return (
    <div className="w-full h-full min-h-[800px]">
      <div className="w-full space-y-8 pb-8">

        {/* Controls row */}
        <div className="sticky top-0 z-30 bg-inherit pt-2 pb-4">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="flex items-center justify-between"
          >
            <span className="px-4 py-2 bg-slate-100 text-slate-600 text-xs font-bold rounded-full uppercase tracking-wide">
              Last 7 Days
            </span>
            <ProjectSelector selected={selectedProject} onSelect={setSelectedProject} />
          </motion.div>
        </div>

        {/* Stat Cards */}
        <StatCardsSection project={selectedProject} />

        {/* Mid: Chart + Project Health */}
        <AnimatePresence mode="wait">
          <motion.div
            key={d.id + "-mid"}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.3, delay: 0.05 }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-8"
          >
            <ProductivityTrendsSection project={selectedProject} />
            <MilestonesSection project={selectedProject} onNavigate={onNavigate} />
          </motion.div>
        </AnimatePresence>

        {/* Bottom: Activity Feed + Team Utilization */}
        <AnimatePresence mode="wait">
          <motion.div
            key={d.id + "-bottom"}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.3, delay: 0.1 }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-8"
          >
            <ActivityFeedSection project={selectedProject} onNavigate={onNavigate} />
            <TeamUtilizationSection project={selectedProject} onNavigate={onNavigate} />
          </motion.div>
        </AnimatePresence>

      </div>
    </div>
  )
}

