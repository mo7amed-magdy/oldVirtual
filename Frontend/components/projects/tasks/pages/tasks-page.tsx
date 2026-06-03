"use client"

import { useEffect, useMemo, useState, type MouseEvent } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  List,
  LayoutGrid,
  Plus,
  Copy,
  Search,
  Pencil,
  Users,
  Calendar,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { usePageSearch } from "@/components/layout"
import {
  getProjects,
  getProjectMembers,
  getProjectTeams,
  getTasks,
  getTask,
  getTaskHours,
  type ProjectTeamOption,
  type TaskHours,
} from "@/lib/api"
import { getMembers } from "@/lib/api/members"
import { getTeams } from "@/lib/api/teams"
import { useAuth } from "@/components/providers/auth-context"
import { normalizeMemberRole } from "@/lib/auth/member-role-access"
import { useTheme } from "@/components/providers/theme-context"
import { dark, light } from "@/constants/ui/people"
import { useCachedMultiList } from "@/components/people/shared/hooks"
import { hasCachedData } from "@/components/people/shared/hooks/list-cache-registry"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { IconTooltip, SearchableSelectField } from "../../shared/primitives"
import { toolbarEnter, viewSwitch } from "../lib"
import { TasksSkeleton } from "../skeletons"
import { TasksTimelineCalendar } from "../components/tasks-timeline-calendar"
import { TaskAssignButton } from "../components/task-assign-button"
import { SyncAutorenewIcon } from "../components/sync-autorenew-icon"
import { TaskDetailPopover, openTaskPreviewAtClick, type TaskPreviewAnchor } from "../components/task-detail-popover"
import { DndContext, closestCorners, KeyboardSensor, PointerSensor, useSensor, useSensors } from "@dnd-kit/core"

// Custom hooks, components, and modals
import {
  type Task,
  type Member,
  type TaskStatus,
  type ViewMode,
  TASK_PROJECT_COLORS,
  MEMBER_COLORS,
} from "../lib/constants"
import { useTaskMutations } from "../hooks/use-task-mutations"
import { ListView } from "../components/list-view"
import { BoardView } from "../components/board-view"
import { TaskWizardModal } from "../modals/task-wizard-modal"
import { TaskHoursModal } from "../modals/task-hours-modal"
import { TaskReviewModal } from "../modals/task-review-modal"

const EMPTY_PROJECT_MEMBERS: Member[] = []

function mapApiTask(row: Record<string, unknown>): Task {
  const durationHoursPerDayRaw = row.durationHoursPerDay ?? row.duration_hours_per_day
  const durationHoursPerDay =
    durationHoursPerDayRaw === null || durationHoursPerDayRaw === undefined || durationHoursPerDayRaw === ""
      ? null
      : Number(durationHoursPerDayRaw)
  
  const durationDaysRaw = row.durationDays ?? row.duration_days
  const durationDays =
    durationDaysRaw === null || durationDaysRaw === undefined || durationDaysRaw === ""
      ? null
      : Number(durationDaysRaw)
  
  const overtimeHoursPerDayRaw = row.overtimeHoursPerDay ?? row.overtime_hours_per_day
  const overtimeHoursPerDay =
    overtimeHoursPerDayRaw === null || overtimeHoursPerDayRaw === undefined || overtimeHoursPerDayRaw === ""
      ? null
      : Number(overtimeHoursPerDayRaw)
  
  return {
    id: String(row.id ?? ""),
    title: String(row.title ?? "Untitled task"),
    description: String(row.description ?? ""),
    status: (row.status ?? "todo") as TaskStatus,
    priority: (row.priority ?? "medium") as any,
    orderIndex: Number(row.orderIndex ?? row.order_index ?? 0),
    assignedTo: (row.assignedTo as string) || (row.assigned_to as string) || null,
    projectId: String(row.projectId ?? row.project_id ?? "p1"),
    teamId: (row.teamId as string) || (row.team_id as string) || null,
    durationHoursPerDay: Number.isFinite(durationHoursPerDay) ? durationHoursPerDay : null,
    durationDays: Number.isFinite(durationDays) ? durationDays : null,
    overtimeHoursPerDay: Number.isFinite(overtimeHoursPerDay) ? overtimeHoursPerDay : null,
    startDate: (row.startDate as string) || (row.start_date as string) || null,
    dueDate: (row.dueDate as string) || (row.due_date as string) || null,
    completed: (row.status ?? "todo") === "done",
    createdAt: String(row.createdAt ?? row.created_at ?? ""),
    createdBy: String(row.createdBy ?? row.created_by ?? ""),
    updatedBy: String(row.updatedBy ?? row.updated_by ?? ""),
    reviewState: asStringOrNull(row.reviewState ?? row.review_state),
    reviewedBy: asStringOrNull(row.reviewedBy ?? row.reviewed_by),
    reviewedAt: asStringOrNull(row.reviewedAt ?? row.reviewed_at),
  }
}

