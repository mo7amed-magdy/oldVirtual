"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { WidgetDropdown, type WidgetConfig } from "./widget-dropdown"
import {
  MembersWorkedWidget,
  ProjectsWorkedWidget,
  SpentWeekWidget,
  SpentTodayWidget,
  ActivityTodayWidget,
  WorkedWeekWidget,
  EarnedWeekWidget,
  EarnedTodayWidget,
  ManualTimeWidget,
  ActivityWeekWidget,
  AppsUrlsWidget,
  BudgetsWidget,
  TodosWidget,
  WhosOnlineWidget,
  WeeklyActivityWidget,
  RecentProjectsWidget,
  ScreenshotsWidget,
} from "./widgets"

const initialWidgets: WidgetConfig[] = [
  // Small widgets
  { category: "Small", id: "members", label: "Members worked", selected: false, isLarge: false },
  { category: "Small", id: "projects", label: "Projects worked", selected: false, isLarge: false },
  { category: "Small", id: "spent_week", label: "Spent this week", selected: true, isLarge: false },
  { category: "Small", id: "spent_today", label: "Spent today", selected: true, isLarge: false },
  { category: "Small", id: "activity_today", label: "Today's activity", selected: false, isLarge: false },
  { category: "Small", id: "worked_week", label: "Worked this week", selected: true, isLarge: false },
  { category: "Small", id: "earned_week", label: "Earned this week", selected: false, isLarge: false },
  { category: "Small", id: "earned_today", label: "Earned today", selected: false, isLarge: false },
  { category: "Small", id: "manual_time", label: "Manual time added", selected: false, isLarge: false },
  { category: "Small", id: "activity_week", label: "Activity this week", selected: false, isLarge: false },
  // Large widgets
  { category: "Large", id: "apps_urls", label: "Apps & URLs", selected: false, isLarge: true },
  { category: "Large", id: "budgets", label: "Client Budgets", selected: false, isLarge: true },
  { category: "Large", id: "todos", label: "To-dos", selected: true, isLarge: true },
  { category: "Large", id: "online", label: "Who's online", selected: true, isLarge: true },
  { category: "Large", id: "weekly_activity", label: "Weekly Activity", selected: false, isLarge: true },
  { category: "Large", id: "recent_projects", label: "Recent Projects", selected: false, isLarge: true },
  { category: "Large", id: "screenshots", label: "Screenshots", selected: false, isLarge: true },
]

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
    },
  },
}

export function DashboardContainer() {
  const [activeView, setActiveView] = useState<"me" | "all">("me")
  const [widgets, setWidgets] = useState<WidgetConfig[]>(initialWidgets)

  const handleToggleWidget = (id: string) => {
    setWidgets((prev) =>
      prev.map((w) => (w.id === id ? { ...w, selected: !w.selected } : w))
    )
  }

  const selectedSmallWidgets = widgets.filter((w) => w.selected && !w.isLarge)
  const selectedLargeWidgets = widgets.filter((w) => w.selected && w.isLarge)

  const renderSmallWidget = (id: string, view: "me" | "all") => {
    switch (id) {
      case "members":
        return <MembersWorkedWidget key={id} view={view} />
      case "projects":
        return <ProjectsWorkedWidget key={id} view={view} />
      case "spent_week":
        return <SpentWeekWidget key={id} view={view} />
      case "spent_today":
        return <SpentTodayWidget key={id} view={view} />
      case "activity_today":
        return <ActivityTodayWidget key={id} view={view} />
      case "worked_week":
        return <WorkedWeekWidget key={id} view={view} />
      case "earned_week":
        return <EarnedWeekWidget key={id} view={view} />
      case "earned_today":
        return <EarnedTodayWidget key={id} view={view} />
      case "manual_time":
        return <ManualTimeWidget key={id} />
      case "activity_week":
        return <ActivityWeekWidget key={id} view={view} />
      default:
        return null
    }
  }

  const renderLargeWidget = (id: string, view: "me" | "all") => {
    switch (id) {
      case "apps_urls":
        return <AppsUrlsWidget key={id} view={view} />
      case "budgets":
        return <BudgetsWidget key={id} />
      case "todos":
        return <TodosWidget key={id} view={view} />
      case "online":
        return <WhosOnlineWidget key={id} view={view} />
      case "weekly_activity":
        return <WeeklyActivityWidget key={id} />
      case "recent_projects":
        return <RecentProjectsWidget key={id} />
      case "screenshots":
        return <ScreenshotsWidget key={id} />
      default:
        return null
    }
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header with View Toggle and Widget Manager */}
      <div className="flex items-center justify-between">
        <div>
          <motion.h1
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-2xl font-bold text-slate-800"
          >
            Dashboard
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-slate-500 mt-1"
          >
            {activeView === "me"
              ? "Your personal activity overview"
              : "Team-wide activity overview"}
          </motion.p>
        </div>

        <div className="flex items-center gap-4">
          {/* View Toggle - Pill Switcher */}
          <div className="relative bg-slate-100 rounded-full p-1 flex">
            <motion.div
              className="absolute top-1 bottom-1 bg-white rounded-full shadow-sm"
              initial={false}
              animate={{
                x: activeView === "me" ? 0 : "100%",
                width: activeView === "me" ? "48px" : "48px",
              }}
              transition={{ type: "spring", stiffness: 500, damping: 30 }}
            />
            <button
              onClick={() => setActiveView("me")}
              className={`relative z-10 px-4 py-1.5 text-sm font-medium rounded-full transition-colors ${
                activeView === "me" ? "text-slate-900" : "text-slate-500 hover:text-slate-700"
              }`}
            >
              Me
            </button>
            <button
              onClick={() => setActiveView("all")}
              className={`relative z-10 px-4 py-1.5 text-sm font-medium rounded-full transition-colors ${
                activeView === "all" ? "text-slate-900" : "text-slate-500 hover:text-slate-700"
              }`}
            >
              All
            </button>
          </div>

          {/* Widget Manager Dropdown */}
          <WidgetDropdown widgets={widgets} onToggleWidget={handleToggleWidget} />
        </div>
      </div>

      {/* Small Widgets Grid */}
      {selectedSmallWidgets.length > 0 && (
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          key={`small-${activeView}`}
          className="grid grid-cols-1 md:grid-cols-3 gap-4"
        >
          {selectedSmallWidgets.map((widget) => renderSmallWidget(widget.id, activeView))}
        </motion.div>
      )}

      {/* Large Widgets Grid */}
      {selectedLargeWidgets.length > 0 && (
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          key={`large-${activeView}`}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
        >
          {selectedLargeWidgets.map((widget) => renderLargeWidget(widget.id, activeView))}
        </motion.div>
      )}

      {/* Empty State */}
      {selectedSmallWidgets.length === 0 && selectedLargeWidgets.length === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center justify-center py-20 text-center"
        >
          <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mb-4">
            <svg
              className="w-8 h-8 text-slate-400"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.5}
            >
              <rect x="3" y="3" width="7" height="7" rx="1" />
              <rect x="14" y="3" width="7" height="7" rx="1" />
              <rect x="3" y="14" width="7" height="7" rx="1" />
              <rect x="14" y="14" width="7" height="7" rx="1" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-slate-700 mb-2">No widgets selected</h3>
          <p className="text-sm text-slate-500 mb-4">
            Click &quot;Manage Widgets&quot; to add widgets to your dashboard
          </p>
        </motion.div>
      )}
    </div>
  )
}
