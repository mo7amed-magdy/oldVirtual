"use client"

import { useMemo, type ReactNode } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { Grid3X3, List, Shield } from "lucide-react"
import { cn } from "@/lib/utils"
import {
  ActivityCategoryPills,
  ActivityFiltersBar,
} from "./activity-filters-bar"
import { ActivityShellProvider, type ActivitySubPage, useActivityShell } from "./activity-shell-context"

function ActivityShellTrailingControls() {
  const {
    pageId,
    selectedCategory,
    setSelectedCategory,
    viewMode,
    setViewMode,
    showBlocked,
    setShowBlocked,
  } = useActivityShell()

  const showCategoryPills = pageId === "activity-apps" || pageId === "activity-urls"

  return (
    <div className="flex h-9 shrink-0 items-center gap-1.5 overflow-hidden">
      {pageId === "activity-urls" ? (
        <button
          type="button"
          onClick={() => setShowBlocked(!showBlocked)}
          title="Blocked sites"
          aria-label="Blocked sites"
          aria-pressed={showBlocked}
          className={cn(
            "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-colors",
            showBlocked
              ? "border-red-200 bg-red-50 text-red-600"
              : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50",
          )}
        >
          <Shield className="h-4 w-4" />
        </button>
      ) : null}

      {showCategoryPills ? (
        <ActivityCategoryPills value={selectedCategory} onChange={setSelectedCategory} />
      ) : null}

      {pageId === "activity-screenshots" ? (
        <div className="flex shrink-0 items-center rounded-lg bg-slate-100 p-0.5">
          <button
            type="button"
            onClick={() => setViewMode("grid")}
            className={cn(
              "rounded-md p-1.5 transition-colors",
              viewMode === "grid" ? "bg-white text-slate-800 shadow-sm" : "text-slate-500",
            )}
            aria-label="Grid view"
          >
            <Grid3X3 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setViewMode("list")}
            className={cn(
              "rounded-md p-1.5 transition-colors",
              viewMode === "list" ? "bg-white text-slate-800 shadow-sm" : "text-slate-500",
            )}
            aria-label="List view"
          >
            <List className="h-4 w-4" />
          </button>
        </div>
      ) : null}
    </div>
  )
}

function ActivityShellStickyBar() {
  const {
    day,
    searchQuery,
    setSearchQuery,
    searchPlaceholder,
    showExport,
    triggerRefresh,
    triggerExport,
  } = useActivityShell()

  const trailingEnd = useMemo(() => <ActivityShellTrailingControls />, [])

  return (
    <div className="sticky top-0 z-30 -mx-1 shrink-0 border-b border-slate-100/90 bg-white/95 px-1 pb-3 pt-0 backdrop-blur-md supports-backdrop-filter:bg-white/80">
      <ActivityFiltersBar
        selectedDay={day.selectedDay}
        selectedDayLabel={day.selectedDayLabel}
        isSelectedToday={day.isSelectedToday}
        showDayPicker={day.showDayPicker}
        onToggleDayPicker={() => day.setShowDayPicker((o) => !o)}
        onCloseDayPicker={() => day.setShowDayPicker(false)}
        onSelectDay={day.setSelectedDay}
        onShiftDay={day.shiftSelectedDay}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder={searchPlaceholder}
        onRefresh={triggerRefresh}
        onExport={showExport ? triggerExport : undefined}
        trailingEnd={trailingEnd}
      />
    </div>
  )
}

function ActivityShellBody({ pageId, children }: { pageId: ActivitySubPage; children: ReactNode }) {
  return (
    <div className="min-h-0 flex-1">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={pageId}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.22, ease: "easeOut" }}
          className="space-y-6 py-6"
        >
          {children}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

export function ActivityShell({
  pageId,
  children,
}: {
  pageId: ActivitySubPage
  children: ReactNode
}) {
  const normalizedPage: ActivitySubPage =
    pageId === "activity-apps" || pageId === "activity-urls" ? pageId : "activity-screenshots"

  return (
    <ActivityShellProvider pageId={normalizedPage}>
      <div className="-mt-2 flex min-h-full flex-col">
        <ActivityShellStickyBar />
        <ActivityShellBody pageId={normalizedPage}>{children}</ActivityShellBody>
      </div>
    </ActivityShellProvider>
  )
}

export type { ActivitySubPage } from "./activity-shell-context"
