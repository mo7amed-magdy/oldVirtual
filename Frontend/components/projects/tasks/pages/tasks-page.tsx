"use client"

import { useEffect, useMemo, useState, type MouseEvent } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  List,
  LayoutGrid,
  Plus,
  Copy,
  Search,
  Check,
  Circle,
  CheckCircle2,
  Clock,
  AlertCircle,
  MoreHorizontal,
  ChevronRight,
  ChevronUp,
  Pencil,
  Trash2,
  User,
  Users,
  Calendar,
  Ban,
  GripVertical,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { usePageSearch } from "@/components/layout/page-search-context"
import {
  getProjects,
  getProjectMembers,
  getProjectTeams,
  getTasks,
  getTask,
  createTask,
  updateTask as updateTaskApi,
  deleteTask as deleteTaskApi,
  reorderTasks,
  getTaskHours,
  getTaskHoursForUser,
  createTaskHours,
  updateTaskHours,
  submitTaskReview,
  type TaskSubtask,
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
import {
  TABLE_ROW_MENU_ITEM_BASE,
  tableRowMenuContentClass,
  tableRowMenuItemClass,
} from "@/components/shared/table-row-menu-styles"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSub, DropdownMenuSubTrigger, DropdownMenuSubContent, DropdownMenuPortal, DropdownMenuSeparator } from "@/components/ui/dropdown-menu"
import { toolbarEnter, viewSwitch, rowTransition } from "../lib"
import { TasksSkeleton } from "../skeletons"
import { TasksTimelineCalendar } from "../components/tasks-timeline-calendar"
import { TaskAssignButton } from "../components/task-assign-button"
import { SyncAutorenewIcon } from "../components/sync-autorenew-icon"
import { TaskDetailPopover, openTaskPreviewAtClick, type TaskPreviewAnchor } from "../components/task-detail-popover"
import { fetchTeamAssigneeOptions } from "../lib/team-assignee-options"
import {
  DndContext,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  useDroppable,
  useDraggable,
} from "@dnd-kit/core"
import { CSS } from "@dnd-kit/utilities"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { IconTooltip, SearchableSelectField, DatePickerField } from "../../shared/primitives"

type ViewMode = "list" | "board" | "timeline"
type Priority = "low" | "medium" | "high" | "urgent"
type TaskStatus = "todo" | "in_progress" | "in_review" | "blocked" | "done"

interface Member {
  id: string
  name: string
  avatar: string
  color: string
}

interface Task {
  id: string
  title: string
  description: string
  status: TaskStatus
  priority: Priority
  assignedTo: string | null
  projectId: string
  teamId: string | null
  durationHoursPerDay: number | null
  durationDays: number | null
  overtimeHoursPerDay: number | null
  startDate: string | null
  dueDate: string | null
  completed: boolean
  orderIndex: number
  subtasks?: TaskSubtask[]
  createdAt: string
  createdBy: string
  updatedBy: string
  reviewState: string | null
  reviewedBy: string | null
  reviewedAt: string | null
}

function formatDurationMinutes(minutes: number | null | undefined): string {
  if (minutes == null || minutes <= 0 || !Number.isFinite(minutes)) return ""
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  if (h > 0 && m > 0) return `${h}h ${m}m`
  if (h > 0) return `${h}h`
  return `${m}m`
}

function parseDurationInputToMinutes(raw: string): number | null {
  const trimmed = raw.trim()
  if (!trimmed) return null
  const asNumber = Number(trimmed)
  if (!Number.isFinite(asNumber) || asNumber < 0) return null
  return Math.round(asNumber * 60)
}

function minutesToHoursInput(minutes: number | null | undefined): string {
  if (minutes == null || minutes <= 0 || !Number.isFinite(minutes)) return ""
  const hours = minutes / 60
  return Number.isInteger(hours) ? String(hours) : String(Math.round(hours * 100) / 100)
}

function toDateInputValue(value: string | null): string {
  if (!value) return ""
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) return value.slice(0, 10)
  return parsed.toISOString().slice(0, 10)
}

function formatTaskDate(value: string | null): string {
  if (!value) return "—"
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) return value.slice(0, 10)
  return parsed.toLocaleDateString("en-US", { month: "short", day: "numeric" })
}

interface Project {
  id: string
  name: string
  color: string
  members: Member[]
}

const STATUS_CONFIG: Record<TaskStatus, { label: string; color: string; bg: string; icon: React.ReactNode }> = {
  todo:        { label: "To do",       color: "text-slate-500",  bg: "bg-slate-100", icon: <Circle className="w-3.5 h-3.5" /> },
  in_progress: { label: "In progress", color: "text-blue-600",   bg: "bg-blue-50",   icon: <Clock className="w-3.5 h-3.5" /> },
  in_review:   { label: "In review",   color: "text-amber-600",  bg: "bg-amber-50",  icon: <AlertCircle className="w-3.5 h-3.5" /> },
  blocked:     { label: "Blocked",     color: "text-red-600",     bg: "bg-red-50",    icon: <Ban className="w-3.5 h-3.5" /> },
  done:        { label: "Done",        color: "text-emerald-600", bg: "bg-emerald-50", icon: <CheckCircle2 className="w-3.5 h-3.5" /> },
}

const PRIORITY_CONFIG: Record<Priority, { label: string; color: string; dot: string }> = {
  low:    { label: "Low",    color: "text-slate-400",  dot: "bg-slate-300" },
  medium: { label: "Medium", color: "text-blue-500",   dot: "bg-blue-400"  },
  high:   { label: "High",   color: "text-amber-600",  dot: "bg-amber-400" },
  urgent: { label: "Urgent", color: "text-red-500",    dot: "bg-red-400"   },
}

const BOARD_COLUMNS: TaskStatus[] = ["todo", "in_progress", "in_review", "blocked", "done"]

const EMPTY_PROJECT_MEMBERS: Member[] = []

function AvatarBubble({ member, size = "sm" }: { member: Member; size?: "sm" | "md" }) {
  const dim = size === "sm" ? "w-6 h-6 text-[10px]" : "w-7 h-7 text-xs"
  return (
    <div className={cn("rounded-full flex items-center justify-center font-semibold text-white shrink-0", dim)} style={{ backgroundColor: member.color }}>
      {member.avatar}
    </div>
  )
}

function PriorityDot({ priority }: { priority: Priority }) {
  return <div className={cn("w-2 h-2 rounded-full shrink-0", PRIORITY_CONFIG[priority].dot)} />
}

