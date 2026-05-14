"use client"

import { useState, useMemo, useCallback, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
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

const initialWidgets: WidgetState[] = [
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
  { category: "Large", id: "apps_urls", label: "Apps & URLs", selected: false, isLarge: true, isFavorite: false },
  { category: "Large", id: "budgets", label: "Client Budgets", selected: false, isLarge: true, isFavorite: false },
  { category: "Large", id: "todos", label: "To-dos", selected: true, isLarge: true, isFavorite: false },
  { category: "Large", id: "online", label: "Who's online", selected: true, isLarge: true, isFavorite: false },
  { category: "Large", id: "weekly_activity", label: "Weekly Activity", selected: false, isLarge: true, isFavorite: false },
  { category: "Large", id: "recent_projects", label: "Recent Projects", selected: false, isLarge: true, isFavorite: false },
  { category: "Large", id: "screenshots", label: "Screenshots", selected: true, isLarge: true, isFavorite: true },
]

export function DashboardContainer({
  onNavigate,
}: {
  onNavigate?: (id: string) => void
} = {}) {
  const { user } = useAuth()
  const [activeView, setActiveView] = useState<"me" | "all">("me")
  const [currentMemberRole, setCurrentMemberRole] = useState<string>("")

  // Fetch current user's role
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

  // Role hierarchy for permissions
  const normalizedRole = currentMemberRole.toLowerCase().replace(/\s+/g, "")
  const isSuperAdmin = normalizedRole === "superadmin"
  const isAdminOrOwner = isSuperAdmin || normalizedRole === "admin" || normalizedRole === "owner"
  const isManager = normalizedRole === "manager"
  const isSuperManager = normalizedRole === "supermanager" || normalizedRole === "supermanger"
  const canAccessAllView = isAdminOrOwner || isManager || isSuperManager

  // Force "me" view if user doesn't have permission for "all"
  useEffect(() => {
    if (!canAccessAllView && activeView === "all") {
      setActiveView("me")
    }
  }, [canAccessAllView, activeView])
  const [widgets, setWidgets] = useState<WidgetState[]>(initialWidgets)
  const [smallWidgetOrder, setSmallWidgetOrder] = useState<string[]>(
    initialWidgets.filter((w) => !w.isLarge).map((w) => w.id)
  )
  const [largeWidgetOrder, setLargeWidgetOrder] = useState<string[]>(
    initialWidgets.filter((w) => w.isLarge).map((w) => w.id)
  )

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  const handleToggleWidget = useCallback((id: string) => {
    setWidgets((prev) => prev.map((w) => (w.id === id ? { ...w, selected: !w.selected } : w)))
  }, [])

  const handleDragEndSmall = (event: DragEndEvent) => {
    const { active, over } = event
    if (over && active.id !== over.id) {
      setSmallWidgetOrder((items) => arrayMove(items, items.indexOf(active.id as string), items.indexOf(over.id as string)))
    }
  }

  const handleDragEndLarge = (event: DragEndEvent) => {
    const { active, over } = event
    if (over && active.id !== over.id) {
      setLargeWidgetOrder((items) => arrayMove(items, items.indexOf(active.id as string), items.indexOf(over.id as string)))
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

  const getWidgetFavoriteStatus = (id: string) => widgets.find((w) => w.id === id)?.isFavorite ?? false

  const renderSmallWidget = (id: string) => {
    switch (id) {
      case "members": return <MembersWorkedWidget view={activeView} />
      case "projects": return <ProjectsWorkedWidget view={activeView} />
      case "spent_week": return <SpentWeekWidget view={activeView} />
      case "spent_today": return <SpentTodayWidget view={activeView} />
      case "activity_today": return <ActivityTodayWidget view={activeView} />
      case "worked_week": return <WorkedWeekWidget view={activeView} />
      case "earned_week": return <EarnedWeekWidget view={activeView} />
      case "earned_today": return <EarnedTodayWidget view={activeView} />
      case "manual_time": return <ManualTimeWidget />
      case "activity_week": return <ActivityWeekWidget view={activeView} />
      default: return null
    }
  }

  const renderLargeWidget = (id: string) => {
    switch (id) {
      case "apps_urls": return <AppsUrlsWidget view={activeView} />
      case "budgets": return <BudgetsWidget />
      case "todos": return <TodosWidget view={activeView} />
      case "weekly_activity": return <WeeklyActivityWidget />
      case "recent_projects": return <RecentProjectsWidget />
      case "screenshots":
        return <ScreenshotsWidget onNavigate={onNavigate} />
      default: return null
    }
  }

  return (
    <div className="p-6 space-y-6">
      <div className="sticky top-0 z-30 bg-inherit pt-2 pb-4">
        <div className="flex items-center justify-between">
          <div className="relative flex items-center bg-slate-100 rounded-full p-0.5 gap-0.5">
            {(
              canAccessAllView
                ? ["me", "all"] as const
                : ["me"] as const
            ).map((v) => (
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
                <span className={`relative z-10 ${activeView === v ? "text-slate-900" : "text-slate-500 hover:text-slate-700"}`}>
                  {v === "me" ? "Me" : "All"}
                </span>
              </button>
            ))}
          </div>

          <WidgetDropdown widgets={widgets} onToggleWidget={handleToggleWidget} />
        </div>
      </div>

      {selectedSmallWidgets.length > 0 && (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEndSmall}>
          <SortableContext items={selectedSmallWidgets} strategy={rectSortingStrategy}>
            <div className="grid grid-cols-5 gap-4">
              {selectedSmallWidgets.map((id) => (
                <DraggableWrapper key={id} id={id}>
                  {renderSmallWidget(id)}
                </DraggableWrapper>
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )}

      {selectedLargeWidgets.length > 0 && (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEndLarge}>
          <SortableContext items={selectedLargeWidgets} strategy={rectSortingStrategy}>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {selectedLargeWidgets.map((id) => (
                <DraggableWrapper key={id} id={id} isLarge>
                  {renderLargeWidget(id)}
                </DraggableWrapper>
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )}

      {selectedSmallWidgets.length === 0 && selectedLargeWidgets.length === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center justify-center py-20 text-center"
        >
          <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mb-4">
            <svg className="w-8 h-8 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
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

