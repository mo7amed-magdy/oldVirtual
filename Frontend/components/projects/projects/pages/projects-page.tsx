"use client"

import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  Upload,
  Plus,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Users,
  FolderOpen,
  FolderArchive,
  Info,
  X,
  Table2,
  Check,
} from "lucide-react"
import { cn } from "@/lib/utils"
import {
  archiveProject as archiveProjectApi,
  createProjectWithDetails,
  deleteProject as deleteProjectApi,
  fetchEnrichedProjects,
  fetchProjectForEdit,
  getProjectFormConfig,
  getProjectTeams,
  updateProjectWithDetails,
  type ProjectTeamOption,
  type CreateProjectFormPayload,
  type EnrichedProjectListContext,
  type ProjectFormConfig,
  type ProjectFormTab,
} from "@/lib/api"
import type { Team } from "@/lib/api/teams"
import { useAuth } from "@/components/providers/auth-context"
import { normalizeMemberRole } from "@/lib/auth/member-role-access"
import { usePageSearch } from "@/components/layout/page-search-context"
import { useTheme } from "@/components/providers/theme-context"
import { dark, light } from "@/constants/ui/people"
import {
  ALL_PROJECT_COLS,
  DEFAULT_ENABLED_PROJECT_COLS,
  DEFAULT_PROJECT_COL_ORDER,
} from "@/constants/projects/projects-table"
import { PROJECTS_TABLE_ROW_CAP_BY_BREAKPOINT } from "@/constants/projects/projects-table"
import { useResponsiveRowCap } from "@/components/people/shared/hooks/use-responsive-row-cap"
import {
  PageSearchDismissButton,
  PageSearchInput,
  PageSearchToggleButton,
  useResponsivePageSearch,
} from "@/components/people/shared/ui/responsive-page-search"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { useCachedMultiList } from "@/components/people/shared/hooks"
import {
  FORM_GRID,
  FORM_STACK,
  FORM_SCROLL_HIDDEN,
  useClientFormTheme,
} from "../../shared/form-styles"
import { DatePickerField, FormField, IconTooltip, SelectField, Toggle } from "../../shared/primitives"
import { AddProjectDynamicFields } from "../components/add-project-dynamic-fields"
import { ProjectNamesPreviewButton } from "../components/project-names-preview-button"
import { fetchUserTeams } from "../lib/fetch-user-teams"
import { rowTransition, toolbarEnter } from "../lib/motion"
import { ProjectModalSkeleton, ProjectsSkeleton } from "../skeletons"
import { ProjectsTab } from "../tables/projects-tab"
import type { ProjectListItem as Project } from "../types/list"

const MODAL_BODY_CLASS = cn("min-h-0 flex-1 px-5 py-5", FORM_SCROLL_HIDDEN)

interface AddProjectFormState {
  projectNames: string
  billable: boolean
  disableActivity: boolean
  allowProjectTracking: boolean
  disableIdleTime: boolean
  clientId: string
  teams: string[]
  managers: string[]
  users: string[]
  viewers: string[]
  members: string[]
  memberLimit: string
  hasBudget: boolean
  budgetType: string
  budgetBasedOn: string
  budgetResets: string
  budgetNotifyAt: string
  budgetWhoToNotify: string
  budgetStopTimersAt: string
  budgetStartDate: string
  budgetIncludeNonBillable: boolean
  budgetNotifyMembers: boolean
  memberLimitNotifyAt: string
  memberLimitNotifyMembers: boolean
  memberLimitMembers: string[]
  memberLimitType: string
  memberLimitBasedOn: string
  memberLimitResets: string
  memberLimitStartDate: string
  includeNonBillableTime: boolean
  budgetSpent: number
  budgetTotal: string
}

const BATCH_ACTIONS = ["Archive selected", "Delete selected", "Export selected", "Set member limit"]
const PROJECT_COLOR_POOL = ["#6366f1", "#22c55e", "#f59e0b", "#ec4899", "#14b8a6", "#8b5cf6", "#0ea5e9"]
const DEFAULT_ADD_PROJECT_TABS: ProjectFormTab[] = [
  { key: "general", label: "GENERAL" },
  { key: "members", label: "MEMBERS" },
  { key: "budget", label: "BUDGET & LIMITS" },
  { key: "teams", label: "TEAMS" },
]
type AddProjectTab = string
type BudgetLimitsTab = "project-budget" | "member-limits"

