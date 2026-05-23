"use client"

import { useEffect, useMemo, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  List,
  LayoutGrid,
  ChevronDown,
  Plus,
  Copy,
  Search,
  RefreshCw,
  Link2,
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
  Calendar,
  Ban,
} from "lucide-react"
import { cn } from "@/lib/utils"
import {
  getProjects,
  getProjectMembers,
  getTasks,
  createTask,
  updateTask as updateTaskApi,
  deleteTask as deleteTaskApi,
  reorderTasks,
  type TaskSubtask,
} from "@/lib/api"
import { getMembers } from "@/lib/api/members"
import { useTheme } from "@/components/Desktop-APP/theme-context"
import { dark, light } from "@/constants/ui/people"
import { useCachedMultiList } from "@/components/Desktop-APP/people/shared/hooks"
import { hasCachedData } from "@/components/Desktop-APP/people/shared/hooks/list-cache-registry"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSub, DropdownMenuSubTrigger, DropdownMenuSubContent, DropdownMenuPortal, DropdownMenuSeparator } from "@/components/Desktop-APP/ui/dropdown-menu"
import { toolbarEnter, viewSwitch, rowTransition } from "../lib"
import { TasksSkeleton } from "../skeletons"
import { TasksTimelineCalendar } from "../components/tasks-timeline-calendar"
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
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/Desktop-APP/ui/dialog"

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
  dueDate: string | null
  completed: boolean
  orderIndex: number
  subtasks?: TaskSubtask[]
  createdAt: string
  createdBy: string
  updatedBy: string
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

const MEMBERS: Member[] = [
  { id: "m1", name: "Sarah Johnson", avatar: "SJ", color: "#6366f1" },
  { id: "m2", name: "Mike Chen", avatar: "MC", color: "#22c55e" },
  { id: "m3", name: "Emily Davis", avatar: "ED", color: "#f59e0b" },
  { id: "m4", name: "Alex Thompson", avatar: "AT", color: "#ec4899" },
  { id: "m5", name: "Lisa Wang", avatar: "LW", color: "#14b8a6" },
]

const PROJECTS: Project[] = [
  { id: "p1", name: "Frontend Architecture", color: "#6366f1", members: [MEMBERS[0], MEMBERS[1], MEMBERS[2]] },
  { id: "p2", name: "API Development", color: "#22c55e", members: [MEMBERS[1], MEMBERS[4]] },
  { id: "p3", name: "UI/UX Design System", color: "#f59e0b", members: [MEMBERS[2], MEMBERS[3]] },
  { id: "p4", name: "Mobile App", color: "#ec4899", members: [MEMBERS[0], MEMBERS[3], MEMBERS[4]] },
]

const INITIAL_TASKS: Task[] = []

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

function Toggle({ checked, onChange, isDark }: { checked: boolean; onChange: () => void; isDark: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onChange}
      className={cn(
        "relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none",
        checked ? (isDark ? "bg-[#4be277]" : "bg-blue-500") : isDark ? "bg-[#2e3447]" : "bg-slate-200",
      )}
    >
      <span
        className={cn(
          "pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform duration-200",
          checked ? "translate-x-4" : "translate-x-0"
        )}
      />
    </button>
  )
}

