"use client"

import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  Search,
  Upload,
  Plus,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Users,
  User,
  CheckSquare,
  DollarSign,
  UserCog,
  MoreHorizontal,
  Archive,
  Pencil,
  Trash2,
  Copy,
  FolderOpen,
  FolderArchive,
  Info,
  X,
} from "lucide-react"
import { cn } from "@/lib/utils"
import {
  archiveProject as archiveProjectApi,
  createProjectWithDetails,
  deleteProject as deleteProjectApi,
  fetchEnrichedProjects,
  type CreateProjectFormPayload,
  type EnrichedProjectListContext,
} from "@/lib/api"
import type { Team } from "@/lib/api/teams"
import { useAuth } from "@/components/Desktop-APP/auth-context"
import { useTheme } from "@/components/Desktop-APP/theme-context"
import { dark, light } from "@/constants/ui/people"
import { PEOPLE_TABLE_ROWS_PER_PAGE } from "@/components/Desktop-APP/people/shared/constants"
import { useCachedMultiList, usePaginatedTable } from "@/components/Desktop-APP/people/shared/hooks"
import {
  PeopleTableScroll,
  TablePagination,
  peopleTableCellClass,
  peopleTableRowStyle,
} from "@/components/Desktop-APP/people/shared/ui"
import { FORM_SCROLL_HIDDEN } from "../../shared/form-styles"
import { DatePickerField, MultiSelectField, SelectField } from "../../shared/primitives"
import { ProjectNamesPreviewButton } from "../components/project-names-preview-button"
import { fetchUserTeams } from "../lib/fetch-user-teams"
import { rowTransition, slideUp, toolbarEnter } from "../lib/motion"
import { ProjectsSkeleton } from "../skeletons"

const MODAL_SCROLL_HIDDEN = cn("min-h-0 flex-1 px-7 py-6", FORM_SCROLL_HIDDEN)

interface Project {
  id: string
  name: string
  color: string
  status: "active" | "archived"
  teams: string[]
  members: number
  memberLimit: number | null
  todos: { done: number; total: number }
  budget: { spent: number; total: number | null; currency: string } | null
}

interface AddProjectFormState {
  projectNames: string
  billable: boolean
  disableActivity: boolean
  allowProjectTracking: boolean
  disableIdleTime: boolean
  client: string
  teams: string[]
  managers: string
  users: string
  viewers: string
  members: number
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
  memberLimitMembers: string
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
const ADD_PROJECT_TABS = ["general", "members", "budget", "teams"] as const
type AddProjectTab = (typeof ADD_PROJECT_TABS)[number]
type BudgetLimitsTab = "project-budget" | "member-limits"

function formatBudget(n: number) {
  if (n >= 1000) return `$${(n / 1000).toFixed(1)}k`
  return `$${n}`
}

function BudgetBar({ spent, total }: { spent: number; total: number }) {
  const pct = Math.min(Math.round((spent / total) * 100), 100)
  const color = pct >= 90 ? "bg-red-400" : pct >= 70 ? "bg-amber-400" : "bg-emerald-400"
  return (
    <div className="flex items-center gap-2">
      <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden">
        <div className={cn("h-full rounded-full", color)} style={{ width: `${pct}%` }} />
      </div>
      <span className="text-xs text-slate-500">{formatBudget(spent)}<span className="text-slate-300">/{formatBudget(total)}</span></span>
    </div>
  )
}

function TodoProgress({ done, total, isDark }: { done: number; total: number; isDark: boolean }) {
  const pct = total === 0 ? 0 : Math.round((done / total) * 100)
  const all = pct === 100
  return (
    <div className="flex items-center gap-2">
      <span
        className={cn(
          "text-xs font-medium",
          all ? (isDark ? "text-[#4be277]" : "text-emerald-600") : isDark ? "text-[#dce1fb]" : "text-slate-600",
        )}
      >
        {done}
        <span className={cn("font-normal", isDark ? "text-[#3d4a3d]" : "text-slate-300")}>/{total}</span>
      </span>
      {all ? (
        <span
          className={cn(
            "rounded-full px-1.5 py-0.5 text-[10px] font-medium",
            isDark ? "bg-[#4be277]/15 text-[#4be277]" : "bg-emerald-50 text-emerald-600",
          )}
        >
          Done
        </span>
      ) : null}
    </div>
  )
}

function MemberLimit({ members, limit, isDark }: { members: number; limit: number | null; isDark: boolean }) {
  if (limit === null) return <span className={cn("text-xs", isDark ? "text-[#3d4a3d]" : "text-slate-400")}>—</span>
  const atLimit = members >= limit
  return (
    <span className={cn("text-xs font-medium", atLimit ? "text-red-500" : isDark ? "text-[#dce1fb]" : "text-slate-600")}>
      {members}
      <span className={isDark ? "text-[#3d4a3d]" : "text-slate-300"}>/{limit}</span>
    </span>
  )
}

function TeamBadge({ name, isDark }: { name: string; isDark: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium",
        isDark ? "bg-[#2e3447] text-[#bccbb9]" : "bg-slate-100 text-slate-500",
      )}
    >
      {name}
    </span>
  )
}