function createDefaultAddForm(): AddProjectFormState {
  return {
    projectNames: "",
    billable: true,
    disableActivity: false,
    allowProjectTracking: true,
    disableIdleTime: false,
    clientId: "",
    teams: [],
    managers: [],
    users: [],
    viewers: [],
    members: [],
    memberLimit: "",
    hasBudget: true,
    budgetType: "",
    budgetBasedOn: "",
    budgetResets: "Never",
    budgetNotifyAt: "",
    budgetWhoToNotify: "",
    budgetStopTimersAt: "",
    budgetStartDate: "",
    budgetIncludeNonBillable: true,
    budgetNotifyMembers: false,
    memberLimitNotifyAt: "80",
    memberLimitNotifyMembers: true,
    memberLimitMembers: [],
    memberLimitType: "",
    memberLimitBasedOn: "",
    memberLimitResets: "Never",
    memberLimitStartDate: "",
    includeNonBillableTime: true,
    budgetSpent: 0,
    budgetTotal: "5000",
  }
}

function toSelectOptions(items: string[], placeholder = "Select") {
  return [{ value: "", label: placeholder }, ...items.map((item) => ({ value: item, label: item }))]
}

function ProjectModalSelect({
  value,
  onChange,
  options,
  placeholder = "Select",
}: {
  value: string
  onChange: (value: string) => void
  options: string[]
  placeholder?: string
}) {
  return <SelectField value={value} onChange={onChange} options={toSelectOptions(options, placeholder)} />
}

function SettingToggleRow({
  checked,
  onChange,
  label,
}: {
  checked: boolean
  onChange: (next: boolean) => void
  label: ReactNode
}) {
  const theme = useClientFormTheme()
  return (
    <div className="flex items-center justify-between gap-3">
      <span className={cn("inline-flex items-center gap-1 text-sm", theme.bodyText)}>{label}</span>
      <Toggle checked={checked} onChange={() => onChange(!checked)} />
    </div>
  )
}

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

function formStateToPayload(
  addForm: AddProjectFormState,
  name: string,
): CreateProjectFormPayload {
  return {
    name,
    billable: addForm.billable,
    disableActivity: addForm.disableActivity,
    allowProjectTracking: addForm.allowProjectTracking,
    disableIdleTime: addForm.disableIdleTime,
    clientId: addForm.clientId,
    teamIds: addForm.teams,
    managerIds: addForm.managers,
    userIds: addForm.users,
    viewerIds: addForm.viewers,
    memberIds: addForm.members,
    memberLimitMemberIds: addForm.memberLimitMembers,
    hasBudget: addForm.hasBudget,
    budgetType: addForm.budgetType,
    budgetBasedOn: addForm.budgetBasedOn,
    budgetTotal: addForm.budgetTotal,
    budgetResets: addForm.budgetResets,
    budgetNotifyAt: addForm.budgetNotifyAt,
    budgetWhoToNotify: addForm.budgetWhoToNotify,
    budgetStopTimersAt: addForm.budgetStopTimersAt,
    budgetStartDate: addForm.budgetStartDate,
    budgetIncludeNonBillable: addForm.budgetIncludeNonBillable,
    budgetNotifyMembers: addForm.budgetNotifyMembers,
    memberLimitType: addForm.memberLimitType,
    memberLimitBasedOn: addForm.memberLimitBasedOn,
    memberLimitResets: addForm.memberLimitResets,
    memberLimitStartDate: addForm.memberLimitStartDate,
    memberLimitNotifyAt: addForm.memberLimitNotifyAt,
    memberLimitNotifyMembers: addForm.memberLimitNotifyMembers,
    memberLimitMembers: addForm.memberLimit,
    budgetSpent: addForm.budgetSpent,
  }
}

