"use client"

import { useState, useCallback, useEffect } from "react"
import { motion } from "framer-motion"
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core"
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  rectSortingStrategy,
} from "@dnd-kit/sortable"
import { WidgetDropdown, type WidgetConfig } from "../widgets/widget-dropdown"
import { DraggableWrapper } from "../dnd/draggable-wrapper"
import { useAuth } from "@/components/Desktop-APP/auth-context"
import { getMembers } from "@/lib/api/members"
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
  WeeklyActivityWidget,
  RecentProjectsWidget,
  ScreenshotsWidget,
} from "../widgets"

interface WidgetState extends WidgetConfig {
  isFavorite: boolean
}

const INITIAL_WIDGETS: WidgetState[] = [
  { category: "Small", id: "spent_week", label: "Spent this week", selected: true, isLarge: false, isFavorite: false },
  { category: "Small", id: "spent_today", label: "Spent today", selected: true, isLarge: false, isFavorite: false },
  { category: "Small", id: "activity_today", label: "Today's activity", selected: true, isLarge: false, isFavorite: false },
  { category: "Small", id: "worked_week", label: "Worked this week", selected: true, isLarge: false, isFavorite: true },
  { category: "Small", id: "members", label: "Members worked", selected: false, isLarge: false, isFavorite: false },
  { category: "Small", id: "projects", label: "Projects worked", selected: false, isLarge: false, isFavorite: false },
  { category: "Small", id: "earned_week", label: "Earned this week", selected: false, isLarge: false, isFavorite: false },
  { category: "Small", id: "earned_today", label: "Earned today", selected: false, isLarge: false, isFavorite: false },
  { category: "Small", id: "manual_time", label: "Manual time added", selected: false, isLarge: false, isFavorite: false },
  { category: "Small", id: "activity_week", label: "Activity this week", selected: false, isLarge: false, isFavorite: false },
  { category: "Large", id: "todos", label: "To-dos", selected: true, isLarge: true, isFavorite: false },
  { category: "Large", id: "online", label: "Who's online", selected: true, isLarge: true, isFavorite: false },
  { category: "Large", id: "screenshots", label: "Screenshots", selected: true, isLarge: true, isFavorite: true },
  { category: "Large", id: "apps_urls", label: "Apps & URLs", selected: false, isLarge: true, isFavorite: false },
  { category: "Large", id: "budgets", label: "Client Budgets", selected: false, isLarge: true, isFavorite: false },
  { category: "Large", id: "weekly_activity", label: "Weekly Activity", selected: false, isLarge: true, isFavorite: false },
  { category: "Large", id: "recent_projects", label: "Recent Projects", selected: false, isLarge: true, isFavorite: false },
]