function SelectDropdown<T extends string>({
  value,
  onChange,
  options,
  placeholder,
  width = "w-44",
  isDark,
}: {
  value: T | null
  onChange: (v: T | null) => void
  options: { value: T; label: string; meta?: React.ReactNode }[]
  placeholder: string
  width?: string
  isDark: boolean
}) {
  const t = isDark ? dark : light
  const [open, setOpen] = useState(false)
  const selected = options.find((o) => o.value === value)
  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "flex items-center gap-2 rounded-lg border px-3 py-2 text-sm transition-colors",
          t.searchWrap,
          isDark ? "hover:bg-[#2e3447]" : "hover:bg-slate-50",
        )}
      >
        {selected?.meta}
        <span className={cn("max-w-[120px] truncate", t.searchInput)}>{selected?.label ?? placeholder}</span>
        <ChevronDown className={cn("h-3.5 w-3.5 shrink-0", t.searchIcon)} />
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
              className={cn("absolute left-0 top-10 z-20 rounded-xl border py-1 shadow-lg", t.dropdown, width)}
            >
              {value !== null && (
                <button onClick={() => { onChange(null); setOpen(false) }} className="w-full text-left px-3 py-2 text-xs text-slate-400 hover:bg-slate-50">
                  Clear
                </button>
              )}
              {options.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => { onChange(opt.value); setOpen(false) }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 transition-colors"
                >
                  {opt.meta}
                  <span className="truncate">{opt.label}</span>
                  {opt.value === value && (
                    <Check className={cn("ml-auto h-3.5 w-3.5", isDark ? "text-[#4be277]" : "text-blue-500")} />
                  )}
                </button>
              ))}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}

