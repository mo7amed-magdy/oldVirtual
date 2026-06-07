"use client"

import { useMemo, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { FolderOpen } from "lucide-react"
import { cn } from "@/lib/utils"
import {
  fetchEnrichedProjects,
  type EnrichedProjectListContext,
} from "@/lib/api"
import { LIST_REFETCH_INTERVAL_MS } from "@/lib/config/firestore-throttle"
import { useAuth } from "@/components/providers/auth-context"
import { normalizeMemberRole } from "@/lib/auth/member-role-access"
import { usePageSearch } from "@/components/layout"
import { useTheme } from "@/components/providers/theme-context"
import { dark, light } from "@/constants/ui/people"
import { PROJECTS_TABLE_ROW_CAP_BY_BREAKPOINT } from "@/constants/projects/projects-table"
import { useResponsiveRowCap } from "@/components/people/shared/hooks/use-responsive-row-cap"
import { useResponsivePageSearch } from "@/components/people/shared/ui/responsive-page-search"
import { useCachedMultiList } from "@/components/people/shared/hooks"
import { toolbarEnter } from "../lib/motion"
import { ProjectsSkeleton } from "../skeletons"
import { ProjectsTab } from "../tables/projects-tab"
import type { ProjectListItem as Project } from "../types/list"

// Custom hooks, components & modal
import { useProjectColumns } from "../hooks/use-project-columns"
import { useProjectMutations } from "../hooks/use-project-mutations"
import { ProjectModal } from "../modals/project-modal"
import { ProjectsToolbar } from "../components/projects-toolbar"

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
    refetchIntervalMs: LIST_REFETCH_INTERVAL_MS,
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
            <ProjectsToolbar
              tab={tab}
              setTab={setTab}
              setSelected={setSelected}
              setSearch={setSearch}
              search={search}
              compactSearch={compactSearch}
              searchExpanded={searchExpanded}
              setSearchExpanded={setSearchExpanded}
              searchTheme={searchTheme}
              isDark={isDark}
              counts={counts}
              showColPicker={showColPicker}
              setShowColPicker={setShowColPicker}
              toggleProjectCol={toggleProjectCol}
              enabledCols={enabledCols}
              selectedInView={selectedInView}
              batchOpen={batchOpen}
              setBatchOpen={setBatchOpen}
              handleExportProjects={handleExportProjects}
              searchFiltered={searchFiltered}
              openAddProjectModal={openAddProjectModal}
              showCompactSearchRow={showCompactSearchRow}
              toolbarRef={toolbarRef}
              t={t}
            />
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