function asStringOrNull(value: unknown): string | null {
  if (value === null || value === undefined || value === "") return null
  return String(value)
}

function mapApiProject(row: Record<string, unknown>, idx: number): any {
  return {
    id: String(row.id ?? `p-${idx}`),
    name: String(row.name ?? `Project ${idx + 1}`),
    color: TASK_PROJECT_COLORS[idx % TASK_PROJECT_COLORS.length]!,
    members: ((row.members as Array<{ id: string; name: string; avatar: string; color: string }> | undefined) ?? []).map((m, i) => ({
      id: String(m.id ?? `m-${idx}-${i}`),
      name: String(m.name ?? `Member ${i + 1}`),
      avatar: String(m.avatar ?? m.name?.[0] ?? "M"),
      color: String(m.color ?? MEMBER_COLORS[i % MEMBER_COLORS.length]),
    })),
  }
}

async function fetchTasksList(): Promise<Task[]> {
  const rows = await getTasks(undefined, {
    fields: [
      "id",
      "title",
      "description",
      "status",
      "priority",
      "order_index",
      "assigned_to",
      "project_id",
      "team_id",
      "duration_hours_per_day",
      "duration_days",
      "overtime_hours_per_day",
      "start_date",
      "due_date",
      "created_at",
      "created_by",
      "updated_by",
      "review_state",
      "reviewed_by",
      "reviewed_at",
    ],
  })
  return (rows ?? []).map((r) => mapApiTask(r as unknown as Record<string, unknown>))
}

async function fetchProjectsList(): Promise<any[]> {
  const [rows, links, allMembers] = await Promise.all([
    getProjects({ fields: ["id", "name", "status"] }),
    getProjectMembers(undefined, { fields: ["id", "project_id", "member_id"] }),
    getMembers({ fields: ["id", "first_name", "last_name", "name", "avatar", "avatar_url", "avatar_color"] }),
  ])
  const memberById = new Map(allMembers.map((m) => [m.id, m]))

  return (rows ?? [])
    .filter((row) => row.status !== "archived")
    .map((row, i) => {
      const projectId = String(row.id ?? "")
      const members = links
        .filter((link) => link.projectId === projectId)
        .map((link, j) => {
          const m = memberById.get(link.memberId)
          const name = m?.name ?? "Unknown"
          const initials =
            name
              .split(/\s+/)
              .map((p) => p[0])
              .join("")
              .slice(0, 2)
              .toUpperCase() || "??"
          return {
            id: link.memberId,
            name,
            avatar: m?.avatar ?? initials,
            color: m?.avatarColor ?? MEMBER_COLORS[j % MEMBER_COLORS.length]!,
          }
        })
      return {
        id: projectId,
        name: String(row.name ?? `Project ${i + 1}`),
        color: TASK_PROJECT_COLORS[i % TASK_PROJECT_COLORS.length]!,
        members,
      }
    })
    .sort((a, b) => a.name.localeCompare(b.name))
}