function ModalLabel({
  children,
  required,
  withInfo,
}: {
  children: string
  required?: boolean
  withInfo?: boolean
}) {
  return (
    <span className="mb-1.5 inline-flex items-center gap-1 text-[12px] font-semibold uppercase tracking-wide text-slate-500">
      {children}{required ? "*" : ""}
      {withInfo ? <Info className="h-3.5 w-3.5 text-slate-400" /> : null}
    </span>
  )
}

function ModalTextInput({
  value,
  onChange,
  placeholder,
  className,
}: {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  className?: string
}) {
  return (
    <input
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className={cn(
        "w-full rounded-md border border-slate-300 bg-white px-4 py-2.5 text-base text-slate-800 placeholder:text-slate-400 focus:border-[#2CA3EA] focus:outline-none",
        className
      )}
    />
  )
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

function ProjectModalDateField({
  label,
  withInfo,
  value,
  onChange,
}: {
  label: string
  withInfo?: boolean
  value: string
  onChange: (date: string) => void
}) {
  return (
    <div className="min-w-0">
      <ModalLabel withInfo={withInfo}>{label}</ModalLabel>
      <DatePickerField value={value} onChange={onChange} placeholder="Select date" />
    </div>
  )
}

function ToggleSwitch({
  checked,
  onChange,
  disabled,
}: {
  checked: boolean
  onChange: (next: boolean) => void
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative inline-flex h-5 w-8 items-center rounded-full transition-colors",
        checked ? "bg-[#39A4E8]" : "bg-slate-300",
        disabled && "cursor-not-allowed opacity-60"
      )}
      aria-pressed={checked}
    >
      <span
        className={cn(
          "inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform",
          checked ? "translate-x-4" : "translate-x-0.5"
        )}
      />
    </button>
  )
}

function ModalBudgetToggleRow({
  checked,
  onChange,
  children,
}: {
  checked: boolean
  onChange: (next: boolean) => void
  children: ReactNode
}) {
  return (
    <div className="flex items-center gap-3 text-sm text-slate-700">
      <ToggleSwitch checked={checked} onChange={onChange} />
      {children}
    </div>
  )
}

function RowMenu({
  project,
  onArchive,
  onDelete,
  isDark,
}: {
  project: Project
  onArchive: () => void
  onDelete: () => void
  isDark: boolean
}) {
  const t = isDark ? dark : light
  const [open, setOpen] = useState(false)
  const items = [
    { icon: <Pencil className="w-3.5 h-3.5" />, label: "Edit", action: () => setOpen(false) },
    { icon: <Copy className="w-3.5 h-3.5" />, label: "Duplicate", action: () => setOpen(false) },
    { icon: <Archive className="w-3.5 h-3.5" />, label: project.status === "active" ? "Archive" : "Unarchive", action: () => { onArchive(); setOpen(false) } },
    { icon: <Trash2 className="w-3.5 h-3.5" />, label: "Delete", action: () => { onDelete(); setOpen(false) }, danger: true },
  ]
  return (
    <div className="relative">
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation()
          setOpen((v) => !v)
        }}
        className={cn(
          "rounded-lg p-1.5 opacity-0 transition-all group-hover:opacity-100",
          isDark ? "hover:bg-[#2e3447]" : "hover:bg-slate-100",
        )}
      >
        <MoreHorizontal className={cn("h-4 w-4", isDark ? "text-[#bccbb9]" : "text-slate-400")} />
      </button>
      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: -4 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -4 }}
              transition={{ duration: 0.12 }}
              className={cn("absolute right-0 top-8 z-20 w-40 rounded-xl border py-1 shadow-lg", t.menuBg)}
            >
              {items.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    item.action()
                  }}
                  className={cn(
                    "flex w-full items-center gap-2.5 px-3 py-2 text-left text-xs transition-colors",
                    item.danger ? t.menuItemDanger : t.menuItem,
                  )}
                >
                  {item.icon}
                  {item.label}
                </button>
              ))}
            </motion.div>
          </>
        )}
      </AnimatePresence>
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
    clientName: addForm.client,
    teamIds: addForm.teams,
    managersNotes: addForm.managers,
    usersNotes: addForm.users,
    viewersNotes: addForm.viewers,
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
    memberLimitMembers: addForm.memberLimitMembers,
    budgetSpent: addForm.budgetSpent,
  }
}

