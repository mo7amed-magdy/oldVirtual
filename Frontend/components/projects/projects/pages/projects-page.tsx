"use client"

import { useMemo, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  Upload,
  Plus,
  ChevronDown,
  FolderOpen,
  FolderArchive,
  X,
  Table2,
  Check,
} from "lucide-react"
import { cn } from "@/lib/utils"
import {
  fetchEnrichedProjects,
  type EnrichedProjectListContext,
} from "@/lib/api"
import { useAuth } from "@/components/providers/auth-context"
import { normalizeMemberRole } from "@/lib/auth/member-role-access"
import { usePageSearch } from "@/components/layout"
import { useTheme } from "@/components/providers/theme-context"
import { dark, light } from "@/constants/ui/people"
import {
  ALL_PROJECT_COLS,
} from "@/constants/projects/projects-table"
import { PROJECTS_TABLE_ROW_CAP_BY_BREAKPOINT } from "@/constants/projects/projects-table"
import { useResponsiveRowCap } from "@/components/people/shared/hooks/use-responsive-row-cap"
import {
  PageSearchDismissButton,
  PageSearchInput,
  PageSearchToggleButton,
  useResponsivePageSearch,
} from "@/components/people/shared/ui/responsive-page-search"
import { useCachedMultiList } from "@/components/people/shared/hooks"
import { IconTooltip } from "../../shared/primitives"
import { toolbarEnter } from "../lib/motion"
import { ProjectsSkeleton } from "../skeletons"
import { ProjectsTab } from "../tables/projects-tab"
import type { ProjectListItem as Project } from "../types/list"

// Custom hooks & modal
import { useProjectColumns } from "../hooks/use-project-columns"
import { useProjectMutations } from "../hooks/use-project-mutations"
import { ProjectModal } from "../modals/project-modal"

const BATCH_ACTIONS = ["Archive selected", "Delete selected", "Export selected", "Set member limit"]
const PROJECT_COLOR_POOL = ["#6366f1", "#22c55e", "#f59e0b", "#ec4899", "#14b8a6", "#8b5cf6", "#0ea5e9"]

function mapApiProject(
  p: {
    id: string
    name: string
    status: string
  },
  idx: number,
  ctx: EnrichedProjectListContext,
): Project {
  const id = p.id || `project-${idx}`
  const budgetRow = ctx.budgetsByProject.get(id)
  const teams = ctx.teamNamesByProject.get(id) ?? []
  const members = ctx.memberCountByProject.get(id) ?? 0
  const memberLimit = ctx.memberLimitByProject.get(id) ?? null

  return {
    id,
    name: p.name || `Project ${idx + 1}`,
    color: PROJECT_COLOR_POOL[idx % PROJECT_COLOR_POOL.length]!,
    status: p.status === "archived" ? "archived" : "active",
    teams,
    members: members > 0 ? members : 1,
    memberLimit,
    todos: { done: 0, total: 0 },
    budget: budgetRow
      ? {
          spent: 0,
          total: budgetRow.cost,
          currency: "$",
        }
      : null,
    memberIds: ctx.memberIdsByProject.get(id) ?? [],
  }
}

async function fetchProjectsForPage(): Promise<Project[]> {
  const { projects: rows, context } = await fetchEnrichedProjects()
  return rows.map((p, idx) => mapApiProject(p, idx, context))
}