export function ProjectsPage() {
  const { isDark } = useTheme()
  const t = isDark ? dark : light
  const formTheme = useClientFormTheme()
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
  const [enabledCols, setEnabledCols] = useState<Set<string>>(() => new Set(DEFAULT_ENABLED_PROJECT_COLS))
  const [colOrder, setColOrder] = useState<string[]>([...DEFAULT_PROJECT_COL_ORDER])
  const [sortCol, setSortCol] = useState<string | null>(null)
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc")
  const [draggedCol, setDraggedCol] = useState<string | null>(null)
  const [showColPicker, setShowColPicker] = useState(false)
  const projectsTableRowCap = useResponsiveRowCap(PROJECTS_TABLE_ROW_CAP_BY_BREAKPOINT)

  function toggleProjectCol(key: string) {
    setEnabledCols((prev) => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }

  function handleSort(col: string) {
    if (sortCol === col) setSortDir(sortDir === "asc" ? "desc" : "asc")
    else {
      setSortCol(col)
      setSortDir("asc")
    }
  }

  function handleDragStart(col: string) {
    setDraggedCol(col)
  }

  function handleDragOver(e: React.DragEvent, _col: string) {
    e.preventDefault()
  }

  function handleDrop(col: string) {
    if (!draggedCol || draggedCol === col) return
    const newOrder = [...colOrder]
    const draggedIdx = newOrder.indexOf(draggedCol)
    const targetIdx = newOrder.indexOf(col)
    newOrder.splice(draggedIdx, 1)
    newOrder.splice(targetIdx, 0, draggedCol)
    setColOrder(newOrder)
    setDraggedCol(null)
  }

  function handleDragEnd() {
    setDraggedCol(null)
  }

  const {
    data: { projects: data },
    setData: setProjectsListData,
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

  const setData = (value: Project[] | ((prev: Project[]) => Project[])): void => {
    setProjectsListData("projects", value)
  }

  const [isAddOpen, setIsAddOpen] = useState(false)
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null)
  const [editingBudgetId, setEditingBudgetId] = useState<string | undefined>(undefined)
  const [editFormLoading, setEditFormLoading] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const isEditMode = editingProjectId !== null
  const [availableTeams, setAvailableTeams] = useState<Team[]>([])
  const [linkedTeamOptions, setLinkedTeamOptions] = useState<ProjectTeamOption[]>([])
  const [teamsLoading, setTeamsLoading] = useState(false)
  const [teamsLoadError, setTeamsLoadError] = useState<string | null>(null)
  const [formConfig, setFormConfig] = useState<ProjectFormConfig | null>(null)
  const [formConfigLoading, setFormConfigLoading] = useState(false)
  const [formConfigError, setFormConfigError] = useState<string | null>(null)
  const [addProjectTab, setAddProjectTab] = useState<AddProjectTab>("general")
  const [budgetLimitsTab, setBudgetLimitsTab] = useState<BudgetLimitsTab>("project-budget")
  const [addForm, setAddForm] = useState<AddProjectFormState>(createDefaultAddForm)

  function closeProjectModal() {
    setIsAddOpen(false)
    setEditingProjectId(null)
    setEditingBudgetId(undefined)
    setSubmitError(null)
    setEditFormLoading(false)
    setLinkedTeamOptions([])
  }

  function openAddProjectModal() {
    setEditingProjectId(null)
    setEditingBudgetId(undefined)
    setLinkedTeamOptions([])
    setAddForm(createDefaultAddForm())
    setAddProjectTab("general")
    setBudgetLimitsTab("project-budget")
    setSubmitError(null)
    setIsAddOpen(true)
  }

  async function openEditProject(id: string) {
    setEditingProjectId(id)
    setEditingBudgetId(undefined)
    setIsAddOpen(true)
    setEditFormLoading(true)
    setSubmitError(null)
    setAddProjectTab("general")
    setBudgetLimitsTab("project-budget")
    try {
      const [loaded, linkedTeams] = await Promise.all([
        fetchProjectForEdit(id),
        getProjectTeams(id),
      ])
      setLinkedTeamOptions(linkedTeams)
      const { budgetId, ...payload } = loaded
      setEditingBudgetId(budgetId)
      setAddForm({
        projectNames: payload.name,
        billable: payload.billable,
        disableActivity: payload.disableActivity,
        allowProjectTracking: payload.allowProjectTracking,
        disableIdleTime: payload.disableIdleTime,
        clientId: payload.clientId,
        teams: payload.teamIds,
        managers: payload.managerIds,
        users: payload.userIds,
        viewers: payload.viewerIds,
        members: payload.memberIds,
        memberLimit: payload.memberLimitMembers ?? "",
        memberLimitMembers: payload.memberLimitMemberIds,
        hasBudget: payload.hasBudget,
        budgetType: payload.budgetType,
        budgetBasedOn: payload.budgetBasedOn,
        budgetResets: payload.budgetResets,
        budgetNotifyAt: payload.budgetNotifyAt,
        budgetWhoToNotify: payload.budgetWhoToNotify,
        budgetStopTimersAt: payload.budgetStopTimersAt,
        budgetStartDate: payload.budgetStartDate,
        budgetIncludeNonBillable: payload.budgetIncludeNonBillable,
        budgetNotifyMembers: payload.budgetNotifyMembers,
        memberLimitNotifyAt: payload.memberLimitNotifyAt,
        memberLimitNotifyMembers: payload.memberLimitNotifyMembers,
        memberLimitType: payload.memberLimitType,
        memberLimitBasedOn: payload.memberLimitBasedOn,
        memberLimitResets: payload.memberLimitResets,
        memberLimitStartDate: payload.memberLimitStartDate,
        includeNonBillableTime: payload.budgetIncludeNonBillable,
        budgetSpent: payload.budgetSpent,
        budgetTotal: payload.budgetTotal,
      })
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Failed to load project")
      closeProjectModal()
    } finally {
      setEditFormLoading(false)
    }
  }

  const addProjectTabs = formConfig?.tabs ?? DEFAULT_ADD_PROJECT_TABS
  const modalContentLoading = editFormLoading || formConfigLoading

  const teamPickerOptions = useMemo((): Team[] => {
    const map = new Map<string, Team>()
    for (const team of availableTeams) map.set(team.id, team)
    for (const team of linkedTeamOptions) {
      if (!map.has(team.id)) {
        map.set(team.id, { id: team.id, name: team.name, schedule_weekly_report: false })
      }
    }
    for (const teamId of addForm.teams) {
      if (!map.has(teamId)) {
        map.set(teamId, { id: teamId, name: teamId, schedule_weekly_report: false })
      }
    }
    return [...map.values()].sort((a, b) => a.name.localeCompare(b.name))
  }, [availableTeams, linkedTeamOptions, addForm.teams])

  useEffect(() => {
    if (!isAddOpen) return
    let cancelled = false
    setFormConfigLoading(true)
    setFormConfigError(null)
    getProjectFormConfig()
      .then((config) => {
        if (!cancelled) setFormConfig(config)
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setFormConfig(null)
          setFormConfigError(err instanceof Error ? err.message : "Failed to load form fields")
        }
      })
      .finally(() => {
        if (!cancelled) setFormConfigLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [isAddOpen])

  useEffect(() => {
    if (!isAddOpen) return
    let cancelled = false
    setTeamsLoading(true)
    setTeamsLoadError(null)
    fetchUserTeams(user?.uid, user?.email ?? undefined)
      .then((teams) => {
        if (!cancelled) setAvailableTeams(teams)
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setAvailableTeams([])
          setTeamsLoadError(err instanceof Error ? err.message : "Failed to load teams")
        }
      })
      .finally(() => {
        if (!cancelled) setTeamsLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [isAddOpen, user?.uid, user?.email])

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

  async function archiveProject(id: string) {
    const project = data.find((p) => p.id === id)
    if (!project) return
    const nextArchived = project.status === "active"
    try {
      await archiveProjectApi(id, nextArchived, user?.uid)
      await refetchProjects()
      setSelected((prev) => {
        const s = new Set(prev)
        s.delete(id)
        return s
      })
    } catch (err) {
      console.error(err)
    }
  }

  async function deleteProject(id: string) {
    try {
      await deleteProjectApi(id)
      await refetchProjects()
      setSelected((prev) => {
        const s = new Set(prev)
        s.delete(id)
        return s
      })
    } catch (err) {
      console.error(err)
    }
  }

  async function handleExportProjects() {
    const ExcelJS = await import("exceljs")
    const workbook = new ExcelJS.Workbook()
    const worksheet = workbook.addWorksheet("Projects")
    
    // Add headers
    worksheet.columns = [
      { header: "Name", key: "name", width: 20 },
      { header: "Status", key: "status", width: 15 },
      { header: "Teams", key: "teams", width: 25 },
      { header: "Members", key: "members", width: 15 },
      { header: "Member Limit", key: "memberLimit", width: 15 },
      { header: "To-dos Done", key: "todosDone", width: 15 },
      { header: "To-dos Total", key: "todosTotal", width: 15 },
      { header: "Budget Spent", key: "budgetSpent", width: 15 },
      { header: "Budget Total", key: "budgetTotal", width: 15 },
    ]
    
    // Add data rows
    const rows = searchFiltered.map((p) => ({
      name: p.name,
      status: p.status,
      teams: p.teams.join(", "),
      members: p.members,
      memberLimit: p.memberLimit ?? "—",
      todosDone: p.todos.done,
      todosTotal: p.todos.total,
      budgetSpent: p.budget ? `${p.budget.currency}${p.budget.spent}` : "—",
      budgetTotal: p.budget?.total ? `${p.budget.currency}${p.budget.total}` : "—",
    }))
    
    rows.forEach(row => worksheet.addRow(row))
    
    // Add metadata at the end
    worksheet.addRow({})
    worksheet.addRow(["Tab", tab])
    worksheet.addRow(["Search", search || "—"])
    worksheet.addRow(["Exported At", new Date().toLocaleString()])
    
    const buffer = await workbook.xlsx.writeBuffer()
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `projects-${tab}.xlsx`
    a.click()
    URL.revokeObjectURL(url)
  }

  function parseProjectNamesFromInput(raw: string): string[] {
    const seen = new Set<string>()
    const names: string[] = []
    for (const line of raw.split("\n")) {
      const name = line.trim()
      if (!name) continue
      const key = name.toLowerCase()
      if (seen.has(key)) continue
      seen.add(key)
      names.push(name)
    }
    return names
  }

  async function handleSubmitProjectForm(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const projectNames = parseProjectNamesFromInput(addForm.projectNames)
    if (projectNames.length === 0) return
    setIsSubmitting(true)
    setSubmitError(null)
    const actor = { firebaseUid: user?.uid, email: user?.email ?? undefined }
    try {
      if (editingProjectId) {
        await updateProjectWithDetails(
          editingProjectId,
          formStateToPayload(addForm, projectNames[0]!),
          actor,
          { budgetId: editingBudgetId },
        )
      } else {
        for (const name of projectNames) {
          await createProjectWithDetails(formStateToPayload(addForm, name), actor)
        }
      }
      await refetchProjects()
      closeProjectModal()
      setAddForm(createDefaultAddForm())
      setAddProjectTab("general")
      setBudgetLimitsTab("project-budget")
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : editingProjectId
            ? "Failed to update project"
            : "Failed to create project",
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  const previewProjectNames = useMemo(
    () => parseProjectNamesFromInput(addForm.projectNames),
    [addForm.projectNames],
  )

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
                  onClick={() => void handleExportProjects()}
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
        {isAddOpen ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className={cn("fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6", formTheme.modal.overlay)}
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) closeProjectModal()
            }}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 8 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 8 }}
              transition={{ duration: 0.18 }}
              className={cn(
                "flex h-[min(680px,calc(100vh-2rem))] w-full max-w-3xl flex-col overflow-hidden rounded-2xl shadow-2xl",
                formTheme.modal.panel,
              )}
              onClick={(e) => e.stopPropagation()}
            >
              <form onSubmit={handleSubmitProjectForm} className="flex min-h-0 flex-1 flex-col">
                <div className={cn("flex shrink-0 items-center justify-between border-b px-5 py-4", formTheme.modal.headerBorder)}>
                  <div>
                    <h2 className={cn("text-lg font-bold", formTheme.modal.title)}>
                      {isEditMode ? "Edit project" : "New project"}
                    </h2>
                    <p className={cn("mt-0.5 text-sm", formTheme.modal.subtitle)}>
                      {isEditMode
                        ? "Update project settings, members, and budget"
                        : "Add one or more projects — enter each name on a new line"}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={closeProjectModal}
                    className={cn(
                      "rounded-lg p-2 transition-colors",
                      formTheme.isDark ? "hover:bg-[#2e3447]" : "hover:bg-slate-100",
                    )}
                  >
                    <X className={cn("h-5 w-5", formTheme.isDark ? "text-[#bccbb9]" : "text-slate-400")} />
                  </button>
                </div>

                <div className={cn("flex shrink-0 gap-1 overflow-x-auto border-b px-5", formTheme.modal.headerBorder)}>
                  {addProjectTabs.map((item) => (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => setAddProjectTab(item.key)}
                      className={cn(
                        "whitespace-nowrap border-b-2 px-3 py-3 text-xs font-semibold transition-colors",
                        addProjectTab === item.key ? formTheme.tab.active : formTheme.tab.inactive,
                      )}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                <div className={MODAL_BODY_CLASS}>
                  {modalContentLoading ? (
                    <ProjectModalSkeleton
                      isDark={formTheme.isDark}
                      activeTab={addProjectTab}
                      budgetSubTab={budgetLimitsTab}
                    />
                  ) : formConfigError ? (
                    <p className="text-sm text-red-500">{formConfigError}</p>
                  ) : null}

                  {!modalContentLoading && !formConfigError && addProjectTab === "general" ? (
                    <div className={FORM_STACK}>
                      <FormField
                        label={isEditMode ? "Project name" : "Project names"}
                        required
                        hint={
                          isEditMode
                            ? undefined
                            : "Create multiple projects by adding each name on a separate line"
                        }
                      >
                        {isEditMode ? (
                          <input
                            required
                            value={addForm.projectNames}
                            onChange={(e) => setAddForm((p) => ({ ...p, projectNames: e.target.value }))}
                            placeholder="Project name"
                            className={formTheme.control}
                          />
                        ) : (
                          <>
                            <textarea
                              required
                              value={addForm.projectNames}
                              onChange={(e) => setAddForm((p) => ({ ...p, projectNames: e.target.value }))}
                              rows={3}
                              placeholder="Add project names separated by new lines"
                              className={formTheme.textarea}
                            />
                            {previewProjectNames.length > 0 ? (
                              <div className="mt-2 flex justify-end">
                                <ProjectNamesPreviewButton names={previewProjectNames} />
                              </div>
                            ) : null}
                          </>
                        )}
                      </FormField>

                      <div className={cn("space-y-3 rounded-xl border p-3", formTheme.card)}>
                        <SettingToggleRow
                          checked={addForm.billable}
                          onChange={(next) => setAddForm((p) => ({ ...p, billable: next }))}
                          label="Billable"
                        />
                        <SettingToggleRow
                          checked={addForm.disableActivity}
                          onChange={(next) => setAddForm((p) => ({ ...p, disableActivity: next }))}
                          label={
                            <>
                              Disable activity
                              <Info className={cn("h-3.5 w-3.5", formTheme.isDark ? "text-[#bccbb9]" : "text-slate-400")} />
                            </>
                          }
                        />
                        <SettingToggleRow
                          checked={addForm.allowProjectTracking}
                          onChange={(next) => setAddForm((p) => ({ ...p, allowProjectTracking: next }))}
                          label={
                            <>
                              Allow project tracking
                              <Info className={cn("h-3.5 w-3.5", formTheme.isDark ? "text-[#bccbb9]" : "text-slate-400")} />
                            </>
                          }
                        />
                        <SettingToggleRow
                          checked={addForm.disableIdleTime}
                          onChange={(next) => setAddForm((p) => ({ ...p, disableIdleTime: next }))}
                          label={
                            <>
                              Disable idle time
                              <Info className={cn("h-3.5 w-3.5", formTheme.isDark ? "text-[#bccbb9]" : "text-slate-400")} />
                            </>
                          }
                        />
                      </div>

                      {formConfig ? (
                        <AddProjectDynamicFields
                          fields={formConfig.fields}
                          tab="general"
                          values={addForm}
                          onChange={(key, value) => setAddForm((p) => ({ ...p, [key]: value }))}
                          clientOptions={formConfig.options.clients}
                          memberOptions={formConfig.options.members}
                          availableTeams={teamPickerOptions}
                          teamsLoading={teamsLoading}
                          teamsLoadError={teamsLoadError}
                        />
                      ) : null}
                    </div>
                  ) : null}

                  {!modalContentLoading && !formConfigError && addProjectTab === "members" && formConfig ? (
                    <AddProjectDynamicFields
                      fields={formConfig.fields}
                      tab="members"
                      values={addForm}
                      onChange={(key, value) => setAddForm((p) => ({ ...p, [key]: value }))}
                      clientOptions={formConfig.options.clients}
                      memberOptions={formConfig.options.members}
                      availableTeams={teamPickerOptions}
                      teamsLoading={teamsLoading}
                      teamsLoadError={teamsLoadError}
                    />
                  ) : null}

                  {!modalContentLoading && !formConfigError && addProjectTab === "budget" ? (
                    <div className={FORM_STACK}>
                      <div
                        className={cn(
                          "flex w-full max-w-md rounded-full p-0.5 text-sm font-medium",
                          formTheme.isDark ? "bg-[#191f31]" : "bg-slate-100",
                        )}
                      >
                        {(["project-budget", "member-limits"] as const).map((key) => (
                          <button
                            key={key}
                            type="button"
                            onClick={() => setBudgetLimitsTab(key)}
                            className={cn(
                              "flex-1 rounded-full px-3 py-2 text-center transition-colors",
                              budgetLimitsTab === key
                                ? formTheme.isDark
                                  ? "bg-[#2e3447] text-[#dce1fb] shadow-sm"
                                  : "bg-white text-slate-800 shadow-sm"
                                : formTheme.mutedText,
                            )}
                          >
                            {key === "project-budget" ? "Project budget" : "Member limits"}
                          </button>
                        ))}
                      </div>

                      {budgetLimitsTab === "project-budget" ? (
                        <div className={FORM_STACK}>
                          <div className={FORM_GRID}>
                            <FormField label="Type" required>
                              <ProjectModalSelect
                                value={addForm.budgetType}
                                onChange={(value) => setAddForm((p) => ({ ...p, budgetType: value }))}
                                placeholder="Select a type"
                                options={["Total cost", "Hours limit", "Amount limit"]}
                              />
                            </FormField>
                            <FormField label="Based on" required>
                              <ProjectModalSelect
                                value={addForm.budgetBasedOn}
                                onChange={(value) => setAddForm((p) => ({ ...p, budgetBasedOn: value }))}
                                placeholder="Select a rate"
                                options={["Bill rate", "Pay rate"]}
                              />
                            </FormField>
                            <FormField label="Cost" required className="sm:col-span-2">
                              <div className="relative">
                                <span
                                  className={cn(
                                    "absolute left-3 top-1/2 -translate-y-1/2 text-sm",
                                    formTheme.isDark ? "text-[#bccbb9]" : "text-slate-400",
                                  )}
                                >
                                  $
                                </span>
                                <input
                                  type="number"
                                  min={0}
                                  value={addForm.budgetTotal}
                                  onChange={(e) => setAddForm((p) => ({ ...p, budgetTotal: e.target.value }))}
                                  className={cn(formTheme.control, "pl-7")}
                                />
                              </div>
                            </FormField>
                          </div>

                          <SettingToggleRow
                            checked={addForm.budgetNotifyMembers}
                            onChange={(next) => setAddForm((p) => ({ ...p, budgetNotifyMembers: next }))}
                            label={
                              <>
                                Notify project members
                                <Info className={cn("h-3.5 w-3.5", formTheme.isDark ? "text-[#bccbb9]" : "text-slate-400")} />
                              </>
                            }
                          />

                          <div className={FORM_GRID}>
                            <FormField label="Notify at">
                              <div className="relative">
                                <input
                                  value={addForm.budgetNotifyAt}
                                  onChange={(e) => setAddForm((p) => ({ ...p, budgetNotifyAt: e.target.value }))}
                                  className={cn(formTheme.control, "pr-20")}
                                />
                                <span
                                  className={cn(
                                    "absolute right-3 top-1/2 -translate-y-1/2 text-xs",
                                    formTheme.isDark ? "text-[#bccbb9]" : "text-slate-400",
                                  )}
                                >
                                  % budget
                                </span>
                              </div>
                            </FormField>
                            <FormField label="Who to notify">
                              <ProjectModalSelect
                                value={addForm.budgetWhoToNotify}
                                onChange={(value) => setAddForm((p) => ({ ...p, budgetWhoToNotify: value }))}
                                placeholder="Select"
                                options={["Org management", "All members"]}
                              />
                            </FormField>
                          </div>

                          <SettingToggleRow
                            checked={addForm.hasBudget}
                            onChange={(next) => setAddForm((p) => ({ ...p, hasBudget: next }))}
                            label="Stop timers when budget is reached"
                          />

                          <FormField label="Stop timers at" className="max-w-xs">
                            <div className="relative">
                              <input
                                value={addForm.budgetStopTimersAt}
                                onChange={(e) => setAddForm((p) => ({ ...p, budgetStopTimersAt: e.target.value }))}
                                className={cn(formTheme.control, "pr-20")}
                              />
                              <span
                                className={cn(
                                  "absolute right-3 top-1/2 -translate-y-1/2 text-xs",
                                  formTheme.isDark ? "text-[#bccbb9]" : "text-slate-400",
                                )}
                              >
                                % budget
                              </span>
                            </div>
                          </FormField>

                          <div className={FORM_GRID}>
                            <FormField label="Resets" required>
                              <ProjectModalSelect
                                value={addForm.budgetResets}
                                onChange={(value) => setAddForm((p) => ({ ...p, budgetResets: value }))}
                                options={["Never", "Weekly", "Monthly"]}
                              />
                            </FormField>
                            <FormField label="Start date">
                              <DatePickerField
                                value={addForm.budgetStartDate}
                                onChange={(date) => setAddForm((p) => ({ ...p, budgetStartDate: date }))}
                                placeholder="Select date"
                              />
                            </FormField>
                          </div>

                          <SettingToggleRow
                            checked={addForm.budgetIncludeNonBillable}
                            onChange={(next) => setAddForm((p) => ({ ...p, budgetIncludeNonBillable: next }))}
                            label="Include non-billable time"
                          />
                        </div>
                      ) : (
                        <div className={FORM_STACK}>
                          <p className={formTheme.mutedText}>
                            Member limits aim to stop time tracking at the set amount. While uncommon,
                            technical factors such as network connectivity may occasionally cause a slight overrun.
                          </p>

                          <FormField label="Notify at" className="max-w-xs">
                            <div className="relative">
                              <input
                                value={addForm.memberLimitNotifyAt}
                                onChange={(e) => setAddForm((p) => ({ ...p, memberLimitNotifyAt: e.target.value }))}
                                className={cn(formTheme.control, "pr-16")}
                              />
                              <span
                                className={cn(
                                  "absolute right-3 top-1/2 -translate-y-1/2 text-xs",
                                  formTheme.isDark ? "text-[#bccbb9]" : "text-slate-400",
                                )}
                              >
                                % limit
                              </span>
                            </div>
                          </FormField>

                          <SettingToggleRow
                            checked={addForm.memberLimitNotifyMembers}
                            onChange={(next) => setAddForm((p) => ({ ...p, memberLimitNotifyMembers: next }))}
                            label="Notify project members"
                          />

                          {formConfig ? (
                            <AddProjectDynamicFields
                              fields={formConfig.fields}
                              tab="budget"
                              budgetSubTab="member-limits"
                              values={addForm}
                              onChange={(key, value) => setAddForm((p) => ({ ...p, [key]: value }))}
                              clientOptions={formConfig.options.clients}
                              memberOptions={formConfig.options.members}
                              availableTeams={teamPickerOptions}
                              teamsLoading={teamsLoading}
                              teamsLoadError={teamsLoadError}
                            />
                          ) : null}

                          <div className={cn("rounded-xl border p-4", formTheme.card)}>
                            <div className={FORM_GRID}>
                              <FormField label="Type" required>
                                <ProjectModalSelect
                                  value={addForm.memberLimitType}
                                  onChange={(value) => setAddForm((p) => ({ ...p, memberLimitType: value }))}
                                  placeholder="Select a type"
                                  options={["Total cost", "Hours limit", "Amount limit"]}
                                />
                              </FormField>
                              <FormField label="Based on" required>
                                <ProjectModalSelect
                                  value={addForm.memberLimitBasedOn}
                                  onChange={(value) => setAddForm((p) => ({ ...p, memberLimitBasedOn: value }))}
                                  placeholder="Select a rate"
                                  options={["Bill rate", "Pay rate"]}
                                />
                              </FormField>
                              <FormField label="Cost" required className="sm:col-span-2">
                                <div className="relative">
                                  <span
                                    className={cn(
                                      "absolute left-3 top-1/2 -translate-y-1/2 text-sm",
                                      formTheme.isDark ? "text-[#bccbb9]" : "text-slate-400",
                                    )}
                                  >
                                    $
                                  </span>
                                  <input
                                    type="number"
                                    min={0}
                                    value={addForm.budgetSpent}
                                    onChange={(e) =>
                                      setAddForm((p) => ({ ...p, budgetSpent: Number(e.target.value) }))
                                    }
                                    className={cn(formTheme.control, "pl-7")}
                                  />
                                </div>
                              </FormField>
                              <FormField label="Resets" required>
                                <ProjectModalSelect
                                  value={addForm.memberLimitResets}
                                  onChange={(value) => setAddForm((p) => ({ ...p, memberLimitResets: value }))}
                                  options={["Never", "Weekly", "Monthly"]}
                                />
                              </FormField>
                              <FormField label="Start date">
                                <DatePickerField
                                  value={addForm.memberLimitStartDate}
                                  onChange={(date) => setAddForm((p) => ({ ...p, memberLimitStartDate: date }))}
                                  placeholder="Select date"
                                />
                              </FormField>
                            </div>
                          </div>

                          <button
                            type="button"
                            className={cn("text-sm font-medium hover:underline", formTheme.accent.link)}
                          >
                            + Add member limit
                          </button>
                        </div>
                      )}
                    </div>
                  ) : null}

                  {!modalContentLoading && !formConfigError && addProjectTab === "teams" && formConfig ? (
                    <AddProjectDynamicFields
                      fields={formConfig.fields}
                      tab="teams"
                      values={addForm}
                      onChange={(key, value) => setAddForm((p) => ({ ...p, [key]: value }))}
                      clientOptions={formConfig.options.clients}
                      memberOptions={formConfig.options.members}
                      availableTeams={teamPickerOptions}
                      teamsLoading={teamsLoading}
                      teamsLoadError={teamsLoadError}
                    />
                  ) : null}
                </div>

                {submitError ? (
                  <div
                    className={cn(
                      "mx-5 mb-2 rounded-lg border px-3 py-2 text-sm",
                      formTheme.isDark
                        ? "border-red-500/30 bg-red-500/10 text-red-300"
                        : "border-red-200 bg-red-50 text-red-800",
                    )}
                  >
                    {submitError}
                  </div>
                ) : null}
                <div
                  className={cn(
                    "flex shrink-0 items-center justify-between border-t px-5 py-4",
                    formTheme.footer.border,
                    formTheme.modal.footerBg,
                  )}
                >
                  <div className="flex gap-1">
                    {addProjectTabs.map((item) => (
                      <div
                        key={item.key}
                        className={cn(
                          "h-1.5 w-1.5 rounded-full transition-colors",
                          addProjectTab === item.key ? formTheme.accent.dot : formTheme.footer.dotInactive,
                        )}
                      />
                    ))}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={closeProjectModal}
                      disabled={isSubmitting || modalContentLoading}
                      className={cn(
                        "rounded-lg px-4 py-2 text-sm font-medium transition-colors disabled:opacity-50",
                        formTheme.footer.cancel,
                      )}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmitting || modalContentLoading}
                      className={cn(
                        "rounded-lg px-4 py-2 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50",
                        formTheme.accent.primarySolid,
                      )}
                    >
                      {isSubmitting ? "Saving…" : isEditMode ? "Save changes" : "Save"}
                    </button>
                  </div>
                </div>
              </form>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </motion.div>
  )
}