function TaskRowMenu({
  task,
  onDelete,
  onStatusChange,
  onDuplicate,
  onRename,
  isDark,
}: {
  task: Task
  onDelete: () => void
  onStatusChange: (s: TaskStatus) => void
  onDuplicate: () => void
  onRename: () => void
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

        <DropdownMenuContent align="end" className={cn("w-44 rounded-xl border py-1 shadow-lg", t.menuBg)}>
          <DropdownMenuItem
            onClick={(e) => {
              e.stopPropagation()
              onRename()
              close()
            }}
            className={cn("flex w-full items-center gap-2.5 px-3 py-2 text-xs transition-colors rounded-none cursor-pointer", t.menuItem)}
          >
            <Pencil className="w-3.5 h-3.5" /> Rename
          </DropdownMenuItem>

          <DropdownMenuItem
            onClick={(e) => {
              e.stopPropagation()
              onDuplicate()
              close()
            }}
            className={cn("flex w-full items-center gap-2.5 px-3 py-2 text-xs transition-colors rounded-none cursor-pointer", t.menuItem)}
          >
            <Copy className="w-3.5 h-3.5" /> Duplicate
          </DropdownMenuItem>

          <DropdownMenuSub>
            <DropdownMenuSubTrigger
              className={cn("flex w-full items-center gap-2.5 px-3 py-2 text-xs transition-colors rounded-none cursor-pointer", t.menuItem)}
            >
              <Clock className="w-3.5 h-3.5" />
              Change status
            </DropdownMenuSubTrigger>
            <DropdownMenuPortal>
              <DropdownMenuSubContent
                className={cn(
                  "w-40 rounded-xl border py-1 shadow-lg",
                  t.menuBg,
                )}
              >
                {(Object.entries(STATUS_CONFIG) as [TaskStatus, typeof STATUS_CONFIG[TaskStatus]][]).map(([s, cfg]) => (
                  <DropdownMenuItem
                    key={s}
                    onClick={(e) => { e.stopPropagation(); onStatusChange(s); close() }}
                    className={cn("w-full flex items-center gap-2.5 px-3 py-2 text-xs transition-colors cursor-pointer rounded-none hover:bg-slate-50 focus:bg-slate-50", cfg.color, s === task.status && "font-semibold")}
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
            className={cn("flex w-full items-center gap-2.5 px-3 py-2 text-xs transition-colors rounded-none cursor-pointer", t.menuItemDanger)}
          >
            <Trash2 className="w-3.5 h-3.5" /> Delete task
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}

function DraggableListRow({ task, assignee, pCfg, index, isDark, onToggle, editingId, setEditingId, editTitle, setEditTitle, commitRename, onDelete, onUpdate }: any) {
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
      {...attributes}
      {...listeners}
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={rowTransition(index)}
      className={cn("group transition-colors cursor-grab active:cursor-grabbing", t.tableRowHover)}
    >
      <td className="px-5 py-3" onPointerDown={(e) => e.stopPropagation()}>
        <button onClick={() => onToggle(task.id)} className="flex items-center justify-center">
          {task.completed
            ? <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            : <Circle className="w-4 h-4 text-slate-300 hover:text-slate-400 transition-colors" />
          }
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
      <td className="px-4 py-3" onPointerDown={(e) => e.stopPropagation()}>
        {assignee
          ? <div className="flex items-center gap-1.5"><AvatarBubble member={assignee} /><span className="text-xs text-slate-500 truncate">{assignee.name.split(" ")[0]}</span></div>
          : <span className="text-xs text-slate-300">—</span>
        }
      </td>
      <td className="px-4 py-3" onPointerDown={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-1.5">
          <PriorityDot priority={task.priority} />
          <span className={cn("text-xs font-medium", pCfg.color)}>{pCfg.label}</span>
        </div>
      </td>
      <td className="px-4 py-3" onPointerDown={(e) => e.stopPropagation()}>
        {task.dueDate
          ? <span className="text-xs text-slate-500">{new Date(task.dueDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</span>
          : <span className="text-xs text-slate-300">—</span>
        }
      </td>
      <td className="px-4 py-3" onPointerDown={(e) => e.stopPropagation()}>
        <TaskRowMenu
          task={task}
          onDelete={() => onDelete(task.id)}
          onStatusChange={(s) => onUpdate(task.id, { status: s, completed: s === "done" })}
          onDuplicate={() =>
            onUpdate(`${task.id}_dup_${Date.now()}`, {
              ...task,
              id: `${task.id}_dup_${Date.now()}`,
              title: `${task.title} (copy)`,
            })
          }
          onRename={() => {
            setEditingId(task.id)
            setEditTitle(task.title)
          }}
          isDark={isDark}
        />
      </td>
    </motion.tr>
  )
}

function DroppableListGroup({ status, cfg, items, isCollapsed, setCollapsed, isDark, memberMap, onToggle, onDelete, onUpdate, editingId, setEditingId, editTitle, setEditTitle, commitRename, onAddTask }: any) {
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
                  <th className="w-8 px-5 py-2" />
                  <th className="text-left text-[10px] font-semibold text-slate-300 uppercase tracking-wider px-4 py-2">Task</th>
                  <th className="text-left text-[10px] font-semibold text-slate-300 uppercase tracking-wider px-4 py-2 w-28">Assignee</th>
                  <th className="text-left text-[10px] font-semibold text-slate-300 uppercase tracking-wider px-4 py-2 w-24">Priority</th>
                  <th className="text-left text-[10px] font-semibold text-slate-300 uppercase tracking-wider px-4 py-2 w-28">Due date</th>
                  <th className="w-10 px-4 py-2" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {items.map((task: any, index: number) => {
                  const assignee = task.assignedTo ? memberMap[task.assignedTo] : null
                  const pCfg = PRIORITY_CONFIG[task.priority as Priority]
                  return <DraggableListRow key={task.id} task={task} assignee={assignee} pCfg={pCfg} index={index} isDark={isDark} onToggle={onToggle} editingId={editingId} setEditingId={setEditingId} editTitle={editTitle} setEditTitle={setEditTitle} commitRename={commitRename} onDelete={onDelete} onUpdate={onUpdate} />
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
  onToggle,
  onDelete,
  onUpdate,
  showCompleted,
  search,
  isDark,
  onAddTask,
}: {
  tasks: Task[]
  members: Member[]
  onToggle: (id: string) => void
  onDelete: (id: string) => void
  onUpdate: (id: string, patch: Partial<Task>) => void
  showCompleted: boolean
  search: string
  isDark: boolean
  onAddTask: (status: TaskStatus) => void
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
        if (items.length === 0) return null
        const cfg = STATUS_CONFIG[status]
        const isCollapsed = collapsed.has(status)
        return (
          <DroppableListGroup key={status} status={status} cfg={cfg} items={items} isCollapsed={isCollapsed} setCollapsed={setCollapsed} isDark={isDark} memberMap={memberMap} onToggle={onToggle} onDelete={onDelete} onUpdate={onUpdate} editingId={editingId} setEditingId={setEditingId} editTitle={editTitle} setEditTitle={setEditTitle} commitRename={commitRename} onAddTask={onAddTask} />
        )
      })}
    </div>
  )
}

function DraggableTaskCard({ task, assignee, pCfg, isDark, onDelete, onUpdate }: any) {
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
      {...attributes}
      {...listeners}
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className={cn(
        "group space-y-2.5 rounded-xl border p-3 shadow-sm transition-colors cursor-grab active:cursor-grabbing",
        t.tableBorder,
        t.tableBg,
        isDark ? "hover:border-[#4be277]/30" : "hover:border-slate-200",
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <span
          className={cn(
            "text-sm font-medium leading-snug",
            task.completed ? "line-through text-slate-400" : t.tableCell,
          )}
        >
          {task.title}
        </span>
        <div onPointerDown={(e) => e.stopPropagation()}>
          <TaskRowMenu
            task={task}
            onDelete={() => onDelete(task.id)}
            onStatusChange={(s) => onUpdate(task.id, { status: s, completed: s === "done" })}
            onDuplicate={() =>
              onUpdate(`${task.id}_dup_${Date.now()}`, {
                ...task,
                id: `${task.id}_dup_${Date.now()}`,
                title: `${task.title} (copy)`,
              })
            }
            onRename={() => {}}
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
          {task.dueDate && (
            <span className="text-[10px] text-slate-400 flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              {new Date(task.dueDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
            </span>
          )}
          {assignee && <AvatarBubble member={assignee} />}
        </div>
      </div>
    </motion.div>
  )
}

function DroppableColumn({ status, cfg, items, isDark, memberMap, onDelete, onUpdate, onAddTask }: any) {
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
            return <DraggableTaskCard key={task.id} task={task} assignee={assignee} pCfg={pCfg} isDark={isDark} onDelete={onDelete} onUpdate={onUpdate} />
          })}
        </AnimatePresence>
      </div>
    </div>
  )
}

function BoardView({
  tasks,
  members,
  onDelete,
  onUpdate,
  showCompleted,
  search,
  isDark,
  onAddTask,
}: {
  tasks: Task[]
  members: Member[]
  onDelete: (id: string) => void
  onUpdate: (id: string, patch: Partial<Task>) => void
  showCompleted: boolean
  search: string
  isDark: boolean
  onAddTask: (status: TaskStatus) => void
}) {
  const t = isDark ? dark : light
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

  return (
    <div className="scrollbar-hide grid min-h-0 flex-1 grid-cols-5 gap-3 overflow-auto pb-2">
      {BOARD_COLUMNS.map((status) => {
        const cfg = STATUS_CONFIG[status]
        const items = columns[status]
        return (
          <DroppableColumn key={status} status={status} cfg={cfg} items={items} isDark={isDark} memberMap={memberMap} onDelete={onDelete} onUpdate={onUpdate} onAddTask={onAddTask} />
        )
      })}
    </div>
  )
}

const TASK_PROJECT_COLORS = ["#6366f1", "#22c55e", "#f59e0b", "#ec4899", "#14b8a6", "#8b5cf6", "#0ea5e9"]
const MEMBER_COLORS = ["#ef4444", "#f97316", "#eab308", "#22c55e", "#06b6d4", "#3b82f6", "#8b5cf6", "#ec4899"]

function mapApiTask(row: Record<string, unknown>): Task {
  return {
    id: String(row.id ?? ""),
    title: String(row.title ?? "Untitled task"),
    description: String(row.description ?? ""),
    status: (row.status ?? "todo") as TaskStatus,
    priority: (row.priority ?? "medium") as Priority,
    orderIndex: Number(row.orderIndex ?? row.order_index ?? 0),
    assignedTo: (row.assignedTo as string) || (row.assigned_to as string) || null,
    projectId: String(row.projectId ?? row.project_id ?? "p1"),
    dueDate: (row.dueDate as string) || (row.due_date as string) || null,
    completed: (row.status ?? "todo") === "done",
    createdAt: String(row.createdAt ?? row.created_at ?? ""),
    createdBy: String(row.createdBy ?? row.created_by ?? ""),
    updatedBy: String(row.updatedBy ?? row.updated_by ?? ""),
  }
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
  const mapped = (rows ?? []).map((r) => mapApiTask(r as unknown as Record<string, unknown>))
  return mapped
}

async function fetchProjectsList(): Promise<Project[]> {
  const [rows, links, allMembers] = await Promise.all([
    getProjects(),
    getProjectMembers(),
    getMembers(),
  ])
  const memberById = new Map(allMembers.map((m) => [m.id, m]))
  return (rows ?? []).map((row, i) => {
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
}

export function TasksPage() {
  const { isDark } = useTheme()
  const t = isDark ? dark : light
  const [view, setView] = useState<ViewMode>("list")
  const [selectedProjectId, setSelectedProjectId] = useState<string>("")
  const [selectedAssigneeId, setSelectedAssigneeId] = useState<string | null>(null)
  const [showCompleted, setShowCompleted] = useState(false)
  const [search, setSearch] = useState("")
  const [syncPulse, setSyncPulse] = useState(false)
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false)
  const [newTaskStatus, setNewTaskStatus] = useState<TaskStatus>("todo")
  const [newTaskPosition, setNewTaskPosition] = useState<"Top" | "Bottom">("Top")
  const [newTaskTitle, setNewTaskTitle] = useState("")

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor)
  )

  function handleDragEnd(event: any) {
    const { active, over } = event
    if (!over) return
    const taskId = active.id
    const currentStatus = active.data.current?.status
    const targetStatus = over.id as TaskStatus

    if (currentStatus !== targetStatus && Object.keys(STATUS_CONFIG).includes(targetStatus)) {
      updateTask(taskId as string, { status: targetStatus, completed: targetStatus === "done" })
    }
  }

  function handleCreateTask() {
    if (!newTaskTitle.trim() || !selectedProjectId) return

    const createPayload = {
      projectId: selectedProjectId,
      title: newTaskTitle.trim(),
      status: newTaskStatus,
      priority: "medium" as Priority,
      assignedTo: selectedAssigneeId,
      dueDate: null,
    }

    // Create task via API
    createTask(createPayload)
      .then((createdTask: Task) => {
        setTasks((prev) => {
          if (newTaskPosition === "Top") {
            return [createdTask, ...prev]
          } else {
            return [...prev, createdTask]
          }
        })
        setIsTaskModalOpen(false)
        setNewTaskTitle("")
      })
      .catch((error: any) => {
        console.error("Failed to create task:", error)
        // Optionally show error notification here
      })
  }

  function openTaskModal(status: TaskStatus = "todo") {
    setNewTaskStatus(status)
    setNewTaskTitle("")
    setNewTaskPosition("Top")
    setIsTaskModalOpen(true)
  }

  const {
    data: { projects: projectList, tasks },
    setData: setTasksListData,
    isLoading,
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

  useEffect(() => {
    if (projectList.length === 0) return
    if (!projectList.some((p: Project) => p.id === selectedProjectId)) {
      setSelectedProjectId(projectList[0]!.id)
    }
  }, [projectList, selectedProjectId])

  const projectsCacheReady = hasCachedData("pm-tasks:projects")
  const activeProject =
    projectList.find((p: Project) => p.id === selectedProjectId) ?? projectList[0] ?? null
  const projectMembers = activeProject?.members ?? []

  const projectTasks = useMemo(
    () =>
      tasks.filter((task: Task) => {
        if (task.projectId !== selectedProjectId) return false
        if (selectedAssigneeId && task.assignedTo !== selectedAssigneeId) return false
        return true
      }),
    [tasks, selectedProjectId, selectedAssigneeId],
  )

  function toggleTask(id: string) {
    const task = projectTasks.find((t: Task) => t.id === id)
    if (!task) return

    const newStatus: TaskStatus = task.completed ? "todo" : "done"
    if (newStatus === "done") setShowCompleted(true)

    setTasks((prev) =>
      prev.map((t) =>
        t.id === id ? { ...t, completed: !t.completed, status: newStatus } : t,
      ),
    )

    updateTaskApi(id, { status: newStatus }).catch(() => {
      setTasks((prev) =>
        prev.map((t) =>
          t.id === id ? { ...t, completed: task.completed, status: task.status } : t,
        ),
      )
    })
  }

  function deleteTask(id: string) {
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
    if (patch.dueDate !== undefined) apiPayload.dueDate = patch.dueDate

    updateTaskApi(id, apiPayload).catch(() => {
      // Re-fetch on error
      getTasks({ projectId: selectedProjectId }).then((fetchedTasks: any[]) => {
        setTasks(fetchedTasks.map(mapApiTask))
      })
    })
  }

  function addTask() {
    openTaskModal("todo")
  }

  function duplicateProject() {
    const ts = Date.now()
    const clones = tasks
      .filter((task: Task) => task.projectId === selectedProjectId)
      .map((task: Task) => ({ ...task, id: `${task.id}_copy_${ts}`, title: `${task.title} (copy)` }))
    setTasks((prev) => [...prev, ...clones])
  }

  function handleSync() {
    setSyncPulse(true)
    setTimeout(() => setSyncPulse(false), 1200)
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
              <SelectDropdown
                value={selectedProjectId}
                onChange={(v) => {
                  if (v) {
                    setSelectedProjectId(v)
                    setSelectedAssigneeId(null)
                  }
                }}
                placeholder="Project"
                width="w-44"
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
                      className={cn(
                        "flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-all",
                        view === mode ? t.tabActive : t.tabInactive,
                      )}
                    >
                      {icon}
                      <span className="hidden sm:inline">{label}</span>
                    </button>
                  ))}
                </motion.div>
                {view !== "timeline" && (
                  <label className="flex shrink-0 cursor-pointer select-none items-center gap-2">
                    <Toggle checked={showCompleted} onChange={() => setShowCompleted((v) => !v)} isDark={isDark} />
                    <span className={cn("whitespace-nowrap text-xs", t.tableCell)}>Completed</span>
                  </label>
                )}
              </motion.div>

              <motion.div className="flex min-w-0 flex-wrap items-center justify-end gap-2">
                <SelectDropdown
                  value={selectedAssigneeId}
                  onChange={setSelectedAssigneeId}
                  placeholder="Assignee"
                  width="w-40"
                  isDark={isDark}
                  options={projectMembers.map((m: Member) => ({
                    value: m.id,
                    label: m.name,
                    meta: <AvatarBubble member={m} />,
                  }))}
                />
                <button
                  type="button"
                  onClick={duplicateProject}
                  title="Duplicate project"
                  className={cn(
                    "hidden items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium transition-colors xl:flex",
                    t.btnSecondary,
                  )}
                >
                  <Copy className="h-4 w-4 shrink-0" />
                  <span className="hidden 2xl:inline">Duplicate</span>
                </button>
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
                <button
                  type="button"
                  onClick={handleSync}
                  title={syncPulse ? "Syncing now…" : "Sync Hubstaff tasks — next sync will happen soon"}
                  className={cn(
                    "flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-sm font-medium transition-colors",
                    t.searchWrap,
                    isDark ? "hover:bg-[#2e3447]" : "hover:bg-slate-50",
                  )}
                >
                  <motion.span animate={syncPulse ? { rotate: 360 } : {}} transition={{ duration: 0.6 }} className="inline-flex">
                    <RefreshCw className="h-4 w-4 shrink-0" />
                  </motion.span>
                  <span className="hidden lg:inline">Sync</span>
                  <Link2 className={cn("hidden h-3.5 w-3.5 lg:block", t.searchIcon)} />
                </button>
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
                      onToggle={toggleTask}
                      onDelete={deleteTask}
                      onUpdate={updateTask}
                      showCompleted={showCompleted}
                      search={search}
                      isDark={isDark}
                      onAddTask={openTaskModal}
                    />
                  )}
                  {view === "board" && (
                    <BoardView
                      tasks={projectTasks}
                      members={projectMembers}
                      onDelete={deleteTask}
                      onUpdate={updateTask}
                      showCompleted={showCompleted}
                      search={search}
                      isDark={isDark}
                      onAddTask={openTaskModal}
                    />
                  )}
                  {view === "timeline" && (
                    <TasksTimelineCalendar
                      tasks={projectTasks}
                      members={projectMembers}
                      showCompleted={showCompleted}
                      onShowCompletedChange={setShowCompleted}
                      search={search}
                      isDark={isDark}
                    />
                  )}
                </motion.div>
                </DndContext>
              </AnimatePresence>
            </div>
          </>
        )}
      </motion.div>
      <Dialog open={isTaskModalOpen} onOpenChange={setIsTaskModalOpen}>
        <DialogContent className={cn("sm:max-w-md w-[90vw] max-w-[500px]", isDark ? "bg-[#151b2d] border-[#2e3447] text-[#dce1fb]" : "")}>
          <DialogHeader className="pb-2">
            <DialogTitle className="text-lg font-semibold">Create new task</DialogTitle>
          </DialogHeader>
          <div className="py-6 space-y-5">
            <div className="space-y-2">
              <label className={cn("text-xs font-semibold text-slate-500", isDark && "text-slate-400")}>NAME</label>
              <input
                type="text"
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                className={cn("w-full px-4 py-3 border rounded-lg focus:outline-none focus:border-blue-500 text-sm", isDark ? "bg-[#191f31] border-[#2e3447]" : "bg-white border-slate-200")}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className={cn("text-xs font-semibold text-slate-500", isDark && "text-slate-400")}>LIST</label>
                <SelectDropdown
                  value={newTaskStatus}
                  onChange={(v) => v && setNewTaskStatus(v as TaskStatus)}
                  placeholder="Select list"
                  width="w-full"
                  isDark={isDark}
                  options={BOARD_COLUMNS.map((col) => ({
                    value: col,
                    label: STATUS_CONFIG[col].label
                  }))}
                />
              </div>
              <div className="space-y-2">
                <label className={cn("text-xs font-semibold text-slate-500", isDark && "text-slate-400")}>POSITION</label>
                <SelectDropdown
                  value={newTaskPosition}
                  onChange={(v) => v && setNewTaskPosition(v as "Top" | "Bottom")}
                  placeholder="Select position"
                  width="w-full"
                  isDark={isDark}
                  options={[{ value: "Top", label: "Top" }, { value: "Bottom", label: "Bottom" }]}
                />
              </div>
            </div>
          </div>
          <DialogFooter className="gap-2">
            <button onClick={() => setIsTaskModalOpen(false)} className={cn("px-6 py-2.5 rounded-lg text-sm font-medium border transition-colors", isDark ? "border-[#2e3447] hover:bg-[#2e3447]" : "border-slate-200 hover:bg-slate-50")}>
              Cancel
            </button>
            <button onClick={handleCreateTask} disabled={!newTaskTitle.trim()} className={cn("px-6 py-2.5 text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-50", isDark ? "bg-[#4be277] hover:bg-[#4be277]/90 text-black" : "bg-blue-400 hover:bg-blue-500")}>
              Create
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  )
}