export function DashboardContainer({
  onNavigate,
}: {
  onNavigate?: (id: string) => void
} = {}) {
  const { user } = useAuth()
  const [activeView, setActiveView] = useState<"me" | "all">("me")
  const [currentMemberRole, setCurrentMemberRole] = useState<string>("")

  useEffect(() => {
    if (!user?.uid) return
    getMembers()
      .then((members) => {
        const currentMember = members.find((m: any) => m.firebaseUid === user.uid || m.email === user.email)
        if (currentMember?.role) {
          setCurrentMemberRole(currentMember.role)
        }
      })
      .catch(() => {})
  }, [user?.uid, user?.email])

  const normalizedRole = currentMemberRole.toLowerCase().replace(/\s+/g, "")
  const isSuperAdmin = normalizedRole === "superadmin"
  const isAdminOrOwner = isSuperAdmin || normalizedRole === "admin" || normalizedRole === "owner"
  const isManager = normalizedRole === "manager"
  const isSuperManager = normalizedRole === "supermanager" || normalizedRole === "supermanger"
  const canAccessAllView = isAdminOrOwner || isManager || isSuperManager

  useEffect(() => {
    if (!canAccessAllView && activeView === "all") {
      setActiveView("me")
    }
  }, [canAccessAllView, activeView])

  const [widgets, setWidgets] = useState<WidgetState[]>(INITIAL_WIDGETS)
  const [widgetOrder, setWidgetOrder] = useState<string[]>(
    INITIAL_WIDGETS.filter((w) => w.selected).map((w) => w.id)
  )

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  const handleToggleWidget = useCallback((id: string) => {
    setWidgets((prev) => {
      const updated = prev.map((w) => (w.id === id ? { ...w, selected: !w.selected } : w))
      const selectedIds = new Set(updated.filter((w) => w.selected).map((w) => w.id))
      setWidgetOrder((order) => order.filter((id) => selectedIds.has(id)))
      return updated
    })
  }, [])

  const selectedWidgets = widgetOrder.filter((id) =>
    widgets.some((w) => w.id === id && w.selected)
  )

  const getWidgetConfig = (id: string) => widgets.find((w) => w.id === id)

  const renderWidget = (id: string) => {
    switch (id) {
      case "members":
        return <MembersWorkedWidget view={activeView} />
      case "projects":
        return <ProjectsWorkedWidget view={activeView} />
      case "spent_week":
        return <SpentWeekWidget view={activeView} />
      case "spent_today":
        return <SpentTodayWidget view={activeView} />
      case "activity_today":
        return <ActivityTodayWidget view={activeView} />
      case "worked_week":
        return <WorkedWeekWidget view={activeView} />
      case "earned_week":
        return <EarnedWeekWidget view={activeView} />
      case "earned_today":
        return <EarnedTodayWidget view={activeView} />
      case "manual_time":
        return <ManualTimeWidget />
      case "activity_week":
        return <ActivityWeekWidget view={activeView} />
      case "apps_urls":
        return <AppsUrlsWidget view={activeView} />
      case "budgets":
        return <BudgetsWidget />
      case "todos":
        return <TodosWidget view={activeView} />
      case "online":
        return null
      case "weekly_activity":
        return <WeeklyActivityWidget />
      case "recent_projects":
        return <RecentProjectsWidget />
      case "screenshots":
        return <ScreenshotsWidget onNavigate={onNavigate} />
      default:
        return null
    }
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="sticky top-0 z-30 bg-inherit pt-2 pb-4">
        <div className="flex items-center justify-between">
          <div className="relative flex items-center bg-slate-100 rounded-full p-0.5 gap-0.5">
            {(canAccessAllView ? ["me", "all"] : ["me"]).map((v) => (
              <button
                key={v}
                onClick={() => setActiveView(v)}
                className="relative flex items-center justify-center py-1.5 px-5 rounded-full text-sm font-medium transition-colors duration-200 select-none z-10"
              >
                {activeView === v && (
                  <motion.div
                    layoutId="active-pill"
                    className="absolute inset-0 bg-white rounded-full shadow-sm"
                    transition={{ type: "spring", stiffness: 500, damping: 30 }}
                  />
                )}
                <span
                  className={`relative z-10 ${
                    activeView === v
                      ? "text-slate-900"
                      : "text-slate-500 hover:text-slate-700"
                  }`}
                >
                  {v === "me" ? "Me" : "All"}
                </span>
              </button>
            ))}
          </div>

          <WidgetDropdown widgets={widgets} onToggleWidget={handleToggleWidget} />
        </div>
      </div>

      {/* Grid Content */}
      {selectedWidgets.length > 0 ? (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={(event) => {
            const { active, over } = event
            if (!over || active.id === over.id) return

            const oldIndex = selectedWidgets.indexOf(active.id as string)
            const newIndex = selectedWidgets.indexOf(over.id as string)

            setWidgetOrder((items) => arrayMove(items, oldIndex, newIndex))
          }}
        >
          <SortableContext items={selectedWidgets} strategy={rectSortingStrategy}>
            <div className="grid grid-cols-10 gap-4">
              {selectedWidgets.map((id) => {
                const config = getWidgetConfig(id)
                const isLarge = config?.isLarge ?? false

                return (
                  <div key={id} className={isLarge ? "col-span-5" : "col-span-2"}>
                    <DraggableWrapper id={id} isLarge={isLarge}>
                      {renderWidget(id)}
                    </DraggableWrapper>
                  </div>
                )
              })}
            </div>
          </SortableContext>
        </DndContext>
      ) : (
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
          <h3 className="text-lg font-semibold text-slate-700 mb-2">
            No widgets selected
          </h3>
          <p className="text-sm text-slate-500">
            Click &quot;Manage Widgets&quot; to add widgets to your dashboard
          </p>
        </motion.div>
      )}
    </div>
  )
}