export function ProjectsPage() {
  const { isDark } = useTheme()
  const t = isDark ? dark : light
  const { user, memberId: currentMemberId, memberRole } = useAuth()
  const normalizedRole = normalizeMemberRole(memberRole)
  const [tab, setTab] = useState<"active" | "archived">("active")
  const { query: search, setQuery: setSearch } = usePageSearch()
  
  const { toolbarRef, compact: compactSearch, expanded: searchExpanded, setExpanded: setSearchExpanded } =
    useResponsivePageSearch()
  const searchTheme = { searchWrap: t.searchWrap, searchIcon: t.searchIcon, searchInput: t.searchInput }
  const hasSearchQuery = search.trim().length > 0
  const showCompactSearchRow = compactSearch && searchExpanded
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [batchOpen, setBatchOpen] = useState(false)
  const projectsTableRowCap = useResponsiveRowCap(PROJECTS_TABLE_ROW_CAP_BY_BREAKPOINT)

  const [isAddOpen, setIsAddOpen] = useState(false)
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null)

  // Columns Hook
  const {
    enabledCols,
    colOrder,
    sortCol,
    sortDir,
    draggedCol,
    showColPicker,
    setShowColPicker,
    toggleProjectCol,
    handleSort,
    handleDragStart,
    handleDragOver,
    handleDrop,
    handleDragEnd,
  } = useProjectColumns()

  const {
    data: { projects: data },
    isLoading,
    refetch: refetchProjects,
  } = useCachedMultiList({
    namespace: "pm-projects",
    lists: {
      projects: { fetch: fetchProjectsForPage },
    },
    loadingKey: "projects",
    staleMs: 60_000,
    refetchIntervalMs: 50_000,
    refetchOnVisibility: true,
    backgroundRefetchKeys: ["projects"],
    initialData: { projects: [] },
  })

  // Mutations Hook
  const {
    archiveProject,
    deleteProject,
    handleExportProjects,
    saveProject,
  } = useProjectMutations({
    data,
    refetchProjects,
    setSelected,
    user,
  })

  function closeProjectModal() {
    setIsAddOpen(false)
    setEditingProjectId(null)
  }

  function openAddProjectModal() {
    setEditingProjectId(null)
    setIsAddOpen(true)
  }

  function openEditProject(id: string) {
    setEditingProjectId(id)
    setIsAddOpen(true)
  }

  const projectList = useMemo(() => {
    const privilegedRoles = new Set(["owner", "superadmin", "admin"])
    if (privilegedRoles.has(normalizedRole)) return data
    if (!currentMemberId) return data
    return data.filter((p: Project) => p.memberIds.includes(currentMemberId))
  }, [data, normalizedRole, currentMemberId])

  const tabProjects = useMemo(() => projectList.filter((p) => p.status === tab), [projectList, tab])

  const searchFiltered = useMemo(() => {
    const q = search.toLowerCase()
    return tabProjects.filter((p) => {
      const name = p.name.toLowerCase()
      const teams = (p.teams || []).join(" ").toLowerCase()
      return name.includes(q) || teams.includes(q)
    })
  }, [tabProjects, search])

  const counts = useMemo(() => ({
    active: projectList.filter((p) => p.status === "active").length,
    archived: projectList.filter((p) => p.status === "archived").length,
  }), [projectList])

  const selectedInView = searchFiltered.filter((p) => selected.has(p.id)).length

  const projectsEmptyContent = (
    <>
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.06, duration: 0.2 }}
        className={cn(
          "mb-2 flex h-10 w-10 items-center justify-center rounded-full",
          isDark ? "bg-[#191f31]" : "bg-slate-100",
        )}
      >
        <FolderOpen className={cn("h-5 w-5", isDark ? "text-[#3d4a3d]" : "text-slate-300")} />
      </motion.div>
      <p className={cn("text-sm", isDark ? "text-[#bccbb9]" : "text-slate-500")}>
        {search ? `No ${tab} projects matching "${search}"` : `No ${tab} projects yet`}
      </p>
      {!search && tab === "active" ? (
        <button
          type="button"
          onClick={openAddProjectModal}
          className={cn("mt-2 text-sm font-medium hover:underline", isDark ? "text-[#4be277]" : "text-blue-500")}
        >
          + Add project
        </button>
      ) : null}
    </>
  )

  return (
    <motion.div className="flex h-full min-h-0 flex-col overflow-hidden">
      <motion.div className="flex min-h-0 flex-1 flex-col px-4 pb-4 pt-2" {...toolbarEnter}>
        {isLoading ? (
          <motion.div
            className="flex min-h-0 flex-1 flex-col"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.2 }}
          >
            <ProjectsSkeleton isDark={isDark} rowCount={projectsTableRowCap} fillHeight />
          </motion.div>
        ) : (
          <>
            <motion.div ref={toolbarRef} className="mb-3 flex shrink-0 flex-col gap-2">
              <div className="flex min-w-0 items-center justify-between gap-2">
                <div className="flex min-w-0 flex-1 items-center gap-2 overflow-hidden sm:gap-3">
                  {(["active", "archived"] as const).map((statusTab) => {
                    const tabLabel = statusTab.charAt(0).toUpperCase() + statusTab.slice(1)
                    return (
                      <IconTooltip key={statusTab} text={tabLabel} isDark={isDark}>
                        <button
                          type="button"
                          onClick={() => {
                            setTab(statusTab)
                            setSelected(new Set())
                            setSearch("")
                            setSearchExpanded(false)
                          }}
                          aria-label={tabLabel}
                          className={cn(
                            "flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-2 text-sm font-semibold transition-colors",
                            tab === statusTab ? t.tabActive : t.tabInactive,
                          )}
                        >
                          {statusTab === "active" ? (
                            <>
                              <FolderOpen className="h-4 w-4 shrink-0" />
                              <span className="hidden sm:inline">Active</span>
                            </>
                          ) : (
                            <>
                              <FolderArchive className="h-4 w-4 shrink-0" />
                              <span className="hidden sm:inline">Archived</span>
                            </>
                          )}
                          <span
                            className={cn(
                              "inline-flex min-w-7 justify-center rounded-full px-2 py-0.5 text-xs tabular-nums",
                              t.tabBadge,
                            )}
                          >
                            {counts[statusTab]}
                          </span>
                        </button>
                      </IconTooltip>
                    )
                  })}
                  {!compactSearch ? (
                    <PageSearchInput
                      value={search}
                      onChange={setSearch}
                      placeholder="Search projects..."
                      theme={searchTheme}
                      className="w-56 shrink-0 sm:w-64"
                    />
                  ) : null}
                </div>

                <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
                  {compactSearch ? (
                    <PageSearchToggleButton
                      active={searchExpanded}
                      hasQuery={hasSearchQuery}
                      onClick={() => setSearchExpanded((open) => !open)}
                      isDark={isDark}
                    />
                  ) : null}
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setShowColPicker((v) => !v)}
                      className={cn(
                        "flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium shadow-sm transition-colors",
                        isDark
                          ? "border-[#3d4a3d]/40 bg-[#191f31] text-[#bccbb9] hover:bg-[#2e3447]"
                          : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50",
                      )}
                    >
                      <Table2 className="h-4 w-4" />
                      <span className="hidden sm:inline">Columns</span>
                    </button>
                    {showColPicker && (
                      <>
                        <div className="fixed inset-0" onClick={() => setShowColPicker(false)} />
                        <div className={cn("absolute right-0 top-full z-20 mt-1 w-48 rounded-xl border py-2 shadow-xl", t.dropdown)}>
                          <div className={cn("px-3 py-1.5 text-xs font-semibold uppercase tracking-wider", t.dropdownHeader)}>
                            Show columns
                          </div>
                          {ALL_PROJECT_COLS.map((col) => (
                            <button
                              key={col.key}
                              type="button"
                              onClick={() => toggleProjectCol(col.key)}
                              className={cn(
                                "flex w-full items-center justify-between px-3 py-2 text-sm transition-colors",
                                enabledCols.has(col.key)
                                  ? isDark
                                    ? "text-[#dce1fb] hover:bg-[#2e3447]"
                                    : "text-slate-800 hover:bg-slate-50"
                                  : isDark
                                    ? "text-[#bccbb9] hover:bg-[#2e3447]"
                                    : "text-slate-400 hover:bg-slate-50",
                              )}
                            >
                              {col.label}
                              {enabledCols.has(col.key) && (
                                <Check className={cn("h-3.5 w-3.5", isDark ? "text-[#4be277]" : "text-blue-500")} />
                              )}
                            </button>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setBatchOpen((v) => !v)}
                      disabled={selectedInView === 0}
                      className={cn(
                        "flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors",
                        selectedInView > 0
                          ? isDark
                            ? "border-[#3d4a3d]/40 bg-[#191f31] text-[#dce1fb] hover:bg-[#2e3447]"
                            : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                          : isDark
                            ? "cursor-not-allowed border-[#3d4a3d]/20 bg-[#151b2d] text-[#3d4a3d]"
                            : "cursor-not-allowed border-slate-100 bg-slate-50 text-slate-300",
                      )}
                    >
                      <span className="hidden md:inline">Batch actions</span>
                      <ChevronDown className="h-4 w-4" />
                    </button>
                    <AnimatePresence>
                      {batchOpen && selectedInView > 0 ? (
                        <>
                          <div className="fixed inset-0 z-10" onClick={() => setBatchOpen(false)} />
                          <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: -4 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: -4 }}
                            transition={{ duration: 0.12 }}
                            className={cn("absolute left-0 top-10 z-20 w-44 rounded-xl border py-1 shadow-lg", t.dropdown)}
                          >
                            {BATCH_ACTIONS.map((action) => (
                              <button
                                key={action}
                                type="button"
                                onClick={() => setBatchOpen(false)}
                                className={cn(
                                  "w-full px-3 py-2 text-left text-xs transition-colors",
                                  action.includes("Delete") ? t.menuItemDanger : t.dropdownItem,
                                )}
                              >
                                {action}
                              </button>
                            ))}
                          </motion.div>
                        </>
                      ) : null}
                    </AnimatePresence>
                  </div>

                  <button
                    type="button"
                    onClick={() => void handleExportProjects(searchFiltered, tab, search)}
                    aria-label="Export projects"
                    title="Export projects"
                    className={cn(
                      "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border transition-colors",
                      isDark
                        ? "border-[#3d4a3d]/40 bg-[#191f31] text-[#bccbb9] hover:bg-[#2e3447]"
                        : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50",
                    )}
                  >
                    <Upload className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={openAddProjectModal}
                    className={cn("flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition-colors sm:px-4", t.btnPrimary)}
                  >
                    <Plus className="h-4 w-4" />
                    <span className="hidden sm:inline">Add project</span>
                  </button>
                </div>
              </div>

              {showCompactSearchRow ? (
                <div className="flex min-w-0 items-center gap-2">
                  <PageSearchInput
                    value={search}
                    onChange={setSearch}
                    placeholder="Search projects..."
                    theme={searchTheme}
                    className="min-w-0 flex-1 sm:max-w-md"
                    autoFocus={searchExpanded}
                  />
                  <PageSearchDismissButton
                    onClick={() => setSearchExpanded(false)}
                    isDark={isDark}
                  />
                </div>
              ) : null}
            </motion.div>
            <div className="flex min-h-0 flex-1 flex-col">
              <ProjectsTab
                projects={tabProjects}
                search={search}
                enabledCols={enabledCols}
                selected={selected}
                setSelected={setSelected}
                sortCol={sortCol}
                sortDir={sortDir}
                onSort={handleSort}
                colOrder={colOrder}
                draggedCol={draggedCol}
                onDragStart={handleDragStart}
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                onDragEnd={handleDragEnd}
                onEdit={openEditProject}
                onArchive={archiveProject}
                onDelete={deleteProject}
                isDark={isDark}
                emptyContent={projectsEmptyContent}
              />
            </div>
          </>
        )}
      </motion.div>

      <AnimatePresence>
        {isAddOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 sm:p-6"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) closeProjectModal()
            }}
          >
            <ProjectModal
              projectId={editingProjectId}
              user={user}
              onClose={closeProjectModal}
              onSave={saveProject}
            />
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