function CompletedToggleButton({
  active,
  onClick,
  isDark,
}: {
  active: boolean
  onClick: () => void
  isDark: boolean
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={active}
      aria-label={active ? "Hide completed tasks" : "Show completed tasks"}
      onClick={onClick}
      className={cn(
        "shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-0",
        isDark ? "focus-visible:ring-[#4be277]/50" : "focus-visible:ring-blue-400/50",
        active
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
  )
}

function TaskRowMenu({
  task,
  onDelete,
  onStatusChange,
  onDuplicate,
  onRename,
  onEdit,
  onSubmitHours,
  onReview,
  isDark,
}: {
  task: Task
  onDelete: () => void
  onStatusChange: (s: TaskStatus) => void
  onDuplicate: () => void
  onRename: () => void
  onEdit: () => void
  onSubmitHours: () => void
  onReview: () => void
  isDark: boolean
}) {
  const t = isDark ? dark : light
  const [open, setOpen] = useState(false)

  function close() {
    setOpen(false)
  }

  return (
    <div className="relative">
      <DropdownMenu open={open} onOpenChange={setOpen}>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
            }}
            className={cn(
              "rounded-lg p-1.5 opacity-0 transition-all group-hover:opacity-100 data-[state=open]:opacity-100",
              isDark ? "hover:bg-[#2e3447]" : "hover:bg-slate-100",
            )}
          >
            <MoreHorizontal className={cn("h-4 w-4", isDark ? "text-[#bccbb9]" : "text-slate-400")} />
          </button>
        </DropdownMenuTrigger>

        <DropdownMenuContent align="end" className={tableRowMenuContentClass(isDark, "w-44")}>
          <DropdownMenuItem
            onClick={(e) => {
              e.stopPropagation()
              onEdit()
              close()
            }}
            className={cn(TABLE_ROW_MENU_ITEM_BASE, tableRowMenuItemClass(false, isDark))}
          >
            <Pencil className="w-3.5 h-3.5" /> Edit task
          </DropdownMenuItem>

          <DropdownMenuItem
            onClick={(e) => {
              e.stopPropagation()
              onRename()
              close()
            }}
            className={cn(TABLE_ROW_MENU_ITEM_BASE, tableRowMenuItemClass(false, isDark))}
          >
            <Pencil className="w-3.5 h-3.5" /> Rename
          </DropdownMenuItem>

          <DropdownMenuItem
            onClick={(e) => {
              e.stopPropagation()
              onDuplicate()
              close()
            }}
            className={cn(TABLE_ROW_MENU_ITEM_BASE, tableRowMenuItemClass(false, isDark))}
          >
            <Copy className="w-3.5 h-3.5" /> Duplicate
          </DropdownMenuItem>

          <DropdownMenuItem
            onClick={(e) => {
              e.stopPropagation()
              onSubmitHours()
              close()
            }}
            className={cn(TABLE_ROW_MENU_ITEM_BASE, tableRowMenuItemClass(false, isDark))}
          >
            <Clock className="w-3.5 h-3.5" /> Submit Hours
          </DropdownMenuItem>

          <DropdownMenuItem
            onClick={(e) => {
              e.stopPropagation()
              onReview()
              close()
            }}
            className={cn(TABLE_ROW_MENU_ITEM_BASE, tableRowMenuItemClass(false, isDark))}
          >
            <CheckCircle2 className="w-3.5 h-3.5" /> Review Task
          </DropdownMenuItem>

          <DropdownMenuSub>
            <DropdownMenuSubTrigger
              className={cn(TABLE_ROW_MENU_ITEM_BASE, tableRowMenuItemClass(false, isDark))}
            >
              <Clock className="w-3.5 h-3.5" />
              Change status
            </DropdownMenuSubTrigger>
            <DropdownMenuPortal>
              <DropdownMenuSubContent className={tableRowMenuContentClass(isDark)}>
                {(Object.entries(STATUS_CONFIG) as [TaskStatus, typeof STATUS_CONFIG[TaskStatus]][]).map(([s, cfg]) => (
                  <DropdownMenuItem
                    key={s}
                    onClick={(e) => { e.stopPropagation(); onStatusChange(s); close() }}
                    className={cn(TABLE_ROW_MENU_ITEM_BASE, tableRowMenuItemClass(false, isDark), cfg.color, s === task.status && "font-semibold")}
                  >
                    {cfg.icon}
                    {cfg.label}
                    {s === task.status && <Check className="w-3 h-3 ml-auto" />}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuSubContent>
            </DropdownMenuPortal>
          </DropdownMenuSub>

          <DropdownMenuSeparator className={t.tableBorder} />

          <DropdownMenuItem
            onClick={(e) => {
              e.stopPropagation()
              onDelete()
              close()
            }}
            className={cn(TABLE_ROW_MENU_ITEM_BASE, tableRowMenuItemClass(true, isDark))}
          >
            <Trash2 className="w-3.5 h-3.5" /> Delete task
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}

function DraggableListRow({
  task,
  assignee,
  teamName,
  pCfg,
  index,
  isDark,
  isSelected,
  onSelectTask,
  onTaskPreview,
  editingId,
  setEditingId,
  editTitle,
  setEditTitle,
  commitRename,
  onDelete,
  onUpdate,
  onEdit,
  onDuplicate,
  onSubmitHours,
  onReview,
}: any) {
  const t = isDark ? dark : light
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: task.id,
    data: { task, status: task.status },
  })
  const style = transform ? { transform: CSS.Translate.toString(transform), zIndex: isDragging ? 50 : undefined, opacity: isDragging ? 0.5 : 1 } : undefined

  return (
    <motion.tr
      ref={setNodeRef}
      style={style}
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={rowTransition(index)}
      onClick={() => isSelected ? onSelectTask?.(null) : onSelectTask?.(task.id)}
      onDoubleClick={(e) => onTaskPreview?.(task, e)}
      className={cn(
        "group cursor-pointer transition-colors border-l-4",
        task.priority === "urgent" ? "border-l-red-500" :
        task.priority === "high" ? "border-l-amber-500" :
        task.priority === "medium" ? "border-l-blue-500" :
        "border-l-slate-300",
        t.tableRowHover,
        isSelected &&
          (isDark ? "bg-[#4be277]/10 ring-1 ring-inset ring-[#4be277]/35" : "bg-blue-50/90 ring-1 ring-inset ring-blue-200"),
      )}
    >
      <td className="w-8 px-2 py-3" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="flex cursor-grab items-center justify-center rounded p-0.5 active:cursor-grabbing"
          {...attributes}
          {...listeners}
          aria-label="Drag task"
        >
          <GripVertical className={cn("h-4 w-4", t.tableCellMuted)} />
        </button>
      </td>
      <td className="px-5 py-3" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          onClick={() => isSelected ? onSelectTask?.(null) : onSelectTask?.(task.id)}
          className="flex items-center justify-center"
          aria-label={isSelected ? "Unselect task" : "Select task"}
          aria-pressed={isSelected}
        >
          {task.completed ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          ) : isSelected ? (
            <CheckCircle2 className={cn("w-4 h-4", isDark ? "text-[#4be277]" : "text-blue-500")} />
          ) : (
            <Circle className="w-4 h-4 text-slate-300 transition-colors hover:text-slate-400" />
          )}
        </button>
      </td>
      <td className="px-4 py-3" onPointerDown={(e) => e.stopPropagation()}>
        <div className="space-y-0.5">
          {editingId === task.id ? (
            <input
              autoFocus
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              onBlur={() => commitRename(task)}
              onKeyDown={(e) => { if (e.key === "Enter") commitRename(task); if (e.key === "Escape") setEditingId(null) }}
              className={cn(
                "w-full rounded border px-2 py-0.5 text-sm font-medium focus:outline-none",
                isDark ? "border-[#4be277] bg-[#151b2d] text-[#dce1fb]" : "border-blue-400 bg-slate-50 text-slate-700",
              )}
            />
          ) : (
            <span className={cn("text-sm font-medium", task.completed ? "line-through text-slate-400" : t.tableCell)}>
              {task.title}
            </span>
          )}
          {task.reviewState && (
            <span className={cn(
              "inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-medium",
              task.reviewState === "approved" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
            )}>
              {task.reviewState === "approved" ? "Approved" : "Rejected"}
            </span>
          )}
          {teamName ? (
            <p className="text-[10px] text-slate-400">
              {teamName}
            </p>
          ) : null}
          {task.subtasks && (
            <div className="flex items-center gap-1.5">
              <div className="w-12 h-1 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-400 rounded-full" style={{ width: `${Math.round((task.subtasks.filter((s: any) => s.done).length / task.subtasks.length) * 100)}%` }} />
              </div>
              <span className="text-[10px] text-slate-400">{task.subtasks.filter((s: any) => s.done).length}/{task.subtasks.length}</span>
            </div>
          )}
        </div>
      </td>
      <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
        {assignee ? (
          <div className="flex items-center gap-1.5">
            <AvatarBubble member={assignee} />
            <span className="text-xs text-slate-500 truncate">{assignee.name.split(" ")[0]}</span>
          </div>
        ) : teamName ? (
          <span className={cn("inline-flex items-center gap-1 text-xs font-medium", isDark ? "text-[#bccbb9]" : "text-slate-500")}>
            <Users className="h-3 w-3 shrink-0" />
            <span className="truncate">{teamName}</span>
          </span>
        ) : (
          <span className="text-xs text-slate-300">—</span>
        )}
      </td>
      <td className="px-4 py-3" onPointerDown={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-1.5">
          <PriorityDot priority={task.priority} />
          <span className={cn("text-xs font-medium", pCfg.color)}>{pCfg.label}</span>
        </div>
      </td>
      <td className="px-4 py-3" onPointerDown={(e) => e.stopPropagation()}>
        <span className={cn("text-xs", task.startDate ? "text-slate-500" : "text-slate-300")}>
          {formatTaskDate(task.startDate)}
        </span>
      </td>
      <td className="px-4 py-3" onPointerDown={(e) => e.stopPropagation()}>
        <span className={cn("text-xs", task.dueDate ? "text-slate-500" : "text-slate-300")}>
          {formatTaskDate(task.dueDate)}
        </span>
      </td>
      <td className="px-4 py-3" onPointerDown={(e) => e.stopPropagation()}>
        <TaskRowMenu
          task={task}
          onDelete={() => onDelete(task.id)}
          onStatusChange={(s) => onUpdate(task.id, { status: s, completed: s === "done" })}
          onDuplicate={() => onDuplicate(task)}
          onEdit={() => onEdit(task)}
          onRename={() => {
            setEditingId(task.id)
            setEditTitle(task.title)
          }}
          onSubmitHours={() => onSubmitHours?.(task.id)}
          onReview={() => onReview?.(task.id)}
          isDark={isDark}
        />
      </td>
    </motion.tr>
  )
}

function DroppableListGroup({
  status,
  cfg,
  items,
  isCollapsed,
  setCollapsed,
  isDark,
  memberMap,
  teamNamesById,
  selectedTaskId,
  onSelectTask,
  onTaskPreview,
  onDelete,
  onUpdate,
  onEdit,
  onDuplicate,
  editingId,
  setEditingId,
  editTitle,
  setEditTitle,
  commitRename,
  onAddTask,
  onSubmitHours,
  onReview,
}: any) {
  const { setNodeRef, isOver } = useDroppable({ id: status })
  const t = isDark ? dark : light
  return (
    <div
      ref={setNodeRef}
      className={cn("overflow-hidden rounded-lg border shadow-sm transition-colors", t.tableBorder, t.tableBg, isOver && (isDark ? "bg-[#2e3447]/50" : "bg-slate-50"))}
    >
      <div
        className={cn(
          "flex w-full items-center gap-3 border-b px-5 py-3 transition-colors",
          t.tableBorder,
          t.tableHeader,
        )}
      >
        <span className={cn("flex items-center gap-1.5 text-xs font-semibold", cfg.color)}>
          {cfg.icon}{cfg.label}
        </span>
        <span className="text-xs text-slate-400 font-medium ml-1">{items.length}</span>
        <div className="ml-auto flex items-center gap-2">
          <button onClick={() => onAddTask?.(status)} className="p-1 hover:bg-black/5 rounded transition-colors text-slate-400 hover:text-slate-600">
            <Plus className="w-4 h-4" />
          </button>
          <button onClick={() => setCollapsed((prev: any) => { const s = new Set(prev); if (s.has(status)) s.delete(status); else s.add(status); return s })}>
            {isCollapsed ? <ChevronRight className="w-4 h-4 text-slate-400" /> : <ChevronUp className="w-4 h-4 text-slate-400" />}
          </button>
        </div>
      </div>
      <AnimatePresence>
        {!isCollapsed && (
          <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-50">
                  <th className="w-8 px-2 py-2" />
                  <th className="w-8 px-5 py-2" />
                  <th className="text-left text-[10px] font-semibold text-slate-300 uppercase tracking-wider px-4 py-2">Task</th>
                  <th className="text-left text-[10px] font-semibold text-slate-300 uppercase tracking-wider px-4 py-2 w-28">Assignee</th>
                  <th className="text-left text-[10px] font-semibold text-slate-300 uppercase tracking-wider px-4 py-2 w-24">Priority</th>
                  <th className="text-left text-[10px] font-semibold text-slate-300 uppercase tracking-wider px-4 py-2 w-24">Start</th>
                  <th className="text-left text-[10px] font-semibold text-slate-300 uppercase tracking-wider px-4 py-2 w-28">Due date</th>
                  <th className="w-10 px-4 py-2" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {items.map((task: any, index: number) => {
                  const assignee = task.assignedTo ? memberMap[task.assignedTo] : null
                  const pCfg = PRIORITY_CONFIG[task.priority as Priority]
                  const teamName = task.teamId ? teamNamesById[task.teamId] : undefined
                  return (
                    <DraggableListRow
                      key={task.id}
                      task={task}
                      assignee={assignee}
                      teamName={teamName}
                      pCfg={pCfg}
                      index={index}
                      isDark={isDark}
                      isSelected={selectedTaskId === task.id}
                      onSelectTask={onSelectTask}
                      onTaskPreview={onTaskPreview}
                      editingId={editingId}
                      setEditingId={setEditingId}
                      editTitle={editTitle}
                      setEditTitle={setEditTitle}
                      commitRename={commitRename}
                      onDelete={onDelete}
                      onUpdate={onUpdate}
                      onEdit={onEdit}
                      onDuplicate={onDuplicate}
                      onSubmitHours={onSubmitHours}
                      onReview={onReview}
                    />
                  )
                })}
              </tbody>
            </table>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function ListView({
  tasks,
  members,
  teamNamesById,
  selectedTaskId,
  onSelectTask,
  onTaskPreview,
  onDelete,
  onUpdate,
  onEdit,
  onDuplicate,
  showCompleted,
  search,
  isDark,
  onAddTask,
  onSubmitHours,
  onReview,
}: {
  tasks: Task[]
  members: Member[]
  teamNamesById: Record<string, string>
  selectedTaskId: string | null
  onSelectTask: (id: string) => void
  onTaskPreview: (task: Task, event: MouseEvent) => void
  onDelete: (id: string) => void
  onUpdate: (id: string, patch: Partial<Task>) => void
  onEdit: (task: Task) => void
  onDuplicate: (task: Task) => void
  showCompleted: boolean
  search: string
  isDark: boolean
  onAddTask: (status: TaskStatus) => void
  onSubmitHours?: (taskId: string) => void
  onReview?: (taskId: string) => void
}) {
  const t = isDark ? dark : light
  const [collapsed, setCollapsed] = useState<Set<TaskStatus>>(new Set())
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editTitle, setEditTitle] = useState("")

  const groups = useMemo(() => {
    const visible = tasks.filter((t) => {
      if (!showCompleted && (t.completed || t.status === "done")) return false
      if (search && !t.title.toLowerCase().includes(search.toLowerCase())) return false
      return true
    })
    const g: Record<TaskStatus, Task[]> = { todo: [], in_progress: [], in_review: [], blocked: [], done: [] }
    visible.forEach((t) => g[t.status].push(t))
    return g
  }, [tasks, showCompleted, search])

  const memberMap = useMemo(() => Object.fromEntries(members.map((m) => [m.id, m])), [members])

  function commitRename(task: Task) {
    onUpdate(task.id, { title: editTitle.trim() || task.title })
    setEditingId(null)
  }

  return (
    <div className="scrollbar-hide min-h-0 flex-1 space-y-4 overflow-y-auto pr-1 pb-4">
      {(Object.entries(groups) as [TaskStatus, Task[]][]).map(([status, items]) => {
        if (!showCompleted && status === "done") return null
        const cfg = STATUS_CONFIG[status]
        const isCollapsed = collapsed.has(status)
        return (
          <DroppableListGroup
            key={status}
            status={status}
            cfg={cfg}
            items={items}
            isCollapsed={isCollapsed}
            setCollapsed={setCollapsed}
            isDark={isDark}
            memberMap={memberMap}
            teamNamesById={teamNamesById}
            selectedTaskId={selectedTaskId}
            onSelectTask={onSelectTask}
            onTaskPreview={onTaskPreview}
            onDelete={onDelete}
            onUpdate={onUpdate}
            onEdit={onEdit}
            onDuplicate={onDuplicate}
            editingId={editingId}
            setEditingId={setEditingId}
            editTitle={editTitle}
            setEditTitle={setEditTitle}
            commitRename={commitRename}
            onAddTask={onAddTask}
            onSubmitHours={onSubmitHours}
            onReview={onReview}
          />
        )
      })}
    </div>
  )
}

function DraggableTaskCard({
  task,
  assignee,
  teamName,
  pCfg,
  isDark,
  isSelected,
  onSelectTask,
  onTaskPreview,
  onDelete,
  onUpdate,
  onEdit,
  onDuplicate,
  onSubmitHours,
  onReview,
}: any) {
  const t = isDark ? dark : light
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: task.id,
    data: { task, status: task.status },
  })
  const style = transform ? { transform: CSS.Translate.toString(transform), zIndex: isDragging ? 50 : undefined, opacity: isDragging ? 0.5 : 1 } : undefined

  return (
    <motion.div
      ref={setNodeRef}
      style={style}
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="relative"
    >
      {task.priority === "urgent" && (
        <div className="absolute inset-0 -inset-1 rounded-xl bg-red-500/20 blur-md animate-pulse pointer-events-none -z-10" />
      )}
      {task.priority === "high" && (
        <div className="absolute inset-0 -inset-1 rounded-xl bg-amber-500/20 blur-md animate-pulse pointer-events-none -z-10" />
      )}
      <motion.div
        onClick={() => isSelected ? onSelectTask?.(null) : onSelectTask?.(task.id)}
        onDoubleClick={(e) => onTaskPreview?.(task, e)}
        className={cn(
          "group relative space-y-2.5 rounded-xl border-2 p-3 shadow-sm transition-colors cursor-pointer",
          task.priority === "urgent" ? "border-red-500" :
          task.priority === "high" ? "border-amber-500" :
          task.priority === "medium" ? "border-blue-500" :
          "border-slate-300",
          t.tableBg,
          isDark ? "hover:border-[#4be277]/50" : "hover:border-slate-400",
          isSelected &&
            (isDark ? "ring-2 ring-[#4be277]/40 border-[#4be277]" : "ring-2 ring-blue-300 border-blue-400"),
        )}
      >
        <button
        type="button"
        className="absolute left-1.5 top-1.5 flex cursor-grab items-center rounded p-0.5 active:cursor-grabbing"
        onClick={(e) => e.stopPropagation()}
        {...attributes}
        {...listeners}
        aria-label="Drag task"
      >
        <GripVertical className={cn("h-3.5 w-3.5", t.tableCellMuted)} />
      </button>
      <div className="flex items-start justify-between gap-2 pl-4">
        <div className="flex flex-col gap-1">
          <span
            className={cn(
              "text-sm font-medium leading-snug",
              task.completed ? "line-through text-slate-400" : t.tableCell,
            )}
          >
            {task.title}
          </span>
          {task.reviewState && (
            <span className={cn(
              "inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-medium w-fit",
              task.reviewState === "approved" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
            )}>
              {task.reviewState === "approved" ? "Approved" : "Rejected"}
            </span>
          )}
        </div>
        <div onPointerDown={(e) => e.stopPropagation()}>
          <TaskRowMenu
            task={task}
            onDelete={() => onDelete(task.id)}
            onStatusChange={(s) => onUpdate(task.id, { status: s, completed: s === "done" })}
            onDuplicate={() => onDuplicate(task)}
            onEdit={() => onEdit(task)}
            onRename={() => {}}
            onSubmitHours={() => onSubmitHours?.(task.id)}
            onReview={() => onReview?.(task.id)}
            isDark={isDark}
          />
        </div>
      </div>
      {task.subtasks && (
        <div className="flex items-center gap-1.5">
          <div className="flex-1 h-1 bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full bg-emerald-400 rounded-full" style={{ width: `${Math.round((task.subtasks.filter((s: any) => s.done).length / task.subtasks.length) * 100)}%` }} />
          </div>
          <span className="text-[10px] text-slate-400 shrink-0">{task.subtasks.filter((s: any) => s.done).length}/{task.subtasks.length}</span>
        </div>
      )}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <PriorityDot priority={task.priority} />
          <span className={cn("text-[10px] font-medium", pCfg.color)}>{pCfg.label}</span>
        </div>
        <div className="flex items-center gap-2">
          {(task.startDate || task.dueDate) && (
            <span className="text-[10px] text-slate-400 flex items-center gap-1">
              <Calendar className="w-3 h-3 shrink-0" />
              {task.startDate && task.dueDate
                ? `${formatTaskDate(task.startDate)} – ${formatTaskDate(task.dueDate)}`
                : formatTaskDate(task.startDate || task.dueDate)}
            </span>
          )}
          {assignee ? (
            <AvatarBubble member={assignee} />
          ) : teamName ? (
            <span className={cn("text-[10px] font-medium", isDark ? "text-[#bccbb9]" : "text-slate-500")} title={teamName}>
              <Users className="mr-0.5 inline h-3 w-3" />
            </span>
          ) : null}
        </div>
      </div>
      </motion.div>
    </motion.div>
  )
}

function DroppableColumn({
  status,
  cfg,
  items,
  isDark,
  memberMap,
  teamNamesById,
  selectedTaskId,
  onSelectTask,
  onTaskPreview,
  onDelete,
  onUpdate,
  onEdit,
  onDuplicate,
  onAddTask,
  onSubmitHours,
  onReview,
}: any) {
  const { setNodeRef, isOver } = useDroppable({ id: status })
  return (
    <div ref={setNodeRef} className={cn("flex flex-col gap-3 min-w-[180px] rounded-xl p-2 transition-colors", isOver && (isDark ? "bg-[#2e3447]/30" : "bg-slate-50"))}>
      <div className={cn("flex items-center gap-2 px-3 py-2 rounded-lg group", cfg.bg)}>
        <span className={cfg.color}>{cfg.icon}</span>
        <span className={cn("text-xs font-semibold", cfg.color)}>{cfg.label}</span>
        <button onClick={() => onAddTask?.(status)} className="opacity-0 group-hover:opacity-100 p-1 hover:bg-black/5 rounded transition-opacity">
          <Plus className="w-3.5 h-3.5 text-slate-500" />
        </button>
        <span className="ml-auto text-xs font-bold text-slate-400">{items.length}</span>
      </div>
      <div className="space-y-2 min-h-[150px]">
        <AnimatePresence>
          {items.map((task: any) => {
            const assignee = task.assignedTo ? memberMap[task.assignedTo] : null
            const pCfg = PRIORITY_CONFIG[task.priority as Priority]
            const teamName = task.teamId ? teamNamesById[task.teamId] : undefined
            return (
              <DraggableTaskCard
                key={task.id}
                task={task}
                assignee={assignee}
                teamName={teamName}
                pCfg={pCfg}
                isDark={isDark}
                isSelected={selectedTaskId === task.id}
                onSelectTask={onSelectTask}
                onTaskPreview={onTaskPreview}
                onDelete={onDelete}
                onUpdate={onUpdate}
                onEdit={onEdit}
                onDuplicate={onDuplicate}
                onSubmitHours={onSubmitHours}
                onReview={onReview}
              />
            )
          })}
        </AnimatePresence>
      </div>
    </div>
  )
}

function BoardView({
  tasks,
  members,
  teamNamesById,
  selectedTaskId,
  onSelectTask,
  onTaskPreview,
  onDelete,
  onUpdate,
  onEdit,
  onDuplicate,
  showCompleted,
  search,
  isDark,
  onAddTask,
  onSubmitHours,
  onReview,
}: {
  tasks: Task[]
  members: Member[]
  teamNamesById: Record<string, string>
  selectedTaskId: string | null
  onSelectTask: (id: string) => void
  onTaskPreview: (task: Task, event: MouseEvent) => void
  onDelete: (id: string) => void
  onUpdate: (id: string, patch: Partial<Task>) => void
  onEdit: (task: Task) => void
  onDuplicate: (task: Task) => void
  showCompleted: boolean
  search: string
  isDark: boolean
  onAddTask: (status: TaskStatus) => void
  onSubmitHours?: (taskId: string) => void
  onReview?: (taskId: string) => void
}) {
  const memberMap = useMemo(() => Object.fromEntries(members.map((m) => [m.id, m])), [members])

  const columns = useMemo(() => {
    const visible = tasks.filter((t) => {
      if (!showCompleted && (t.completed || t.status === "done")) return false
      if (search && !t.title.toLowerCase().includes(search.toLowerCase())) return false
      return true
    })
    const cols: Record<TaskStatus, Task[]> = { todo: [], in_progress: [], in_review: [], blocked: [], done: [] }
    visible.forEach((t) => cols[t.status].push(t))
    return cols
  }, [tasks, showCompleted, search])

  const visibleColumns = useMemo(() => {
    return BOARD_COLUMNS.filter((status) => showCompleted || status !== "done")
  }, [showCompleted])

  const gridCols = useMemo(() => {
    const count = visibleColumns.length
    if (count === 5) return "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5"
    if (count === 4) return "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
    if (count === 3) return "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
    if (count === 2) return "grid-cols-1 sm:grid-cols-2"
    return "grid-cols-1"
  }, [visibleColumns])

  return (
    <div className={`scrollbar-hide grid min-h-0 flex-1 ${gridCols} gap-3 overflow-auto pb-2`}>
      {BOARD_COLUMNS.map((status) => {
        if (!showCompleted && status === "done") return null
        const cfg = STATUS_CONFIG[status]
        const items = columns[status]
        return (
          <DroppableColumn
            key={status}
            status={status}
            cfg={cfg}
            items={items}
            isDark={isDark}
            memberMap={memberMap}
            teamNamesById={teamNamesById}
            selectedTaskId={selectedTaskId}
            onSelectTask={onSelectTask}
            onTaskPreview={onTaskPreview}
            onDelete={onDelete}
            onUpdate={onUpdate}
            onEdit={onEdit}
            onDuplicate={onDuplicate}
            onAddTask={onAddTask}
            onSubmitHours={onSubmitHours}
            onReview={onReview}
          />
        )
      })}
    </div>
  )
}

const TASK_PROJECT_COLORS = ["#6366f1", "#22c55e", "#f59e0b", "#ec4899", "#14b8a6", "#8b5cf6", "#0ea5e9"]
const MEMBER_COLORS = ["#ef4444", "#f97316", "#eab308", "#22c55e", "#06b6d4", "#3b82f6", "#8b5cf6", "#ec4899"]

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
    priority: (row.priority ?? "medium") as Priority,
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

function mapApiProject(row: Record<string, unknown>, idx: number): Project {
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
  const rows = await getTasks()
  return (rows ?? []).map((r) => mapApiTask(r as unknown as Record<string, unknown>))
}

async function fetchProjectsList(): Promise<Project[]> {
  const [rows, links, allMembers] = await Promise.all([
    getProjects(),
    getProjectMembers(),
    getMembers(),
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
  /** Roles allowed to create tasks */
  const canAddTask = new Set(["employee", "employeel0", "employeel1", "employeel2", "manager", "supermanager", "supermanger", "admin", "superadmin", "owner"]).has(normalizedRole)
  const t = isDark ? dark : light
  const [view, setView] = useState<ViewMode>("list")
  const [selectedProjectId, setSelectedProjectId] = useState<string>("")
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null)
  const [showCompleted, setShowCompleted] = useState(false)
  const { query: search, setQuery: setSearch } = usePageSearch()
  const [syncPulse, setSyncPulse] = useState(false)
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false)
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null)
  const [newTaskStatus, setNewTaskStatus] = useState<TaskStatus>("todo")
  const [newTaskPosition, setNewTaskPosition] = useState<"Top" | "Bottom">("Top")
  const [newTaskTitle, setNewTaskTitle] = useState("")
  const [newTaskDescription, setNewTaskDescription] = useState("")
  const [newTaskPriority, setNewTaskPriority] = useState<Priority>("medium")
  const [newTaskAssigneeId, setNewTaskAssigneeId] = useState<string | null>(null)
  const [newTaskStartDate, setNewTaskStartDate] = useState("")
  const [newTaskDueDate, setNewTaskDueDate] = useState("")
  const [newTaskTeamId, setNewTaskTeamId] = useState<string | null>(null)
  const [newTaskDurationHoursPerDay, setNewTaskDurationHoursPerDay] = useState("")
  const [newTaskOvertimeHoursPerDay, setNewTaskOvertimeHoursPerDay] = useState("")
  const [projectTeams, setProjectTeams] = useState<ProjectTeamOption[]>([])
  const [teamsLoading, setTeamsLoading] = useState(false)
  const [teamsLoadError, setTeamsLoadError] = useState<string | null>(null)
  const [allTeamsById, setAllTeamsById] = useState<Record<string, string>>({})
  const [allMembers, setAllMembers] = useState<Member[]>([])
  const [formAssigneeOptions, setFormAssigneeOptions] = useState<{ value: string; label: string }[]>([])
  const [formAssigneesLoading, setFormAssigneesLoading] = useState(false)
  const [createTaskError, setCreateTaskError] = useState<string | null>(null)
  const [taskPreview, setTaskPreview] = useState<{ taskId: string; anchor: TaskPreviewAnchor } | null>(null)
  const [hoursSubmissionOpen, setHoursSubmissionOpen] = useState(false)
  const [hoursSubmissionTaskId, setHoursSubmissionTaskId] = useState<string | null>(null)
  const [hoursSpent, setHoursSpent] = useState("")
  const [taskHoursList, setTaskHoursList] = useState<TaskHours[]>([])
  const [hoursError, setHoursError] = useState<string | null>(null)
  const [reviewDialogOpen, setReviewDialogOpen] = useState(false)
  const [reviewTaskId, setReviewTaskId] = useState<string | null>(null)
  const [reviewDecision, setReviewDecision] = useState<"approved" | "rejected">("approved")
  const [reviewError, setReviewError] = useState<string | null>(null)
  const [isSavingTask, setIsSavingTask] = useState(false)

  const [isProjectPickerOpen, setIsProjectPickerOpen] = useState(false)
  const isEditingTask = editingTaskId !== null

  function resetTaskForm() {
    setEditingTaskId(null)
    setNewTaskTitle("")
    setNewTaskDescription("")
    setNewTaskPriority("medium")
    setNewTaskAssigneeId(null)
    setNewTaskStartDate("")
    setNewTaskDueDate("")
    setNewTaskTeamId(null)
    setNewTaskDurationHoursPerDay("")
    setNewTaskOvertimeHoursPerDay("")
    setCreateTaskError(null)
  }

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor)
  )

  function handleDragEnd(event: any) {
    const { active, over } = event
    if (!over) return
    const taskId = active.id
    const currentStatus = active.data.current?.status
    const targetStatus = (over.data?.current?.status || over.id) as TaskStatus

    if (currentStatus !== targetStatus && Object.keys(STATUS_CONFIG).includes(targetStatus)) {
      updateTask(taskId as string, { status: targetStatus, completed: targetStatus === "done" })
    }
  }

  function applyTaskToState(mapped: Task, taskId?: string) {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === (taskId ?? mapped.id) ? { ...mapped, completed: mapped.status === "done" } : task,
      ),
    )
  }

  function handleSaveTask() {
    if (!newTaskTitle.trim() || isSavingTask) return
    if (formTeamOptions.length > 0 && !newTaskTeamId) {
      setCreateTaskError("Select a team")
      return
    }

    const durationHoursPerDay = newTaskDurationHoursPerDay.trim() ? Number(newTaskDurationHoursPerDay) : null
    const overtimeHoursPerDay = newTaskOvertimeHoursPerDay.trim() ? Number(newTaskOvertimeHoursPerDay) : null

    const startDate = newTaskStartDate.trim() || null
    const dueDate = newTaskDueDate.trim() || null

    let durationDays: number | null = null
    if (startDate && dueDate) {
      const start = new Date(startDate)
      const end = new Date(dueDate)
      const diffTime = end.getTime() - start.getTime()
      durationDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
      if (durationDays < 0) durationDays = 0
    }

    const completed = newTaskStatus === "done"

    if (editingTaskId) {
      void (async () => {
        setCreateTaskError(null)
        setIsSavingTask(true)
        try {
          await updateTaskApi(editingTaskId, {
            title: newTaskTitle.trim(),
            description: newTaskDescription.trim(),
            teamId: newTaskTeamId,
            status: newTaskStatus,
            priority: newTaskPriority,
            assignedTo: newTaskAssigneeId,
            startDate,
            dueDate,
            durationHoursPerDay,
            durationDays,
            overtimeHoursPerDay,
          })
          const fresh = await getTask(editingTaskId)
          applyTaskToState(mapApiTask(fresh as unknown as Record<string, unknown>), editingTaskId)
          if (completed) setShowCompleted(true)
          setIsTaskModalOpen(false)
          resetTaskForm()
        } catch (error: unknown) {
          console.error("Failed to save task:", error)
          setCreateTaskError(error instanceof Error ? error.message : "Failed to save task")
        } finally {
          setIsSavingTask(false)
        }
      })()
      return
    }

    if (!selectedProjectId) return

    void (async () => {
      setCreateTaskError(null)
      setIsSavingTask(true)
      try {
        const created = await createTask({
          projectId: selectedProjectId,
          teamId: newTaskTeamId,
          title: newTaskTitle.trim(),
          description: newTaskDescription.trim(),
          status: newTaskStatus,
          priority: newTaskPriority,
          assignedTo: newTaskAssigneeId,
          durationHoursPerDay,
          durationDays,
          overtimeHoursPerDay,
          startDate,
          dueDate,
        })
        const fresh = await getTask(created.id)
        const createdTask = mapApiTask(fresh as unknown as Record<string, unknown>)
        setTasks((prev) => {
          if (newTaskPosition === "Top") {
            return [createdTask, ...prev]
          }
          return [...prev, createdTask]
        })
        setIsTaskModalOpen(false)
        resetTaskForm()
      } catch (error: unknown) {
        console.error("Failed to create task:", error)
        setCreateTaskError(error instanceof Error ? error.message : "Failed to create task")
      } finally {
        setIsSavingTask(false)
      }
    })()
  }

  function openTaskModal(status: TaskStatus = "todo") {
    resetTaskForm()
    setNewTaskStatus(status)
    setNewTaskPosition("Top")
    setNewTaskTeamId(projectTeams.length === 1 ? projectTeams[0]!.id : null)
    // If no project is selected yet, show the project picker first
    if (!selectedProjectId) {
      setIsProjectPickerOpen(true)
    } else {
      setIsTaskModalOpen(true)
    }
  }

  function populateTaskForm(task: Task) {
    setNewTaskTitle(task.title)
    setNewTaskDescription(task.description ?? "")
    setNewTaskStatus(task.status)
    setNewTaskPriority(task.priority)
    setNewTaskAssigneeId(task.assignedTo)
    setNewTaskStartDate(toDateInputValue(task.startDate))
    setNewTaskDueDate(toDateInputValue(task.dueDate))
    setNewTaskTeamId(task.teamId)
    setNewTaskDurationHoursPerDay(task.durationHoursPerDay !== null ? String(task.durationHoursPerDay) : "")
    setNewTaskOvertimeHoursPerDay(task.overtimeHoursPerDay !== null ? String(task.overtimeHoursPerDay) : "")
  }

  function openEditTaskModal(task: Task) {
    setEditingTaskId(task.id)
    setCreateTaskError(null)
    populateTaskForm(task)
    setIsTaskModalOpen(true)

    void (async () => {
      try {
        const fresh = await getTask(task.id)
        const mapped = mapApiTask(fresh as unknown as Record<string, unknown>)
        applyTaskToState(mapped, task.id)
        populateTaskForm(mapped)
      } catch (error: unknown) {
        console.error("Failed to load task for edit:", error)
        setCreateTaskError(error instanceof Error ? error.message : "Could not refresh task from server")
      }
    })()
  }

  function handleTaskModalOpenChange(open: boolean) {
    setIsTaskModalOpen(open)
    if (!open) resetTaskForm()
  }

  function openHoursSubmission(taskId: string) {
    setHoursSubmissionTaskId(taskId)
    setHoursSpent("")
    setHoursError(null)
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

  async function handleSubmitHours() {
    if (!hoursSubmissionTaskId || !hoursSpent.trim()) {
      setHoursError("Please enter hours spent")
      return
    }

    const hours = Number(hoursSpent)
    if (isNaN(hours) || hours < 0) {
      setHoursError("Please enter a valid number")
      return
    }

    if (!currentMemberId) {
      setHoursError("Sign in to submit hours")
      return
    }

    try {
      const existingHours = taskHoursList.find((h) => h.userId === currentMemberId)

      if (existingHours) {
        await updateTaskHours(hoursSubmissionTaskId, existingHours.id, { hoursSpent: hours, status: "submitted" })
      } else {
        await createTaskHours({ taskId: hoursSubmissionTaskId, userId: currentMemberId, hoursSpent: hours })
      }

      setHoursSubmissionOpen(false)
      setHoursSpent("")
      setHoursError(null)
      loadTaskHours(hoursSubmissionTaskId)
    } catch (error) {
      console.error("Failed to submit hours:", error)
      setHoursError("Failed to submit hours. Please try again.")
    }
  }

  function openReviewDialog(taskId: string) {
    setReviewTaskId(taskId)
    setReviewDecision("approved")
    setReviewError(null)
    setReviewDialogOpen(true)
  }

  async function handleSubmitReview() {
    if (!reviewTaskId) {
      setReviewError("No task selected for review")
      return
    }

    if (!currentMemberId) {
      setReviewError("Sign in to review tasks")
      return
    }

    try {
      await submitTaskReview(reviewTaskId, reviewDecision, currentMemberId)

      setReviewDialogOpen(false)
      setReviewError(null)

      const fresh = await getTask(reviewTaskId)
      applyTaskToState(mapApiTask(fresh as unknown as Record<string, unknown>), reviewTaskId)
    } catch (error) {
      console.error("Failed to submit review:", error)
      setReviewError(error instanceof Error ? error.message : "Failed to submit review. Please try again.")
    }
  }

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
      setTeamsLoadError(null)
      return
    }
    let cancelled = false
    setTeamsLoading(true)
    setTeamsLoadError(null)
    getProjectTeams(selectedProjectId)
      .then((teams) => {
        if (cancelled) return
        setProjectTeams(teams)
      })
      .catch((error: unknown) => {
        if (cancelled) return
        setProjectTeams([])
        setTeamsLoadError(error instanceof Error ? error.message : "Failed to load project teams")
      })
      .finally(() => {
        if (!cancelled) setTeamsLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [selectedProjectId])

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

  // Restrict project visibility based on role:
  // Owner / SuperAdmin / Admin see all; others only see projects they belong to
  const projectList = useMemo(() => {
    const privilegedRoles = new Set(["owner", "superadmin", "admin"])
    if (privilegedRoles.has(normalizedRole)) return rawProjectList
    if (!currentMemberId) return rawProjectList
    return rawProjectList.filter((p: Project) =>
      p.members.some((m: Member) => m.id === currentMemberId)
    )
  }, [rawProjectList, normalizedRole, currentMemberId])

  const setTasks = (value: Task[] | ((prev: Task[]) => Task[])): void => {
    setTasksListData("tasks", value)
  }

  useEffect(() => {
    if (projectList.length === 0) return
    if (!projectList.some((p: Project) => p.id === selectedProjectId)) {
      setSelectedProjectId(projectList[0]!.id)
    }
  }, [projectList, selectedProjectId])

  const projectsCacheReady = hasCachedData("pm-tasks:projects")
  const activeProject =
    projectList.find((p: Project) => p.id === selectedProjectId) ?? projectList[0] ?? null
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

  const formTeamOptions = useMemo(() => {
    const resolveName = (teamId: string, fallback: string) => allTeamsById[teamId] ?? fallback
    const byId = new Map<string, ProjectTeamOption>()
    for (const team of projectTeams) byId.set(team.id, team)
    if (newTaskTeamId && !byId.has(newTaskTeamId)) {
      byId.set(newTaskTeamId, {
        id: newTaskTeamId,
        name: resolveName(newTaskTeamId, "Assigned team"),
      })
    }
    for (const task of projectTasks) {
      if (task.teamId && !byId.has(task.teamId)) {
        byId.set(task.teamId, {
          id: task.teamId,
          name: resolveName(task.teamId, "Linked team"),
        })
      }
    }
    return [...byId.values()].sort((a, b) => a.name.localeCompare(b.name))
  }, [projectTeams, newTaskTeamId, projectTasks, allTeamsById])

  const teamNamesById = useMemo(
    () => Object.fromEntries(formTeamOptions.map((team) => [team.id, team.name])),
    [formTeamOptions],
  )

  useEffect(() => {
    if (!isTaskModalOpen) {
      setFormAssigneeOptions([])
      return
    }
    let cancelled = false
    setFormAssigneesLoading(true)

    async function buildAssigneeOptions() {
      // Collect team members from the selected team (or all project teams)
      const teamsToQuery = newTaskTeamId ? [newTaskTeamId] : projectTeams.map((t) => t.id)
      const teamMemberSets = await Promise.all(
        teamsToQuery.map((tid) => fetchTeamAssigneeOptions(tid, memberLookups).catch(() => []))
      )
      const seen = new Set<string>()
      let options: { value: string; label: string }[] = []
      for (const opts of teamMemberSets) {
        for (const opt of opts) {
          if (!seen.has(opt.value)) { seen.add(opt.value); options.push(opt) }
        }
      }
      // Also add direct project members not already in the list
      for (const member of projectMembers) {
        if (!seen.has(member.id)) {
          seen.add(member.id)
          options.push({ value: member.id, label: member.name })
        }
      }
      // Keep existing assignee in list even if not in team
      const assigneeId = newTaskAssigneeId
      if (assigneeId && !seen.has(assigneeId)) {
        const member = memberLookups.find((m) => m.id === assigneeId)
        if (member) options = [{ value: member.id, label: member.name }, ...options]
      }
      return options
    }

    buildAssigneeOptions()
      .then((options) => {
        if (!cancelled) setFormAssigneeOptions(options)
      })
      .catch(() => {
        if (!cancelled) setFormAssigneeOptions([])
      })
      .finally(() => {
        if (!cancelled) setFormAssigneesLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [isTaskModalOpen, newTaskTeamId, memberLookups, newTaskAssigneeId, projectTeams, projectMembers])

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

  function deleteTask(id: string) {
    if (selectedTaskId === id) setSelectedTaskId(null)
    if (taskPreview?.taskId === id) setTaskPreview(null)
    // Optimistic update
    setTasks((prev) => prev.filter((task) => task.id !== id))

    // Sync with backend
    deleteTaskApi(id).catch(() => {
      // Re-fetch on error
      getTasks({ projectId: selectedProjectId }).then((fetchedTasks: any[]) => {
        setTasks(fetchedTasks.map(mapApiTask))
      })
    })
  }

  function updateTask(id: string, patch: Partial<Task>) {
    if (patch.status === "done" || patch.completed === true) setShowCompleted(true)

    setTasks((prev) => {
      const exists = prev.some((task) => task.id === id)
      if (!exists) return [...prev, patch as Task]
      return prev.map((task) => (task.id === id ? { ...task, ...patch } : task))
    })

    // Sync with backend
    const apiPayload: Record<string, any> = {}
    if (patch.title !== undefined) apiPayload.title = patch.title
    if (patch.description !== undefined) apiPayload.description = patch.description
    if (patch.status !== undefined) apiPayload.status = patch.status
    if (patch.priority !== undefined) apiPayload.priority = patch.priority
    if (patch.orderIndex !== undefined) apiPayload.orderIndex = patch.orderIndex
    if (patch.assignedTo !== undefined) apiPayload.assignedTo = patch.assignedTo
    if (patch.teamId !== undefined) apiPayload.teamId = patch.teamId
    if (patch.startDate !== undefined) apiPayload.startDate = patch.startDate
    if (patch.dueDate !== undefined) apiPayload.dueDate = patch.dueDate
    if (patch.durationHoursPerDay !== undefined) apiPayload.durationHoursPerDay = patch.durationHoursPerDay
    if (patch.durationDays !== undefined) apiPayload.durationDays = patch.durationDays
    if (patch.overtimeHoursPerDay !== undefined) apiPayload.overtimeHoursPerDay = patch.overtimeHoursPerDay

    updateTaskApi(id, apiPayload)
      .then((updated) => {
        applyTaskToState(mapApiTask(updated as unknown as Record<string, unknown>), id)
      })
      .catch(() => {
        getTasks({ projectId: selectedProjectId }).then((fetchedTasks) => {
          setTasks(fetchedTasks.map((task) => mapApiTask(task as unknown as Record<string, unknown>)))
        })
      })
  }

  function duplicateTask(task: Task) {
    if (!selectedProjectId) return

    void (async () => {
      try {
        const created = await createTask({
          projectId: selectedProjectId,
          teamId: task.teamId,
          title: `${task.title} (copy)`,
          description: task.description,
          status: task.status,
          priority: task.priority,
          assignedTo: task.assignedTo,
          durationHoursPerDay: task.durationHoursPerDay,
          durationDays: task.durationDays,
          overtimeHoursPerDay: task.overtimeHoursPerDay,
          startDate: task.startDate,
          dueDate: task.dueDate,
        })
        const fresh = await getTask(created.id)
        const createdTask = mapApiTask(fresh as unknown as Record<string, unknown>)
        setTasks((prev) => [...prev, createdTask])
        setSelectedTaskId(createdTask.id)
      } catch (error: unknown) {
        console.error("Failed to duplicate task:", error)
      }
    })()
  }

  function addTask() {
    if (!canAddTask) return
    // Always show the project picker so user explicitly picks the project
    resetTaskForm()
    setNewTaskStatus("todo")
    setNewTaskPosition("Top")
    setIsProjectPickerOpen(true)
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

  const VIEW_TABS: { mode: ViewMode; icon: React.ReactNode; label: string }[] = [
    { mode: "list", icon: <List className="h-4 w-4" />, label: "List" },
    { mode: "board", icon: <LayoutGrid className="h-4 w-4" />, label: "Board" },
    { mode: "timeline", icon: <Calendar className="h-4 w-4" />, label: "Calendar" },
  ]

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
                options={projectList.map((p: Project) => ({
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
                <CompletedToggleButton
                  active={showCompleted}
                  onClick={() => setShowCompleted((v) => !v)}
                  isDark={isDark}
                />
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

            <motion.div className="mb-3 flex shrink-0 items-center justify-between gap-4">
              <div className="flex flex-1 items-center gap-3">
                {/* Left side content if needed */}
              </div>

              <div className="flex items-center gap-2">
                {/* Right side actions if needed */}
              </div>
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
      {/* Project picker — shown when Add Task is pressed to let user choose a project first */}
      <Dialog open={isProjectPickerOpen} onOpenChange={setIsProjectPickerOpen}>
        <DialogContent
          className={cn(
            "w-[92vw] max-w-md gap-0 p-6",
            isDark ? "bg-[#151b2d] border-[#2e3447] text-[#dce1fb]" : "",
          )}
        >
          <DialogHeader className="pb-4">
            <DialogTitle className="text-lg font-semibold">Select a project</DialogTitle>
            <p className={cn("text-sm", isDark ? "text-[#bccbb9]" : "text-slate-500")}>
              Choose the project this task belongs to.
            </p>
          </DialogHeader>
          <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
            {projectList.length === 0 ? (
              <p className={cn("text-sm py-4 text-center", isDark ? "text-[#bccbb9]" : "text-slate-500")}>
                No projects available. Ask an admin to add you to a project.
              </p>
            ) : (
              projectList.map((p: Project) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setSelectedProjectId(p.id)
                    setIsProjectPickerOpen(false)
                    setNewTaskTeamId(null)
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
              className={cn(
                "rounded-lg px-5 py-2 text-sm font-medium transition-colors border",
                isDark ? "border-[#2e3447] hover:bg-[#2e3447]" : "border-slate-200 hover:bg-slate-50",
              )}
            >
              Cancel
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isTaskModalOpen} onOpenChange={handleTaskModalOpenChange}>
        <DialogContent
          className={cn(
            "w-[92vw] max-w-2xl gap-0 p-6 sm:max-w-2xl",
            isDark ? "bg-[#151b2d] border-[#2e3447] text-[#dce1fb]" : "",
          )}
        >
          <DialogHeader className="pb-1">
            <DialogTitle className="text-lg font-semibold">
              {isEditingTask ? "Edit task" : "Create new task"}
            </DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-1 gap-x-5 gap-y-4 py-4 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <label className={cn("text-xs font-semibold text-slate-500", isDark && "text-slate-400")}>NAME</label>
              <input
                type="text"
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                className={cn(
                  "w-full rounded-lg border px-3 py-2 text-sm focus:border-blue-500 focus:outline-none",
                  isDark ? "border-[#2e3447] bg-[#191f31]" : "border-slate-200 bg-white",
                )}
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <label className={cn("text-xs font-semibold text-slate-500", isDark && "text-slate-400")}>DESCRIPTION</label>
              <textarea
                value={newTaskDescription}
                onChange={(e) => setNewTaskDescription(e.target.value)}
                rows={2}
                placeholder="Optional details…"
                className={cn(
                  "w-full resize-none rounded-lg border px-3 py-2 text-sm focus:border-blue-500 focus:outline-none",
                  isDark ? "border-[#2e3447] bg-[#191f31]" : "border-slate-200 bg-white",
                )}
              />
            </div>
            <div className="space-y-1.5">
              <label className={cn("text-xs font-semibold text-slate-500", isDark && "text-slate-400")}>
                TEAM {formTeamOptions.length > 0 ? <span className="text-red-500">*</span> : null}
              </label>
              {teamsLoading ? (
                <p className="text-sm text-slate-400">Loading teams…</p>
              ) : teamsLoadError ? (
                <p className="text-sm text-red-500">{teamsLoadError}</p>
              ) : formTeamOptions.length === 0 ? (
                <p className="text-sm text-slate-400">
                  No teams on this project yet. Edit the project → TEAMS tab and link a team first.
                </p>
              ) : (
                <SearchableSelectField
                  value={newTaskTeamId}
                  onChange={(v) => {
                    setNewTaskTeamId(v)
                    setNewTaskAssigneeId(null)
                    setCreateTaskError(null)
                  }}
                  placeholder="Select team"
                  className="w-full"
                  isDark={isDark}
                  options={formTeamOptions.map((team) => ({ value: team.id, label: team.name }))}
                />
              )}
            </div>
            <div className="space-y-1.5">
              <label className={cn("text-xs font-semibold text-slate-500", isDark && "text-slate-400")}>
                DURATION HOURLY / DAY
              </label>
              <input
                type="number"
                min={0}
                step={0.25}
                value={newTaskDurationHoursPerDay}
                onChange={(e) => setNewTaskDurationHoursPerDay(e.target.value)}
                placeholder="e.g. 8"
                className={cn(
                  "w-full rounded-lg border px-3 py-2 text-sm focus:border-blue-500 focus:outline-none",
                  isDark ? "border-[#2e3447] bg-[#191f31]" : "border-slate-200 bg-white",
                )}
              />
            </div>
            <div className="space-y-1.5">
              <label className={cn("text-xs font-semibold text-slate-500", isDark && "text-slate-400")}>
                OVERTIME HOURLY PER DAY
              </label>
              <input
                type="number"
                min={0}
                step={0.25}
                value={newTaskOvertimeHoursPerDay}
                onChange={(e) => setNewTaskOvertimeHoursPerDay(e.target.value)}
                placeholder="e.g. 2"
                className={cn(
                  "w-full rounded-lg border px-3 py-2 text-sm focus:border-blue-500 focus:outline-none",
                  isDark ? "border-[#2e3447] bg-[#191f31]" : "border-slate-200 bg-white",
                )}
              />
            </div>
            <div className="space-y-1.5">
              <label className={cn("text-xs font-semibold text-slate-500", isDark && "text-slate-400")}>LIST</label>
              <SearchableSelectField
                value={newTaskStatus}
                onChange={(v) => v && setNewTaskStatus(v as TaskStatus)}
                placeholder="Select list"
                className="w-full"
                isDark={isDark}
                options={BOARD_COLUMNS.map((col) => ({
                  value: col,
                  label: STATUS_CONFIG[col].label,
                }))}
              />
            </div>
            <div className="space-y-1.5">
              <label className={cn("text-xs font-semibold text-slate-500", isDark && "text-slate-400")}>PRIORITY</label>
              <SearchableSelectField
                value={newTaskPriority}
                onChange={(v) => v && setNewTaskPriority(v as Priority)}
                placeholder="Select priority"
                className="w-full"
                isDark={isDark}
                options={(Object.keys(PRIORITY_CONFIG) as Priority[]).map((p) => ({
                  value: p,
                  label: PRIORITY_CONFIG[p].label,
                }))}
              />
            </div>
            <div className="space-y-1.5">
              <label className={cn("text-xs font-semibold text-slate-500", isDark && "text-slate-400")}>ASSIGNEE</label>
              {formTeamOptions.length > 0 && !newTaskTeamId ? (
                <p className={cn("text-sm", isDark ? "text-[#bccbb9]" : "text-slate-500")}>
                  Select a team first.
                </p>
              ) : formAssigneesLoading ? (
                <p className={cn("text-sm", isDark ? "text-[#bccbb9]" : "text-slate-500")}>Loading members…</p>
              ) : (
                <SearchableSelectField
                  value={newTaskAssigneeId}
                  onChange={(v) => setNewTaskAssigneeId(v)}
                  placeholder={newTaskTeamId ? "Unassigned or member" : "Unassigned"}
                  className="w-full"
                  isDark={isDark}
                  clearable
                  options={[
                    { value: null, label: "Unassigned" },
                    ...formAssigneeOptions,
                  ]}
                />
              )}
            </div>
            <div className="space-y-1.5">
              <label className={cn("text-xs font-semibold text-slate-500", isDark && "text-slate-400")}>START DATE</label>
              <DatePickerField
                value={newTaskStartDate}
                onChange={setNewTaskStartDate}
                placeholder="Select date"
              />
            </div>
            <div className="space-y-1.5">
              <label className={cn("text-xs font-semibold text-slate-500", isDark && "text-slate-400")}>DUE DATE</label>
              <DatePickerField
                value={newTaskDueDate}
                onChange={setNewTaskDueDate}
                placeholder="Select date"
              />
            </div>
            {!isEditingTask ? (
              <div className="space-y-1.5">
                <label className={cn("text-xs font-semibold text-slate-500", isDark && "text-slate-400")}>POSITION</label>
                <SearchableSelectField
                  value={newTaskPosition}
                  onChange={(v) => v && setNewTaskPosition(v as "Top" | "Bottom")}
                  placeholder="Select position"
                  className="w-full"
                  isDark={isDark}
                  options={[
                    { value: "Top", label: "Top" },
                    { value: "Bottom", label: "Bottom" },
                  ]}
                />
              </div>
            ) : null}
          </div>
          {createTaskError ? <p className="text-sm text-red-500 px-1">{createTaskError}</p> : null}
          <DialogFooter className="gap-2">
            <button onClick={() => handleTaskModalOpenChange(false)} className={cn("px-6 py-2.5 rounded-lg text-sm font-medium border transition-colors", isDark ? "border-[#2e3447] hover:bg-[#2e3447]" : "border-slate-200 hover:bg-slate-50")}>
              Cancel
            </button>
            <button
              onClick={handleSaveTask}
              disabled={!newTaskTitle.trim() || (formTeamOptions.length > 0 && !newTaskTeamId) || isSavingTask}
              className={cn("px-6 py-2.5 text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-50", isDark ? "bg-[#4be277] hover:bg-[#4be277]/90 text-black" : "bg-blue-400 hover:bg-blue-500")}
            >
              {isSavingTask ? (isEditingTask ? "Saving…" : "Creating…") : isEditingTask ? "Save" : "Create"}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Hours Submission Dialog */}
      <Dialog open={hoursSubmissionOpen} onOpenChange={setHoursSubmissionOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Submit Hours</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-1.5">
              <label className={cn("text-xs font-semibold text-slate-500", isDark && "text-slate-400")}>
                HOURS SPENT
              </label>
              <input
                type="number"
                min={0}
                step={0.25}
                value={hoursSpent}
                onChange={(e) => setHoursSpent(e.target.value)}
                placeholder="e.g. 4.5"
                className={cn(
                  "w-full rounded-lg border px-3 py-2 text-sm focus:border-blue-500 focus:outline-none",
                  isDark ? "border-[#2e3447] bg-[#191f31]" : "border-slate-200 bg-white",
                )}
              />
            </div>
            {taskHoursList.length > 0 && (
              <div className="space-y-2">
                <label className={cn("text-xs font-semibold text-slate-500", isDark && "text-slate-400")}>
                  SUBMITTED HOURS
                </label>
                <div className="space-y-1">
                  {taskHoursList.map((hours) => (
                    <div key={hours.id} className="flex justify-between text-sm">
                      <span className={isDark ? "text-slate-300" : "text-slate-600"}>{hours.userId}</span>
                      <span className={cn("font-medium", hours.status === "submitted" ? "text-green-600" : "text-slate-500")}>
                        {hours.hoursSpent}h ({hours.status})
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {hoursError && (
              <div className="text-sm text-red-500">{hoursError}</div>
            )}
          </div>
          <DialogFooter>
            <button
              onClick={() => setHoursSubmissionOpen(false)}
              className={cn(
                "px-4 py-2 rounded-lg text-sm font-medium",
                isDark ? "bg-[#2e3447] text-white hover:bg-[#3a4157]" : "bg-slate-100 text-slate-700 hover:bg-slate-200",
              )}
            >
              Cancel
            </button>
            <button
              onClick={handleSubmitHours}
              className={cn(
                "px-4 py-2 rounded-lg text-sm font-medium text-white",
                "bg-blue-600 hover:bg-blue-700",
              )}
            >
              Submit Hours
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Task Review Dialog */}
      <Dialog open={reviewDialogOpen} onOpenChange={setReviewDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Review Task</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-1.5">
              <label className={cn("text-xs font-semibold text-slate-500", isDark && "text-slate-400")}>
                REVIEW DECISION
              </label>
              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => setReviewDecision("approved")}
                  className={cn(
                    "flex-1 px-4 py-2 rounded-lg text-sm font-medium border transition-colors",
                    reviewDecision === "approved"
                      ? "bg-green-600 border-green-600 text-white"
                      : isDark
                      ? "border-[#2e3447] text-[#dce1fb] hover:bg-[#2e3447]"
                      : "border-slate-200 text-slate-700 hover:bg-slate-50",
                  )}
                >
                  Approve
                </button>
                <button
                  type="button"
                  onClick={() => setReviewDecision("rejected")}
                  className={cn(
                    "flex-1 px-4 py-2 rounded-lg text-sm font-medium border transition-colors",
                    reviewDecision === "rejected"
                      ? "bg-red-600 border-red-600 text-white"
                      : isDark
                      ? "border-[#2e3447] text-[#dce1fb] hover:bg-[#2e3447]"
                      : "border-slate-200 text-slate-700 hover:bg-slate-50",
                  )}
                >
                  Reject
                </button>
              </div>
            </div>
            {reviewError && (
              <div className="text-sm text-red-500">{reviewError}</div>
            )}
          </div>
          <DialogFooter>
            <button
              onClick={() => setReviewDialogOpen(false)}
              className={cn(
                "px-4 py-2 rounded-lg text-sm font-medium",
                isDark ? "bg-[#2e3447] text-white hover:bg-[#3a4157]" : "bg-slate-100 text-slate-700 hover:bg-slate-200",
              )}
            >
              Cancel
            </button>
            <button
              onClick={handleSubmitReview}
              className={cn(
                "px-4 py-2 rounded-lg text-sm font-medium text-white",
                reviewDecision === "approved" ? "bg-green-600 hover:bg-green-700" : "bg-red-600 hover:bg-red-700",
              )}
            >
              {reviewDecision === "approved" ? "Approve Task" : "Reject Task"}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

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
