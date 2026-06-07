"use client"

import { useEffect, useMemo, useState, type MouseEvent } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { cn } from "@/lib/utils"
import { usePageSearch } from "@/components/layout"
import {
  getProjectTeams,
  getTaskHours,
  type ProjectTeamOption,
  type TaskHours,
} from "@/lib/api"
import { LIST_REFETCH_INTERVAL_MS } from "@/lib/config/firestore-throttle"
import { getMembers } from "@/lib/api/members"
import { getTeams } from "@/lib/api/teams"
import { useAuth } from "@/components/providers/auth-context"
import { normalizeMemberRole } from "@/lib/auth/member-role-access"
import { useTheme } from "@/components/providers/theme-context"
import { dark, light } from "@/constants/ui/people"
import { useCachedMultiList } from "@/components/people/shared/hooks"
import { hasCachedData } from "@/components/people/shared/hooks/list-cache-registry"
import { toolbarEnter, viewSwitch } from "../lib"
import { TasksSkeleton } from "../skeletons"
import { TaskDetailPopover, openTaskPreviewAtClick, type TaskPreviewAnchor } from "../components/task-detail-popover"
import { DndContext, closestCorners, KeyboardSensor, PointerSensor, useSensor, useSensors } from "@dnd-kit/core"

// Custom hooks, components, modals & helpers
import {
  type Task,
  type Member,
  type TaskStatus,
  type ViewMode,
  MEMBER_COLORS,
} from "../lib/constants"
import { fetchTasksList, fetchProjectsList } from "../lib/api-helpers"
import { ProjectPickerDialog } from "../components/project-picker-dialog"
import { TasksToolbar } from "../components/tasks-toolbar"
import { useTaskMutations } from "../hooks/use-task-mutations"
import { ListView } from "../components/list-view"
import { BoardView } from "../components/board-view"
import { TasksTimelineCalendar } from "../components/tasks-timeline-calendar"
import { TaskWizardModal } from "../modals/task-wizard-modal"
import { TaskHoursModal } from "../modals/task-hours-modal"
import { TaskReviewModal } from "../modals/task-review-modal"

const EMPTY_PROJECT_MEMBERS: Member[] = []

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
    refetchIntervalMs: LIST_REFETCH_INTERVAL_MS,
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
            <TasksToolbar
              selectedProjectId={selectedProjectId}
              setSelectedProjectId={setSelectedProjectId}
              projectList={projectList}
              search={search}
              setSearch={setSearch}
              view={view}
              setView={setView}
              showCompleted={showCompleted}
              setShowCompleted={setShowCompleted}
              selectedTask={selectedTask}
              projectTeams={projectTeams}
              memberLookups={memberLookups}
              projectMembers={projectMembers}
              isDark={isDark}
              t={t}
              updateTask={updateTask}
              openEditTaskModal={openEditTaskModal}
              duplicateSelectedTask={duplicateSelectedTask}
              canAddTask={canAddTask}
              addTask={addTask}
              syncPulse={syncPulse}
              handleSync={handleSync}
            />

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

      <ProjectPickerDialog
        open={isProjectPickerOpen}
        onOpenChange={setIsProjectPickerOpen}
        isDark={isDark}
        projectList={projectList}
        selectedProjectId={selectedProjectId}
        setSelectedProjectId={setSelectedProjectId}
        onConfirm={() => setIsTaskModalOpen(true)}
      />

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
