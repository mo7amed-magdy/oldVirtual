"use client"

import { useState, useMemo, useCallback } from "react"
import { motion } from "framer-motion"
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core"
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  rectSortingStrategy,
} from "@dnd-kit/sortable"
import { WidgetDropdown, type WidgetConfig } from "./widget-dropdown"
import { DraggableWrapper } from "./draggable-wrapper"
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

interface WidgetState extends WidgetConfig {
  isFavorite: boolean
}

const initialWidgets: WidgetState[] = [
  // Small widgets
  { category: "Small", id: "members", label: "Members worked", selected: false, isLarge: false, isFavorite: false },
  { category: "Small", id: "projects", label: "Projects worked", selected: false, isLarge: false, isFavorite: false },
  { category: "Small", id: "spent_week", label: "Spent this week", selected: true, isLarge: false, isFavorite: false },
  { category: "Small", id: "spent_today", label: "Spent today", selected: true, isLarge: false, isFavorite: false },
  { category: "Small", id: "activity_today", label: "Today's activity", selected: true, isLarge: false, isFavorite: false },
  { category: "Small", id: "worked_week", label: "Worked this week", selected: true, isLarge: false, isFavorite: true },
  { category: "Small", id: "earned_week", label: "Earned this week", selected: false, isLarge: false, isFavorite: false },
  { category: "Small", id: "earned_today", label: "Earned today", selected: false, isLarge: false, isFavorite: false },
  { category: "Small", id: "manual_time", label: "Manual time added", selected: false, isLarge: false, isFavorite: false },
  { category: "Small", id: "activity_week", label: "Activity this week", selected: false, isLarge: false, isFavorite: false },
  // Large widgets
  { category: "Large", id: "apps_urls", label: "Apps & URLs", selected: false, isLarge: true, isFavorite: false },
  { category: "Large", id: "budgets", label: "Client Budgets", selected: false, isLarge: true, isFavorite: false },
  { category: "Large", id: "todos", label: "To-dos", selected: true, isLarge: true, isFavorite: false },
  { category: "Large", id: "online", label: "Who's online", selected: true, isLarge: true, isFavorite: false },
  { category: "Large", id: "weekly_activity", label: "Weekly Activity", selected: false, isLarge: true, isFavorite: false },
  { category: "Large", id: "recent_projects", label: "Recent Projects", selected: false, isLarge: true, isFavorite: false },
  { category: "Large", id: "screenshots", label: "Screenshots", selected: true, isLarge: true, isFavorite: true },
]