export function ProjectsPage() {
  const { isDark } = useTheme()
  const t = isDark ? dark : light
  const { user } = useAuth()
  const [tab, setTab] = useState<"active" | "archived">("active")
  const [search, setSearch] = useState("")
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [batchOpen, setBatchOpen] = useState(false)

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
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [availableTeams, setAvailableTeams] = useState<Team[]>([])
  const [teamsLoading, setTeamsLoading] = useState(false)
  const [teamsLoadError, setTeamsLoadError] = useState<string | null>(null)
  const [addProjectTab, setAddProjectTab] = useState<AddProjectTab>("general")
  const [budgetLimitsTab, setBudgetLimitsTab] = useState<BudgetLimitsTab>("project-budget")
  const [addForm, setAddForm] = useState<AddProjectFormState>({
    projectNames: "",
    billable: true,
    disableActivity: false,
    allowProjectTracking: true,
    disableIdleTime: false,
    client: "",
    teams: [],
    managers: "",
    users: "",
    viewers: "",
    members: 1,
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
    memberLimitMembers: "",
    memberLimitType: "",
    memberLimitBasedOn: "",
    memberLimitResets: "Never",
    memberLimitStartDate: "",
    includeNonBillableTime: true,
    budgetSpent: 0,
    budgetTotal: "5000",
  })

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

  const filtered = useMemo(() => {
    return data.filter(
      (p) => p.status === tab && p.name.toLowerCase().includes(search.toLowerCase())
    )
  }, [data, tab, search])

  const counts = useMemo(() => ({
    active: data.filter((p) => p.status === "active").length,
    archived: data.filter((p) => p.status === "archived").length,
  }), [data])

  const allSelected = filtered.length > 0 && filtered.every((p) => selected.has(p.id))

  function toggleAll() {
    if (allSelected) {
      setSelected((prev) => { const s = new Set(prev); filtered.forEach((p) => s.delete(p.id)); return s })
    } else {
      setSelected((prev) => { const s = new Set(prev); filtered.forEach((p) => s.add(p.id)); return s })
    }
  }

  function toggleOne(id: string) {
    setSelected((prev) => { const s = new Set(prev); s.has(id) ? s.delete(id) : s.add(id); return s })
  }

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
    const rows = filtered.map((p) => ({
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

  async function handleSubmitAddProject(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const projectNames = parseProjectNamesFromInput(addForm.projectNames)
    if (projectNames.length === 0) return
    setIsSubmitting(true)
    setSubmitError(null)
    try {
      for (const name of projectNames) {
        await createProjectWithDetails(formStateToPayload(addForm, name), user?.uid)
      }
      await refetchProjects()
      setIsAddOpen(false)
      setAddProjectTab("general")
      setBudgetLimitsTab("project-budget")
      setAddForm({
        projectNames: "",
        billable: true,
        disableActivity: false,
        allowProjectTracking: true,
        disableIdleTime: false,
        client: "",
        teams: [],
        managers: "",
        users: "",
        viewers: "",
        members: 1,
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
        memberLimitMembers: "",
        memberLimitType: "",
        memberLimitBasedOn: "",
        memberLimitResets: "Never",
        memberLimitStartDate: "",
        includeNonBillableTime: true,
        budgetSpent: 0,
        budgetTotal: "5000",
      })
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Failed to create project")
    } finally {
      setIsSubmitting(false)
    }
  }

  const previewProjectNames = useMemo(
    () => parseProjectNamesFromInput(addForm.projectNames),
    [addForm.projectNames],
  )

  const selectedInView = filtered.filter((p) => selected.has(p.id)).length

  const { currentPage, setCurrentPage, totalPages, visibleRows: paginatedProjects, fillsRemaining } =
    usePaginatedTable(filtered, PEOPLE_TABLE_ROWS_PER_PAGE)

  const tableContentKey = `${tab}-${search}-${currentPage}`
  const checkboxClass = cn(
    "h-4 w-4 cursor-pointer rounded border",
    isDark ? "border-[#3d4a3d]/60 accent-[#4be277]" : "border-slate-300 accent-blue-500",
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
            <ProjectsSkeleton isDark={isDark} rowCount={PEOPLE_TABLE_ROWS_PER_PAGE} fillHeight />
          </motion.div>
        ) : (
          <>
            <div className="mb-3 flex shrink-0 flex-wrap items-center justify-between gap-3">
              <div className="flex min-w-0 flex-1 flex-wrap items-center gap-3">
                {(["active", "archived"] as const).map((statusTab) => (
                  <button
                    key={statusTab}
                    type="button"
                    onClick={() => {
                      setTab(statusTab)
                      setSelected(new Set())
                      setSearch("")
                    }}
                    className={cn(
                      "flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors",
                      tab === statusTab ? t.tabActive : t.tabInactive,
                    )}
                  >
                    {statusTab === "active" ? (
                      <FolderOpen className="h-4 w-4" />
                    ) : (
                      <FolderArchive className="h-4 w-4" />
                    )}
                    {statusTab.charAt(0).toUpperCase() + statusTab.slice(1)}
                    <motion.span
                      key={`${statusTab}-${counts[statusTab]}`}
                      initial={{ scale: 0.85, opacity: 0.6 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ type: "spring", stiffness: 400, damping: 22 }}
                      className={cn("ml-1 rounded-full px-2 py-0.5 text-xs", t.tabBadge)}
                    >
                      {counts[statusTab]}
                    </motion.span>
                  </button>
                ))}
                <div className={cn("relative max-w-md min-w-[12rem] flex-1 rounded-lg border", t.searchWrap)}>
                  <Search className={cn("absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2", t.searchIcon)} />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search projects..."
                    className={cn("w-full bg-transparent py-2 pl-10 pr-4 text-sm focus:outline-none", t.searchInput)}
                  />
                </div>
              </div>

              <motion.div className="flex flex-wrap items-center gap-2" layout>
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
                    Batch actions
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
                <span className={cn("text-xs", t.tableCellMuted)}>
                  <span className={cn("font-semibold", selectedInView > 0 ? t.tableCell : t.tableCellMuted)}>
                    {selectedInView}
                  </span>
                  /{filtered.length} selected
                </span>
                <button
                  type="button"
                  onClick={() => void handleExportProjects()}
                  className={cn("flex items-center gap-2 px-3 py-2 text-sm font-medium transition-colors", t.btnSecondary)}
                >
                  <Upload className="h-4 w-4" />
                  Export projects
                </button>
                <button
                  type="button"
                  onClick={() => setIsAddOpen(true)}
                  className={cn("flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors", t.btnPrimary)}
                >
                  <Plus className="h-4 w-4" />
                  Add project
                </button>
              </motion.div>
            </div>

            <div className="flex min-h-0 flex-1 flex-col">
              <motion.div
                className={cn(
                  "flex min-h-0 flex-col overflow-hidden rounded-lg border",
                  fillsRemaining && "flex-1",
                  t.tableBorder,
                  t.tableBg,
                )}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.15 }}
              >
                <AnimatePresence mode="wait">
                  {filtered.length === 0 ? (
                    <motion.div
                      key={`empty-${tab}-${search}`}
                      {...slideUp}
                      className="flex flex-1 flex-col items-center justify-center px-4 py-16"
                    >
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
                        <motion.button
                          type="button"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: 0.12 }}
                          onClick={() => setIsAddOpen(true)}
                          className={cn("mt-2 text-sm font-medium hover:underline", isDark ? "text-[#4be277]" : "text-blue-500")}
                        >
                          + Add project
                        </motion.button>
                      ) : null}
                    </motion.div>
                  ) : (
                    <motion.div
                      key={tableContentKey}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.15 }}
                      className={cn("flex min-h-0 flex-col", fillsRemaining && "flex-1")}
                    >
                      <PeopleTableScroll fillsRemaining={fillsRemaining} visibleRowCount={paginatedProjects.length}>
                        {(rowH) => (
                          <table className="w-full">
                            <thead className={cn("border-b", t.tableBorder)}>
                              <tr className={t.tableHeader}>
                                <th className="w-10 px-4 py-3">
                                  <input type="checkbox" checked={allSelected} onChange={toggleAll} className={checkboxClass} />
                                </th>
                                {[
                                  { label: "Name", icon: <FolderOpen className="h-3.5 w-3.5" /> },
                                  { label: "Teams", icon: <Users className="h-3.5 w-3.5" /> },
                                  { label: "Members", icon: <User className="h-3.5 w-3.5" /> },
                                  { label: "To-dos", icon: <CheckSquare className="h-3.5 w-3.5" /> },
                                  { label: "Budget", icon: <DollarSign className="h-3.5 w-3.5" /> },
                                  { label: "Member limits", icon: <UserCog className="h-3.5 w-3.5" /> },
                                ].map((col) => (
                                  <th key={col.label} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider">
                                    <motion.div
                                      className="flex items-center gap-1.5"
                                      initial={{ opacity: 0, y: -4 }}
                                      animate={{ opacity: 1, y: 0 }}
                                      transition={{ duration: 0.15 }}
                                    >
                                      <span className={isDark ? "text-[#3d4a3d]" : "text-slate-300"}>{col.icon}</span>
                                      {col.label}
                                    </motion.div>
                                  </th>
                                ))}
                                <th className="w-10 px-2" />
                              </tr>
                            </thead>
                            <tbody className={cn("divide-y", t.tableBorder)}>
                              <AnimatePresence initial={false}>
                                {paginatedProjects.map((project, index) => (
                                  <motion.tr
                                    key={project.id}
                                    layout
                                    initial={{ opacity: 0, y: 8 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, x: -12 }}
                                    transition={rowTransition(index)}
                                    style={peopleTableRowStyle(rowH)}
                                    className={cn(
                                      "group transition-colors",
                                      t.tableRowHover,
                                      selected.has(project.id) && (isDark ? "bg-[#4be277]/10" : "bg-blue-50/80"),
                                    )}
                                  >
                                    <td className={peopleTableCellClass("px-4", rowH)}>
                                      <input
                                        type="checkbox"
                                        checked={selected.has(project.id)}
                                        onChange={() => toggleOne(project.id)}
                                        className={checkboxClass}
                                      />
                                    </td>
                                    <td className={peopleTableCellClass("px-4", rowH)}>
                                      <motion.div layout className="flex items-center gap-3">
                                        <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: project.color }} />
                                        <span className={cn("text-sm font-semibold", t.tableCell)}>{project.name}</span>
                                      </motion.div>
                                    </td>
                                    <td className={peopleTableCellClass("px-4", rowH)}>
                                      <div className="flex flex-wrap gap-1">
                                        {project.teams.map((team) => (
                                          <TeamBadge key={team} name={team} isDark={isDark} />
                                        ))}
                                      </div>
                                    </td>
                                    <td className={peopleTableCellClass("px-4", rowH)}>
                                      <motion.div layout className="flex items-center gap-1.5">
                                        <User className={cn("h-3.5 w-3.5", isDark ? "text-[#3d4a3d]" : "text-slate-300")} />
                                        <span className={cn("text-sm", t.tableCell)}>{project.members}</span>
                                      </motion.div>
                                    </td>
                                    <td className={peopleTableCellClass("px-4", rowH)}>
                                      <TodoProgress done={project.todos.done} total={project.todos.total} isDark={isDark} />
                                    </td>
                                    <td className={peopleTableCellClass("px-4", rowH)}>
                                      {project.budget ? (
                                        project.budget.total ? (
                                          <BudgetBar spent={project.budget.spent} total={project.budget.total} />
                                        ) : (
                                          <span className={cn("text-xs", t.tableCellMuted)}>
                                            {formatBudget(project.budget.spent)}
                                          </span>
                                        )
                                      ) : (
                                        <span className={cn("text-xs", isDark ? "text-[#3d4a3d]" : "text-slate-300")}>—</span>
                                      )}
                                    </td>
                                    <td className={peopleTableCellClass("px-4", rowH)}>
                                      <MemberLimit members={project.members} limit={project.memberLimit} isDark={isDark} />
                                    </td>
                                    <td className={peopleTableCellClass("px-2", rowH)}>
                                      <RowMenu
                                        project={project}
                                        onArchive={() => archiveProject(project.id)}
                                        onDelete={() => deleteProject(project.id)}
                                        isDark={isDark}
                                      />
                                    </td>
                                  </motion.tr>
                                ))}
                              </AnimatePresence>
                            </tbody>
                          </table>
                        )}
                      </PeopleTableScroll>
                    </motion.div>
                  )}
                </AnimatePresence>

                <AnimatePresence>
                  {filtered.length > 0 ? (
                    <motion.div
                      key="pagination"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.15 }}
                    >
                      <TablePagination
                        currentPage={currentPage}
                        totalPages={totalPages}
                        totalItems={filtered.length}
                        rowsPerPage={PEOPLE_TABLE_ROWS_PER_PAGE}
                        onPageChange={setCurrentPage}
                        isDark={isDark}
                        borderClassName={t.tableBorder}
                      />
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </motion.div>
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
            className="fixed inset-0 z-100 flex items-center justify-center bg-black/40 p-4"
          >
            <motion.div
              initial={{ y: 14, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 14, opacity: 0 }}
              className="flex h-[min(680px,calc(100vh-2rem))] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl"
            >
              <form onSubmit={handleSubmitAddProject} className="flex min-h-0 flex-1 flex-col">
                <div className="shrink-0 flex items-center justify-between px-7 pb-3 pt-6">
                  <h3 className="text-2xl font-semibold leading-none text-slate-800">New project</h3>
                  <button type="button" onClick={() => setIsAddOpen(false)} className="text-slate-300 hover:text-slate-500">
                    <X className="h-6 w-6" />
                  </button>
                </div>

                <div className="shrink-0 border-b border-slate-200 px-7">
                  <div className="flex items-center gap-6 text-sm font-medium text-slate-500">
                    {ADD_PROJECT_TABS.map((item) => {
                      const label =
                        item === "general"
                          ? "GENERAL"
                          : item === "members"
                            ? "MEMBERS"
                            : item === "budget"
                              ? "BUDGET & LIMITS"
                              : "TEAMS"
                      return (
                        <button
                          key={item}
                          type="button"
                          onClick={() => setAddProjectTab(item)}
                          className={cn(
                            "border-b-2 pb-3 pt-1 transition-colors",
                            addProjectTab === item
                              ? "border-[#2CA3EA] text-[#2CA3EA]"
                              : "border-transparent text-slate-500 hover:text-slate-700"
                          )}
                        >
                          {label}
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div className={MODAL_SCROLL_HIDDEN}>
                  {addProjectTab === "general" ? (
                    <div className="space-y-5">
                      <label className="block">
                        <ModalLabel required>Project names</ModalLabel>
                        <textarea
                          required
                          value={addForm.projectNames}
                          onChange={(e) => setAddForm((p) => ({ ...p, projectNames: e.target.value }))}
                          rows={3}
                          placeholder="Add project names separated by new lines"
                          className="w-full resize-none rounded-md border border-slate-300 px-4 py-3 text-base text-slate-800 placeholder:text-slate-400 focus:border-[#2CA3EA] focus:outline-none scrollbar-hide [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
                        />
                        <motion.div className="mt-1.5 flex flex-wrap items-start justify-between gap-2">
                          <p className="text-xs text-slate-500">
                            Create multiple projects by adding project names on separate lines.
                          </p>
                          <ProjectNamesPreviewButton names={previewProjectNames} />
                        </motion.div>
                      </label>

                      <div className="space-y-4">
                        <div className="flex items-center gap-3 text-base text-slate-700">
                          <ToggleSwitch checked={addForm.billable} onChange={(next) => setAddForm((p) => ({ ...p, billable: next }))} />
                          <span>Billable</span>
                        </div>
                        <div className="flex items-center gap-3 text-base text-slate-700">
                          <ToggleSwitch checked={addForm.disableActivity} onChange={(next) => setAddForm((p) => ({ ...p, disableActivity: next }))} />
                          <span className="inline-flex items-center gap-1">Disable activity <Info className="h-4 w-4 text-slate-400" /></span>
                        </div>
                        <div className="flex items-center gap-3 text-base text-slate-700">
                          <ToggleSwitch checked={addForm.allowProjectTracking} onChange={(next) => setAddForm((p) => ({ ...p, allowProjectTracking: next }))} />
                          <span className="inline-flex items-center gap-1">Allow project tracking <Info className="h-4 w-4 text-slate-400" /></span>
                        </div>
                        <div className="flex items-center gap-3 text-base text-slate-700">
                          <ToggleSwitch checked={addForm.disableIdleTime} onChange={(next) => setAddForm((p) => ({ ...p, disableIdleTime: next }))} />
                          <span className="inline-flex items-center gap-1">Disable idle time <Info className="h-4 w-4 text-slate-400" /></span>
                        </div>
                      </div>

                      <label className="block">
                        <ModalLabel>Client</ModalLabel>
                        <ModalTextInput value={addForm.client} onChange={(value) => setAddForm((p) => ({ ...p, client: value }))} placeholder="Select a client" />
                      </label>
                    </div>
                  ) : null}

                  {addProjectTab === "members" ? (
                    <div className="space-y-5">
                      <label className="block">
                        <ModalLabel>Managers</ModalLabel>
                        <p className="mb-1 text-base text-slate-500">Oversees and manages the project</p>
                        <ModalTextInput value={addForm.managers} onChange={(value) => setAddForm((p) => ({ ...p, managers: value }))} placeholder="Select members" />
                      </label>
                      <label className="block">
                        <ModalLabel withInfo>Users</ModalLabel>
                        <p className="mb-1 text-base text-slate-500">Works on the project, will not see other users (most common)</p>
                        <ModalTextInput value={addForm.users} onChange={(value) => setAddForm((p) => ({ ...p, users: value }))} placeholder="Select members" />
                      </label>
                      <label className="block">
                        <ModalLabel>Viewers</ModalLabel>
                        <p className="mb-1 text-base text-slate-500">Can view team reports for this project</p>
                        <ModalTextInput value={addForm.viewers} onChange={(value) => setAddForm((p) => ({ ...p, viewers: value }))} placeholder="Select members" />
                      </label>
                    </div>
                  ) : null}

                  {addProjectTab === "budget" ? (
                    <div className="space-y-4">
                      <div className="flex justify-center">
                      <div className="inline-flex w-full max-w-sm rounded-full bg-slate-100 p-0.5 text-sm">
                        <button
                          type="button"
                          onClick={() => setBudgetLimitsTab("project-budget")}
                          className={cn(
                            "flex-1 rounded-full px-3 py-1.5 text-center transition-colors",
                            budgetLimitsTab === "project-budget" ? "bg-white shadow-sm text-slate-800" : "text-slate-600"
                          )}
                        >
                          Project budget
                        </button>
                        <button
                          type="button"
                          onClick={() => setBudgetLimitsTab("member-limits")}
                          className={cn(
                            "flex-1 rounded-full px-3 py-1.5 text-center transition-colors",
                            budgetLimitsTab === "member-limits" ? "bg-white shadow-sm text-slate-800" : "text-slate-600"
                          )}
                        >
                          Member limits
                        </button>
                      </div>
                      </div>

                      {budgetLimitsTab === "project-budget" ? (
                        <div className="space-y-4">
                          <div className="grid grid-cols-2 gap-3">
                            <label className="block min-w-0">
                              <ModalLabel required>Type</ModalLabel>
                              <ProjectModalSelect
                                value={addForm.budgetType}
                                onChange={(value) => setAddForm((p) => ({ ...p, budgetType: value }))}
                                placeholder="Select a type"
                                options={["Total cost", "Hours limit", "Amount limit"]}
                              />
                            </label>
                            <label className="block min-w-0">
                              <ModalLabel required>Based on</ModalLabel>
                              <ProjectModalSelect
                                value={addForm.budgetBasedOn}
                                onChange={(value) => setAddForm((p) => ({ ...p, budgetBasedOn: value }))}
                                placeholder="Select a rate"
                                options={["Bill rate", "Pay rate"]}
                              />
                            </label>
                            <label className="col-span-2 block min-w-0">
                              <ModalLabel required>Cost</ModalLabel>
                              <div className="flex overflow-hidden rounded-md border border-slate-300">
                                <span className="flex shrink-0 items-center border-r border-slate-300 px-3 text-sm text-slate-500">$</span>
                                <input
                                  type="number"
                                  min={0}
                                  value={addForm.budgetTotal}
                                  onChange={(e) => setAddForm((p) => ({ ...p, budgetTotal: e.target.value }))}
                                  className="min-w-0 w-full px-3 py-2 text-sm text-slate-800 focus:outline-none"
                                />
                              </div>
                            </label>
                          </div>

                          <ModalBudgetToggleRow
                            checked={addForm.budgetNotifyMembers}
                            onChange={(next) => setAddForm((p) => ({ ...p, budgetNotifyMembers: next }))}
                          >
                            <span className="inline-flex items-center gap-1">
                              Notify project members
                              <Info className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                            </span>
                          </ModalBudgetToggleRow>

                          <div className="grid grid-cols-2 gap-3">
                            <label className="block min-w-0">
                              <ModalLabel>Notify at</ModalLabel>
                              <div className="flex overflow-hidden rounded-md border border-slate-300">
                                <input
                                  value={addForm.budgetNotifyAt}
                                  onChange={(e) => setAddForm((p) => ({ ...p, budgetNotifyAt: e.target.value }))}
                                  className="min-w-0 w-full px-3 py-2 text-sm focus:outline-none"
                                />
                                <span className="shrink-0 border-l border-slate-300 px-2.5 py-2 text-xs text-slate-600">% budget</span>
                              </div>
                            </label>
                            <label className="block min-w-0">
                              <ModalLabel>Who to notify</ModalLabel>
                              <ProjectModalSelect
                                value={addForm.budgetWhoToNotify}
                                onChange={(value) => setAddForm((p) => ({ ...p, budgetWhoToNotify: value }))}
                                placeholder="Select a type"
                                options={["Org management", "All members"]}
                              />
                            </label>
                          </div>

                          <ModalBudgetToggleRow
                            checked={addForm.hasBudget}
                            onChange={(next) => setAddForm((p) => ({ ...p, hasBudget: next }))}
                          >
                            <span>Stop timers when budget is reached</span>
                          </ModalBudgetToggleRow>

                          <label className="block min-w-0">
                            <ModalLabel withInfo>Stop timers at</ModalLabel>
                            <div className="flex max-w-xs overflow-hidden rounded-md border border-slate-300">
                              <input
                                value={addForm.budgetStopTimersAt}
                                onChange={(e) => setAddForm((p) => ({ ...p, budgetStopTimersAt: e.target.value }))}
                                className="min-w-0 w-full px-3 py-2 text-sm focus:outline-none"
                              />
                              <span className="shrink-0 border-l border-slate-300 px-2.5 py-2 text-xs text-slate-600">% budget</span>
                            </div>
                          </label>

                          <div className="grid grid-cols-2 gap-3">
                            <label className="block min-w-0">
                              <ModalLabel required>Resets</ModalLabel>
                              <ProjectModalSelect
                                value={addForm.budgetResets}
                                onChange={(value) => setAddForm((p) => ({ ...p, budgetResets: value }))}
                                options={["Never", "Weekly", "Monthly"]}
                              />
                            </label>
                            <ProjectModalDateField
                              label="Start date"
                              withInfo
                              value={addForm.budgetStartDate}
                              onChange={(date) => setAddForm((p) => ({ ...p, budgetStartDate: date }))}
                            />
                          </div>

                          <ModalBudgetToggleRow
                            checked={addForm.budgetIncludeNonBillable}
                            onChange={(next) => setAddForm((p) => ({ ...p, budgetIncludeNonBillable: next }))}
                          >
                            <span>Include non-billable time</span>
                          </ModalBudgetToggleRow>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          <p className="text-sm leading-relaxed text-slate-600">
                            Member limits aim to stop time tracking at the set amount. While uncommon, technical factors such as network connectivity may occasionally cause a slight overrun.
                          </p>
                          <label className="block min-w-0 max-w-xs">
                            <ModalLabel>Notify at</ModalLabel>
                            <div className="flex overflow-hidden rounded-md border border-slate-300">
                              <input
                                value={addForm.memberLimitNotifyAt}
                                onChange={(e) => setAddForm((p) => ({ ...p, memberLimitNotifyAt: e.target.value }))}
                                className="min-w-0 w-full px-3 py-2 text-sm focus:outline-none"
                              />
                              <span className="shrink-0 border-l border-slate-300 px-2.5 py-2 text-xs text-slate-600">% limit</span>
                            </div>
                          </label>
                          <ModalBudgetToggleRow
                            checked={addForm.memberLimitNotifyMembers}
                            onChange={(next) => setAddForm((p) => ({ ...p, memberLimitNotifyMembers: next }))}
                          >
                            <span>Notify project members</span>
                          </ModalBudgetToggleRow>
                          <div className="rounded-lg border border-slate-300 p-3">
                            <label className="block">
                              <ModalLabel>Members</ModalLabel>
                              <ModalTextInput
                                value={addForm.memberLimitMembers}
                                onChange={(value) => setAddForm((p) => ({ ...p, memberLimitMembers: value }))}
                                placeholder="Select members"
                              />
                            </label>
                            <div className="mt-3 grid grid-cols-2 gap-3">
                              <label className="block min-w-0">
                                <ModalLabel required>Type</ModalLabel>
                                <ProjectModalSelect
                                  value={addForm.memberLimitType}
                                  onChange={(value) => setAddForm((p) => ({ ...p, memberLimitType: value }))}
                                  placeholder="Select a type"
                                  options={["Total cost", "Hours limit", "Amount limit"]}
                                />
                              </label>
                              <label className="block min-w-0">
                                <ModalLabel required>Based on</ModalLabel>
                                <ProjectModalSelect
                                  value={addForm.memberLimitBasedOn}
                                  onChange={(value) => setAddForm((p) => ({ ...p, memberLimitBasedOn: value }))}
                                  placeholder="Select a rate"
                                  options={["Bill rate", "Pay rate"]}
                                />
                              </label>
                              <label className="col-span-2 block min-w-0">
                                <ModalLabel required>Cost</ModalLabel>
                                <div className="flex overflow-hidden rounded-md border border-slate-300">
                                  <span className="flex shrink-0 items-center border-r border-slate-300 px-3 text-sm text-slate-500">$</span>
                                  <input
                                    type="number"
                                    min={0}
                                    value={addForm.budgetSpent}
                                    onChange={(e) => setAddForm((p) => ({ ...p, budgetSpent: Number(e.target.value) }))}
                                    className="min-w-0 w-full px-3 py-2 text-sm focus:outline-none"
                                  />
                                </div>
                              </label>
                            </div>
                            <div className="mt-3 grid grid-cols-2 gap-3">
                              <label className="block min-w-0">
                                <ModalLabel required>Resets</ModalLabel>
                                <ProjectModalSelect
                                  value={addForm.memberLimitResets}
                                  onChange={(value) => setAddForm((p) => ({ ...p, memberLimitResets: value }))}
                                  options={["Never", "Weekly", "Monthly"]}
                                />
                              </label>
                              <ProjectModalDateField
                                label="Start date"
                                withInfo
                                value={addForm.memberLimitStartDate}
                                onChange={(date) => setAddForm((p) => ({ ...p, memberLimitStartDate: date }))}
                              />
                            </div>
                          </div>
                          <button type="button" className="text-sm text-[#2CA3EA] hover:underline">
                            + Add member limit
                          </button>
                        </div>
                      )}
                    </div>
                  ) : null}

                  {addProjectTab === "teams" ? (
                    <label className="block">
                      <ModalLabel>Teams</ModalLabel>
                      {teamsLoading ? (
                        <p className="text-sm text-slate-400">Loading teams…</p>
                      ) : teamsLoadError ? (
                        <p className="text-sm text-red-500">{teamsLoadError}</p>
                      ) : (
                        <MultiSelectField
                          placeholder={availableTeams.length === 0 ? "No teams available" : "Select teams"}
                          options={availableTeams.map((team) => ({ label: team.name, value: team.id }))}
                          selected={addForm.teams}
                          onChange={(teams) => setAddForm((p) => ({ ...p, teams }))}
                        />
                      )}
                    </label>
                  ) : null}
                </div>

                <div className="flex shrink-0 flex-col gap-2 border-t border-slate-200 px-7 py-4">
                  {submitError ? <p className="text-sm text-red-500">{submitError}</p> : null}
                  <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setIsAddOpen(false)}
                    disabled={isSubmitting}
                    className="rounded-lg border border-slate-300 px-6 py-2 text-base font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="rounded-lg bg-[#2CA3EA] px-7 py-2 text-base font-semibold text-white hover:bg-[#1f8fd3] disabled:opacity-50"
                  >
                    {isSubmitting ? "Saving…" : "Save"}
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