export function TasksPage() {
  const { isDark } = useTheme()
  const { memberId: currentMemberId, memberRole } = useAuth()
  const normalizedRole = normalizeMemberRole(memberRole)
  const canAddTask = new Set(["employee", "employeel0", "employeel1", "employeel2", "manager", "supermanager", "supermanger", "admin", "superadmin", "owner"]).has(normalizedRole)
  const t = isDark ? dark : light

  const [view, setView] = useState<ViewMode>("list")
  const [selectedProjectId, setSelectedProjectId] = useState<string>("")
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null)
  const [showCompleted, setShowCompleted] = useState(false)
  const { query: search, setQuery: setSearch } = usePageSearch()
  const [syncPulse, setSyncPulse] = useState(false)

  // Dialog & popover states
  const [isProjectPickerOpen, setIsProjectPickerOpen] = useState(false)
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false)
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null)
  const [newTaskStatus, setNewTaskStatus] = useState<TaskStatus>("todo")

  const [taskPreview, setTaskPreview] = useState<{ taskId: string; anchor: TaskPreviewAnchor } | null>(null)

  const [hoursSubmissionOpen, setHoursSubmissionOpen] = useState(false)
  const [hoursSubmissionTaskId, setHoursSubmissionTaskId] = useState<string | null>(null)
  const [hoursSpent, setHoursSpent] = useState("")
  const [taskHoursList, setTaskHoursList] = useState<TaskHours[]>([])

  const [reviewDialogOpen, setReviewDialogOpen] = useState(false)
  const [reviewTaskId, setReviewTaskId] = useState<string | null>(null)

  const [allTeamsById, setAllTeamsById] = useState<Record<string, string>>({})
  const [allMembers, setAllMembers] = useState<Member[]>([])
  const [projectTeams, setProjectTeams] = useState<ProjectTeamOption[]>([])

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor)
  )

  const {
    data: { projects: rawProjectList, tasks },
    setData: setTasksListData,
    isLoading,
    refetch: refetchTaskLists,
  } = useCachedMultiList({
    namespace: "pm-tasks",
    lists: {
      projects: { fetch: fetchProjectsList },
      tasks: { fetch: fetchTasksList },
    },
    loadingKey: "tasks",
    staleMs: 60_000,
    refetchIntervalMs: 50_000,
    refetchOnVisibility: true,
    backgroundRefetchKeys: ["tasks"],
    initialData: { projects: [], tasks: [] },
  })

  const setTasks = (value: Task[] | ((prev: Task[]) => Task[])): void => {
    setTasksListData("tasks", value)
  }

  // Mutations Hook
  const {
    deleteTask,
    updateTask,
    duplicateTask,
    handleSaveTaskForm,
    submitHoursSpent,
    submitReviewDecision,
  } = useTaskMutations({
    selectedProjectId,
    selectedTaskId,
    setSelectedTaskId,
    taskPreview,
    setTaskPreview,
    setTasks,
    setShowCompleted,
    currentMemberId,
  })

  // Drag end callback for @dnd-kit
  function handleDragEnd(event: any) {
    const { active, over } = event
    if (!over) return
    const taskId = active.id
    const currentStatus = active.data.current?.status
    const targetStatus = (over.data?.current?.status || over.id) as TaskStatus

    if (currentStatus !== targetStatus && ["todo", "in_progress", "in_review", "blocked", "done"].includes(targetStatus)) {
      updateTask(taskId as string, { status: targetStatus, completed: targetStatus === "done" })
    }
  }

  // Initial loads
  useEffect(() => {
    let cancelled = false
    getMembers()
      .then((rows) => {
        if (cancelled) return
        setAllMembers(
          rows.map((m, i) => ({
            id: m.id,
            name: m.name,
            avatar: m.avatar,
            color: m.avatarColor ?? MEMBER_COLORS[i % MEMBER_COLORS.length]!,
          })),
        )
      })
      .catch(() => {
        if (!cancelled) setAllMembers([])
      })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    getTeams()
      .then((teams) => {
        if (cancelled) return
        setAllTeamsById(Object.fromEntries(teams.map((team) => [team.id, team.name])))
      })
      .catch(() => {
        if (!cancelled) setAllTeamsById({})
      })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (!selectedProjectId) {
      setProjectTeams([])
      return
    }
    let cancelled = false
    getProjectTeams(selectedProjectId)
      .then((teams) => {
        if (cancelled) return
        setProjectTeams(teams)
      })
      .catch(() => {
        if (!cancelled) setProjectTeams([])
      })
    return () => {
      cancelled = true
    }
  }, [selectedProjectId])

  const projectList = useMemo(() => {
    const privilegedRoles = new Set(["owner", "superadmin", "admin"])
    if (privilegedRoles.has(normalizedRole)) return rawProjectList
    if (!currentMemberId) return rawProjectList
    return rawProjectList.filter((p: any) =>
      p.members.some((m: Member) => m.id === currentMemberId)
    )
  }, [rawProjectList, normalizedRole, currentMemberId])

  useEffect(() => {
    if (projectList.length === 0) return
    if (!projectList.some((p: any) => p.id === selectedProjectId)) {
      setSelectedProjectId(projectList[0]!.id)
    }
  }, [projectList, selectedProjectId])

  const projectsCacheReady = hasCachedData("pm-tasks:projects")
  const activeProject =
    projectList.find((p: any) => p.id === selectedProjectId) ?? projectList[0] ?? null
  const projectMembers = activeProject?.members ?? EMPTY_PROJECT_MEMBERS

  const memberLookups = useMemo(() => {
    const byId = new Map<string, Member>()
    for (const member of allMembers) byId.set(member.id, member)
    for (const member of projectMembers) byId.set(member.id, member)
    return [...byId.values()]
  }, [allMembers, projectMembers])

  const projectTasks = useMemo(
    () => tasks.filter((task: Task) => task.projectId === selectedProjectId),
    [tasks, selectedProjectId],
  )

  const selectedTask = useMemo(
    () => projectTasks.find((task: Task) => task.id === selectedTaskId) ?? null,
    [projectTasks, selectedTaskId],
  )

  const previewTask = useMemo(
    () => (taskPreview ? projectTasks.find((task) => task.id === taskPreview.taskId) ?? null : null),
    [taskPreview, projectTasks],
  )

  const memberById = useMemo(
    () => new Map(memberLookups.map((member) => [member.id, member])),
    [memberLookups],
  )

  const formTeamOptions = useMemo(() => {
    const resolveName = (teamId: string, fallback: string) => allTeamsById[teamId] ?? fallback
    const byId = new Map<string, ProjectTeamOption>()
    for (const team of projectTeams) byId.set(team.id, team)
    for (const task of projectTasks) {
      if (task.teamId && !byId.has(task.teamId)) {
        byId.set(task.teamId, {
          id: task.teamId,
          name: resolveName(task.teamId, "Linked team"),
        })
      }
    }
    return [...byId.values()].sort((a, b) => a.name.localeCompare(b.name))
  }, [projectTeams, projectTasks, allTeamsById])

  const teamNamesById = useMemo(
    () => Object.fromEntries(formTeamOptions.map((team) => [team.id, team.name])),
    [formTeamOptions],
  )

  function taskCreatorName(task: Task): string {
    const id = task.createdBy.trim()
    if (!id) return "Unknown"
    return memberById.get(id)?.name ?? "Unknown"
  }

  function handleTaskPreview(task: { id: string }, event: MouseEvent) {
    openTaskPreviewAtClick(task, event, ({ taskId, anchor }) => {
      setTaskPreview({ taskId, anchor })
      setSelectedTaskId(taskId)
    })
  }

  useEffect(() => {
    setSelectedTaskId(null)
    setTaskPreview(null)
  }, [selectedProjectId])

  function addTask() {
    if (!canAddTask) return
    setEditingTaskId(null)
    setNewTaskStatus("todo")
    setIsProjectPickerOpen(true)
  }

  function openTaskModal(status: TaskStatus = "todo") {
    setEditingTaskId(null)
    setNewTaskStatus(status)
    if (!selectedProjectId) {
      setIsProjectPickerOpen(true)
    } else {
      setIsTaskModalOpen(true)
    }
  }

  function openEditTaskModal(task: Task) {
    setEditingTaskId(task.id)
    setIsTaskModalOpen(true)
  }

  function duplicateSelectedTask() {
    if (!selectedTask) return
    duplicateTask(selectedTask)
  }

  function handleSync() {
    setSyncPulse(true)
    void refetchTaskLists({ forceRefetch: true, keys: ["tasks"] }).finally(() => {
      setTimeout(() => setSyncPulse(false), 600)
    })
  }

  // Hours submission functions
  function openHoursSubmission(taskId: string) {
    setHoursSubmissionTaskId(taskId)
    setHoursSpent("")
    setHoursSubmissionOpen(true)
    loadTaskHours(taskId)
  }

  async function loadTaskHours(taskId: string) {
    try {
      const hours = await getTaskHours(taskId)
      setTaskHoursList(hours)
    } catch (error) {
      console.error("Failed to load task hours:", error)
    }
  }

  async function onSaveHours(hours: number) {
    if (!hoursSubmissionTaskId) return
    await submitHoursSpent(hoursSubmissionTaskId, hours, taskHoursList)
    await loadTaskHours(hoursSubmissionTaskId)
  }

  // Review functions
  function openReviewDialog(taskId: string) {
    setReviewTaskId(taskId)
    setReviewDialogOpen(true)
  }

  async function onSaveReview(decision: "approved" | "rejected") {
    if (!reviewTaskId) return
    await submitReviewDecision(reviewTaskId, decision)
  }

  const VIEW_TABS: { mode: ViewMode; icon: React.ReactNode; label: string }[] = [
    { mode: "list", icon: <List className="h-4 w-4" />, label: "List" },
    { mode: "board", icon: <LayoutGrid className="h-4 w-4" />, label: "Board" },
    { mode: "timeline", icon: <Calendar className="h-4 w-4" />, label: "Calendar" },
  ]

  const searchTheme = { searchWrap: t.searchWrap, searchIcon: t.searchIcon, searchInput: t.searchInput }

  return (
    <motion.div className="flex h-full min-h-0 flex-col overflow-hidden">
      <motion.div className="flex min-h-0 flex-1 flex-col px-4 pb-4 pt-2" {...toolbarEnter}>
        {isLoading || !projectsCacheReady ? (
          <motion.div className="flex min-h-0 flex-1 flex-col" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
            <TasksSkeleton isDark={isDark} fillHeight />
          </motion.div>
        ) : !activeProject ? (
          <motion.div
            className={cn(
              "flex flex-1 flex-col items-center justify-center rounded-xl border px-6 text-center",
              isDark ? "border-[#3d4a3d]/40 bg-[#151b2d]" : "border-slate-100 bg-white",
            )}
          >
            <p className={cn("text-sm font-medium", t.tableCell)}>No projects yet</p>
            <p className={cn("mt-1 text-xs", isDark ? "text-[#bccbb9]" : "text-slate-500")}>
              Create a project first, then add tasks here.
            </p>
          </motion.div>
        ) : (
          <>
            <motion.div layout className="mb-4 flex shrink-0 items-center justify-between gap-4">
              <motion.div className="flex min-w-0 flex-wrap items-center gap-3">
                <SearchableSelectField
                  value={selectedProjectId}
                  onChange={(v) => {
                    if (v) {
                      setSelectedProjectId(v)
                    }
                  }}
                  placeholder="Project"
                  className="w-37 shrink-0 sm:w-45"
                  menuMinWidth={288}
                  visibleOptionRows={5}
                  truncateOptions={false}
                  isDark={isDark}
                  options={projectList.map((p: any) => ({
                    value: p.id,
                    label: p.name,
                    meta: <div className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: p.color }} />,
                  }))}
                />
                <div className={cn("relative w-44 shrink-0 rounded-lg border sm:w-52", t.searchWrap)}>
                  <Search className={cn("absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2", t.searchIcon)} />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search tasks..."
                    className={cn("w-full bg-transparent py-1.5 pl-8 pr-3 text-sm focus:outline-none", t.searchInput)}
                  />
                </div>
              </motion.div>

              <motion.div layout className="flex items-center gap-2">
                <motion.div
                  layout
                  className={cn("inline-flex shrink-0 gap-1 rounded-xl p-1", isDark ? "bg-[#191f31]" : "bg-slate-100")}
                >
                  {VIEW_TABS.map(({ mode, icon, label }) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setView(mode)}
                      aria-label={label}
                      className={cn(
                        "flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium transition-all",
                        view === mode ? t.tabActive : t.tabInactive,
                      )}
                    >
                      {icon}
                      <span className="hidden sm:inline">{label}</span>
                    </button>
                  ))}
                </motion.div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={showCompleted}
                  onClick={() => setShowCompleted(!showCompleted)}
                  className={cn(
                    "shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors focus:outline-none",
                    showCompleted
                      ? isDark
                        ? "bg-[#4be277] text-[#0c1324]"
                        : "bg-emerald-500 text-white"
                      : isDark
                        ? "bg-[#0c1324]/90 text-[#5c6578]"
                        : "bg-slate-100 text-slate-400",
                  )}
                >
                  Completed
                </button>
              </motion.div>

              <motion.div className="flex min-w-0 flex-wrap items-center justify-end gap-2">
                <TaskAssignButton
                  selectedTask={selectedTask}
                  projectTeams={projectTeams}
                  memberLookups={memberLookups}
                  directProjectMembers={projectMembers}
                  isDark={isDark}
                  onAssign={({ teamId, assignedTo }) => {
                    if (!selectedTask) return
                    updateTask(selectedTask.id, { teamId, assignedTo })
                  }}
                />
                <button
                  type="button"
                  disabled={!selectedTask}
                  onClick={() => selectedTask && openEditTaskModal(selectedTask)}
                  title="Edit task"
                  className={cn(
                    "flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40",
                    t.btnSecondary,
                  )}
                >
                  <Pencil className="h-4 w-4 shrink-0" />
                  <span className="hidden sm:inline">Edit</span>
                </button>
                <button
                  type="button"
                  disabled={!selectedTask}
                  onClick={() => selectedTask && duplicateSelectedTask()}
                  title={selectedTask ? "Duplicate selected task" : "Select a task first"}
                  className={cn(
                    "flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40",
                    t.btnSecondary,
                  )}
                >
                  <Copy className="h-4 w-4 shrink-0" />
                  <span className="hidden sm:inline">Duplicate</span>
                </button>
                {canAddTask && (
                  <button
                    type="button"
                    onClick={addTask}
                    className={cn(
                      "flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors",
                      t.btnPrimary,
                    )}
                  >
                    <Plus className="h-4 w-4 shrink-0" />
                    <span className="hidden sm:inline">Add task</span>
                  </button>
                )}
                <div
                  className={cn(
                    "inline-flex shrink-0 rounded-xl p-1",
                    isDark ? "bg-[#191f31]" : "bg-slate-100",
                  )}
                >
                  <IconTooltip
                    text={syncPulse ? "Syncing now" : "Sync tasks"}
                    isDark={isDark}
                  >
                    <button
                      type="button"
                      onClick={handleSync}
                      aria-label="Sync tasks"
                      className={cn(
                        "flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium",
                        isDark ? "text-[#bccbb9]" : "text-slate-700",
                      )}
                    >
                      <motion.span
                        animate={syncPulse ? { rotate: 360 } : {}}
                        transition={{ duration: 0.6 }}
                        className="inline-flex"
                      >
                        <SyncAutorenewIcon />
                      </motion.span>
                      <span className="hidden lg:inline">Sync</span>
                    </button>
                  </IconTooltip>
                </div>
              </motion.div>
            </motion.div>

            <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
              <AnimatePresence mode="wait">
                <DndContext sensors={sensors} collisionDetection={closestCorners} onDragEnd={handleDragEnd}>
                  <motion.div key={view} {...viewSwitch} className="flex min-h-0 flex-1 flex-col">
                    {view === "list" && (
                      <ListView
                        tasks={projectTasks}
                        members={projectMembers}
                        teamNamesById={teamNamesById}
                        selectedTaskId={selectedTaskId}
                        onSelectTask={setSelectedTaskId}
                        onTaskPreview={handleTaskPreview}
                        onDelete={deleteTask}
                        onUpdate={updateTask}
                        onEdit={openEditTaskModal}
                        onDuplicate={duplicateTask}
                        showCompleted={showCompleted}
                        search={search}
                        isDark={isDark}
                        onAddTask={openTaskModal}
                        onSubmitHours={openHoursSubmission}
                        onReview={openReviewDialog}
                      />
                    )}
                    {view === "board" && (
                      <BoardView
                        tasks={projectTasks}
                        members={projectMembers}
                        teamNamesById={teamNamesById}
                        selectedTaskId={selectedTaskId}
                        onSelectTask={setSelectedTaskId}
                        onTaskPreview={handleTaskPreview}
                        onDelete={deleteTask}
                        onUpdate={updateTask}
                        onEdit={openEditTaskModal}
                        onDuplicate={duplicateTask}
                        showCompleted={showCompleted}
                        search={search}
                        isDark={isDark}
                        onAddTask={openTaskModal}
                        onSubmitHours={openHoursSubmission}
                        onReview={openReviewDialog}
                      />
                    )}
                    {view === "timeline" && (
                      <TasksTimelineCalendar
                        tasks={projectTasks}
                        members={projectMembers}
                        showCompleted={showCompleted}
                        search={search}
                        isDark={isDark}
                        onTaskPreview={handleTaskPreview}
                      />
                    )}
                  </motion.div>
                </DndContext>
              </AnimatePresence>
            </div>
          </>
        )}
      </motion.div>

      {/* Project picker */}
      <Dialog open={isProjectPickerOpen} onOpenChange={setIsProjectPickerOpen}>
        <DialogContent className={cn("w-[92vw] max-w-md gap-0 p-6", isDark ? "bg-[#151b2d] border-[#2e3447] text-[#dce1fb]" : "")}>
          <DialogHeader className="pb-4">
            <DialogTitle className="text-lg font-semibold">Select a project</DialogTitle>
            <p className={cn("text-sm", isDark ? "text-[#bccbb9]" : "text-slate-500")}>
              Choose the project this task belongs to.
            </p>
          </DialogHeader>
          <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
            {projectList.length === 0 ? (
              <p className={cn("text-sm py-4 text-center", isDark ? "text-[#bccbb9]" : "text-slate-500")}>
                No projects available.
              </p>
            ) : (
              projectList.map((p: any) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setSelectedProjectId(p.id)
                    setIsProjectPickerOpen(false)
                    setIsTaskModalOpen(true)
                  }}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm font-medium transition-colors",
                    selectedProjectId === p.id
                      ? isDark
                        ? "border-[#4be277]/40 bg-[#4be277]/10 text-[#4be277]"
                        : "border-blue-300 bg-blue-50 text-blue-700"
                      : isDark
                        ? "border-[#2e3447] hover:bg-[#2e3447]"
                        : "border-slate-200 hover:bg-slate-50",
                  )}
                >
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: p.color }} />
                  <span className="flex-1 truncate">{p.name}</span>
                </button>
              ))
            )}
          </div>
          <DialogFooter className="pt-4">
            <button
              type="button"
              onClick={() => setIsProjectPickerOpen(false)}
              className={cn("rounded-lg px-5 py-2 text-sm font-medium transition-colors border", isDark ? "border-[#2e3447] hover:bg-[#2e3447] text-white" : "border-slate-200 hover:bg-slate-50")}
            >
              Cancel
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Task Wizard Modal */}
      {isTaskModalOpen && (
        <TaskWizardModal
          open={isTaskModalOpen}
          onClose={() => {
            setIsTaskModalOpen(false)
            setEditingTaskId(null)
          }}
          onSave={handleSaveTaskForm}
          isDark={isDark}
          task={editingTaskId ? tasks.find((t) => t.id === editingTaskId) ?? null : null}
          projectId={selectedProjectId}
          projectTeams={projectTeams}
          projectMembers={projectMembers}
          allMembers={allMembers}
          allTeamsById={allTeamsById}
          initialStatus={newTaskStatus}
        />
      )}

      {/* Hours Submission Modal */}
      {hoursSubmissionOpen && (
        <TaskHoursModal
          open={hoursSubmissionOpen}
          onClose={() => setHoursSubmissionOpen(false)}
          onSave={onSaveHours}
          isDark={isDark}
          taskHoursList={taskHoursList}
        />
      )}

      {/* Task Review Modal */}
      {reviewDialogOpen && (
        <TaskReviewModal
          open={reviewDialogOpen}
          onClose={() => setReviewDialogOpen(false)}
          onSave={onSaveReview}
          isDark={isDark}
        />
      )}

      <TaskDetailPopover
        open={!!taskPreview && !!previewTask}
        anchor={taskPreview?.anchor ?? null}
        title={previewTask?.title ?? ""}
        description={previewTask?.description ?? ""}
        startDate={previewTask?.startDate}
        dueDate={previewTask?.dueDate}
        creatorName={previewTask ? taskCreatorName(previewTask) : ""}
        isDark={isDark}
        onClose={() => setTaskPreview(null)}
      />
    </motion.div>
  )
}
