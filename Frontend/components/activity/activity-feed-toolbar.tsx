"use client"

import { FolderKanban, RefreshCw } from "lucide-react"
import { cn } from "@/lib/utils"
import { useActivityFeedContext } from "./activity-feed-context"
import { ActivityMemberSelect } from "./activity-member-select"

interface ActivityFeedToolbarProps {
  onRefresh?: () => void
  className?: string
  /** Icon-only refresh and project toggle; compact member labels. */
  compact?: boolean
  /** Push refresh (and optional trailing slot) to the far right. */
  alignEnd?: boolean
  trailing?: React.ReactNode
  trailingEnd?: React.ReactNode
  leading?: React.ReactNode
}

export function ActivityFeedToolbar({
  onRefresh,
  className,
  compact = false,
  alignEnd = false,
  trailing,
  trailingEnd,
  leading,
}: ActivityFeedToolbarProps) {
  const {
    canFilterByProject,
    projectScopeOnly,
    setProjectScopeOnly,
    scopeLoading,
  } = useActivityFeedContext()

  const singleRow = compact && alignEnd

  return (
    <div
      className={cn(
        "flex w-full min-w-0 items-center gap-1.5",
        singleRow ? "flex-nowrap" : "flex-wrap gap-2",
        !compact && "border-b border-slate-100 pb-3",
        className,
      )}
    >
      <div className="flex min-w-0 flex-1 items-center gap-1.5">
        {leading ? <div className="flex shrink-0 items-center">{leading}</div> : null}

        <ActivityMemberSelect compact={compact} />

        {trailing ? (
          <div className={cn("flex min-w-0 items-center gap-1.5", singleRow ? "min-w-0 flex-1" : "flex-1")}>
            {trailing}
          </div>
        ) : null}

        {trailingEnd}
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        {canFilterByProject ? (
          <button
            type="button"
            onClick={() => setProjectScopeOnly(!projectScopeOnly)}
            disabled={scopeLoading}
            title={projectScopeOnly ? "Only my projects" : "All projects"}
            aria-label={projectScopeOnly ? "Only my projects (on)" : "All projects (off)"}
            aria-pressed={projectScopeOnly}
            className={cn(
              "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-colors",
              projectScopeOnly
                ? "border-emerald-200 bg-emerald-50 text-emerald-600"
                : "border-slate-200 bg-white text-slate-400 hover:bg-slate-50 hover:text-slate-600",
              scopeLoading && "opacity-60",
            )}
          >
            <FolderKanban className="h-4 w-4" />
          </button>
        ) : null}
        {onRefresh ? (
          <button
            type="button"
            onClick={onRefresh}
            title="Refresh"
            aria-label="Refresh"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        ) : null}
      </div>
    </div>
  )
}