export function DashboardContainer() {
  const [activeView, setActiveView] = useState<"me" | "all">("me")
  const [widgets, setWidgets] = useState<WidgetState[]>(initialWidgets)
  const [smallWidgetOrder, setSmallWidgetOrder] = useState<string[]>(
    initialWidgets.filter((w) => !w.isLarge).map((w) => w.id)
  )
  const [largeWidgetOrder, setLargeWidgetOrder] = useState<string[]>(
    initialWidgets.filter((w) => w.isLarge).map((w) => w.id)
  )

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  const handleToggleWidget = useCallback((id: string) => {
    setWidgets((prev) =>
      prev.map((w) => (w.id === id ? { ...w, selected: !w.selected } : w))
    )
  }, [])

  const handleRemoveWidget = useCallback((id: string) => {
    setWidgets((prev) =>
      prev.map((w) => (w.id === id ? { ...w, selected: false } : w))
    )
  }, [])

  const handleToggleFavorite = useCallback((id: string) => {
    setWidgets((prev) =>
      prev.map((w) => (w.id === id ? { ...w, isFavorite: !w.isFavorite } : w))
    )
  }, [])

  const handleRefreshWidget = useCallback((id: string) => {
    // Simulate refresh - in real app, this would refetch data
    console.log(`Refreshing widget: ${id}`)
  }, [])

  const handleDragEndSmall = (event: DragEndEvent) => {
    const { active, over } = event
    if (over && active.id !== over.id) {
      setSmallWidgetOrder((items) => {
        const oldIndex = items.indexOf(active.id as string)
        const newIndex = items.indexOf(over.id as string)
        return arrayMove(items, oldIndex, newIndex)
      })
    }
  }

  const handleDragEndLarge = (event: DragEndEvent) => {
    const { active, over } = event
    if (over && active.id !== over.id) {
      setLargeWidgetOrder((items) => {
        const oldIndex = items.indexOf(active.id as string)
        const newIndex = items.indexOf(over.id as string)
        return arrayMove(items, oldIndex, newIndex)
      })
    }
  }

  const selectedSmallWidgets = useMemo(() => {
    const selectedIds = widgets.filter((w) => w.selected && !w.isLarge).map((w) => w.id)
    return smallWidgetOrder.filter((id) => selectedIds.includes(id))
  }, [widgets, smallWidgetOrder])

  const selectedLargeWidgets = useMemo(() => {
    const selectedIds = widgets.filter((w) => w.selected && w.isLarge).map((w) => w.id)
    return largeWidgetOrder.filter((id) => selectedIds.includes(id))
  }, [widgets, largeWidgetOrder])

  const getWidgetFavoriteStatus = (id: string) => {
    return widgets.find((w) => w.id === id)?.isFavorite ?? false
  }

  const renderSmallWidget = (id: string, view: "me" | "all") => {
    switch (id) {
      case "members":
        return <MembersWorkedWidget view={view} />
      case "projects":
        return <ProjectsWorkedWidget view={view} />
      case "spent_week":
        return <SpentWeekWidget view={view} />
      case "spent_today":
        return <SpentTodayWidget view={view} />
      case "activity_today":
        return <ActivityTodayWidget view={view} />
      case "worked_week":
        return <WorkedWeekWidget view={view} />
      case "earned_week":
        return <EarnedWeekWidget view={view} />
      case "earned_today":
        return <EarnedTodayWidget view={view} />
      case "manual_time":
        return <ManualTimeWidget />
      case "activity_week":
        return <ActivityWeekWidget view={view} />
      default:
        return null
    }
  }

  const renderLargeWidget = (id: string, view: "me" | "all") => {
    switch (id) {
      case "apps_urls":
        return <AppsUrlsWidget view={view} />
      case "budgets":
        return <BudgetsWidget />
      case "todos":
        return <TodosWidget view={view} />
      case "online":
        return <WhosOnlineWidget view={view} />
      case "weekly_activity":
        return <WeeklyActivityWidget />
      case "recent_projects":
        return <RecentProjectsWidget />
      case "screenshots":
        return <ScreenshotsWidget />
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

      {/* Drag & Context Menu Instructions */}
      {(selectedSmallWidgets.length > 0 || selectedLargeWidgets.length > 0) && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex items-center gap-4 text-xs text-slate-400"
        >
          <span className="flex items-center gap-1.5">
            <span className="inline-flex items-center justify-center w-4 h-4 rounded bg-slate-100">
              <svg className="w-3 h-3 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <line x1="8" y1="6" x2="21" y2="6" />
                <line x1="8" y1="12" x2="21" y2="12" />
                <line x1="8" y1="18" x2="21" y2="18" />
                <line x1="3" y1="6" x2="3.01" y2="6" />
                <line x1="3" y1="12" x2="3.01" y2="12" />
                <line x1="3" y1="18" x2="3.01" y2="18" />
              </svg>
            </span>
            Drag widgets from header area to reorder
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-flex items-center justify-center w-4 h-4 rounded bg-slate-100">
              <svg className="w-3 h-3 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <circle cx="12" cy="12" r="1" />
                <circle cx="12" cy="5" r="1" />
                <circle cx="12" cy="19" r="1" />
              </svg>
            </span>
            Right-click for options
          </span>
        </motion.div>
      )}

      {/* Small Widgets Grid with DnD */}
      {selectedSmallWidgets.length > 0 && (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEndSmall}
        >
          <SortableContext items={selectedSmallWidgets} strategy={rectSortingStrategy}>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {selectedSmallWidgets.map((id) => (
                <DraggableWrapper
                  key={id}
                  id={id}
                  isFavorite={getWidgetFavoriteStatus(id)}
                  onRemove={handleRemoveWidget}
                  onToggleFavorite={handleToggleFavorite}
                  onRefresh={handleRefreshWidget}
                >
                  {renderSmallWidget(id, activeView)}
                </DraggableWrapper>
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )}

      {/* Large Widgets Grid with DnD */}
      {selectedLargeWidgets.length > 0 && (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEndLarge}
        >
          <SortableContext items={selectedLargeWidgets} strategy={rectSortingStrategy}>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {selectedLargeWidgets.map((id) => (
                <DraggableWrapper
                  key={id}
                  id={id}
                  isLarge
                  isFavorite={getWidgetFavoriteStatus(id)}
                  onRemove={handleRemoveWidget}
                  onToggleFavorite={handleToggleFavorite}
                  onRefresh={handleRefreshWidget}
                >
                  {renderLargeWidget(id, activeView)}
                </DraggableWrapper>
              ))}
            </div>
          </SortableContext>
        </DndContext>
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
