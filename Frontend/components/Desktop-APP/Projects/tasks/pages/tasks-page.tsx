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
} from "lucide-react"
import { cn } from "@/lib/utils"
import { getProjects, getTasks } from "@/lib/api"
import { useTheme } from "@/components/Desktop-APP/theme-context"
import { dark, light } from "@/constants/ui/people"
import { useCachedMultiList } from "@/components/Desktop-APP/people/shared/hooks"
import { toolbarEnter, viewSwitch, rowTransition } from "../lib/motion"
import { TasksSkeleton } from "../skeletons"
import { TasksTimelineCalendar } from "../components/tasks-timeline-calendar"

type ViewMode = "list" | "board" | "timeline"
type Priority = "low" | "medium" | "high" | "urgent"
type TaskStatus = "todo" | "in_progress" | "review" | "done"

interface Member {
  id: string
  name: string
  avatar: string
  color: string
}

interface Task {
  id: string
  title: string
  status: TaskStatus
  priority: Priority
  assigneeId: string | null
  projectId: string
  dueDate: string | null
  completed: boolean
  subtasks?: { title: string; done: boolean }[]
}

interface Project {
  id: string
  name: string
  color: string
  members: Member[]
}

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

const INITIAL_TASKS: Task[] = [
  { id: "t1", title: "Set up component library", status: "done", priority: "high", assigneeId: "m1", projectId: "p1", dueDate: "2024-01-20", completed: true, subtasks: [{ title: "Install dependencies", done: true }, { title: "Configure Storybook", done: true }] },
  { id: "t2", title: "Design token system", status: "in_progress", priority: "urgent", assigneeId: "m3", projectId: "p1", dueDate: "2024-01-25", completed: false, subtasks: [{ title: "Define color palette", done: true }, { title: "Typography scale", done: false }, { title: "Spacing system", done: false }] },
  { id: "t3", title: "Responsive grid layout", status: "todo", priority: "medium", assigneeId: "m2", projectId: "p1", dueDate: "2024-01-28", completed: false },
  { id: "t4", title: "Dark mode implementation", status: "todo", priority: "low", assigneeId: null, projectId: "p1", dueDate: null, completed: false },
  { id: "t5", title: "Performance audit", status: "review", priority: "high", assigneeId: "m1", projectId: "p1", dueDate: "2024-01-22", completed: false },
  { id: "t6", title: "REST endpoint scaffolding", status: "done", priority: "high", assigneeId: "m2", projectId: "p2", dueDate: "2024-01-18", completed: true },
  { id: "t7", title: "Auth middleware", status: "in_progress", priority: "urgent", assigneeId: "m5", projectId: "p2", dueDate: "2024-01-24", completed: false },
  { id: "t8", title: "Rate limiting setup", status: "todo", priority: "medium", assigneeId: "m2", projectId: "p2", dueDate: "2024-01-30", completed: false },
  { id: "t9", title: "Icon system design", status: "in_progress", priority: "medium", assigneeId: "m3", projectId: "p3", dueDate: "2024-01-26", completed: false },
  { id: "t10", title: "Component documentation", status: "todo", priority: "low", assigneeId: "m4", projectId: "p3", dueDate: null, completed: false },
]

const STATUS_CONFIG: Record<TaskStatus, { label: string; color: string; bg: string; icon: React.ReactNode }> = {
  todo:        { label: "To do",       color: "text-slate-500",  bg: "bg-slate-100", icon: <Circle className="w-3.5 h-3.5" /> },
  in_progress: { label: "In progress", color: "text-blue-600",   bg: "bg-blue-50",   icon: <Clock className="w-3.5 h-3.5" /> },
  review:      { label: "In review",   color: "text-amber-600",  bg: "bg-amber-50",  icon: <AlertCircle className="w-3.5 h-3.5" /> },
  done:        { label: "Done",        color: "text-emerald-600", bg: "bg-emerald-50", icon: <CheckCircle2 className="w-3.5 h-3.5" /> },
}

const PRIORITY_CONFIG: Record<Priority, { label: string; color: string; dot: string }> = {
  low:    { label: "Low",    color: "text-slate-400",  dot: "bg-slate-300" },
  medium: { label: "Medium", color: "text-blue-500",   dot: "bg-blue-400"  },
  high:   { label: "High",   color: "text-amber-600",  dot: "bg-amber-400" },
  urgent: { label: "Urgent", color: "text-red-500",    dot: "bg-red-400"   },
}

const BOARD_COLUMNS: TaskStatus[] = ["todo", "in_progress", "review", "done"]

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
  const [statusOpen, setStatusOpen] = useState(false)

  function close() {
    setOpen(false)
    setStatusOpen(false)
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation()
          setOpen((v) => !v)
          setStatusOpen(false)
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
            <div className="fixed inset-0 z-10" onClick={close} />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: -4 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -4 }}
              transition={{ duration: 0.12 }}
              className={cn("absolute right-0 top-8 z-20 w-44 rounded-xl border py-1 shadow-lg", t.menuBg)}
            >
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  onRename()
                  close()
                }}
                className={cn("flex w-full items-center gap-2.5 px-3 py-2 text-xs transition-colors", t.menuItem)}
              >
                <Pencil className="w-3.5 h-3.5" /> Rename
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  onDuplicate()
                  close()
                }}
                className={cn("flex w-full items-center gap-2.5 px-3 py-2 text-xs transition-colors", t.menuItem)}
              >
                <Copy className="w-3.5 h-3.5" /> Duplicate
              </button>

              {/* Change status with fly-out */}
              <div className="relative">
                <button
                  onClick={(e) => { e.stopPropagation(); setStatusOpen((v) => !v) }}
                  className={cn("flex w-full items-center gap-2.5 px-3 py-2 text-xs transition-colors", t.menuItem)}
                >
                  <Clock className="w-3.5 h-3.5" />
                  Change status
                  <ChevronRight className="w-3 h-3 ml-auto text-slate-400" />
                </button>
                <AnimatePresence>
                  {statusOpen && (
                    <motion.div
                      initial={{ opacity: 0, x: -4 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -4 }}
                      transition={{ duration: 0.1 }}
                      className={cn(
                        "absolute right-full top-0 z-30 mr-1 w-40 rounded-xl border py-1 shadow-lg",
                        t.menuBg,
                      )}
                    >
                      {(Object.entries(STATUS_CONFIG) as [TaskStatus, typeof STATUS_CONFIG[TaskStatus]][]).map(([s, cfg]) => (
                        <button
                          key={s}
                          onClick={(e) => { e.stopPropagation(); onStatusChange(s); close() }}
                          className={cn("w-full flex items-center gap-2.5 px-3 py-2 text-xs hover:bg-slate-50 transition-colors", cfg.color, s === task.status && "font-semibold")}
                        >
                          {cfg.icon}
                          {cfg.label}
                          {s === task.status && <Check className="w-3 h-3 ml-auto" />}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className={cn("my-1 border-t", t.tableBorder)} />

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  onDelete()
                  close()
                }}
                className={cn("flex w-full items-center gap-2.5 px-3 py-2 text-xs transition-colors", t.menuItemDanger)}
              >
                <Trash2 className="w-3.5 h-3.5" /> Delete task
              </button>
            </motion.div>
          </>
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
}: {
  tasks: Task[]
  members: Member[]
  onToggle: (id: string) => void
  onDelete: (id: string) => void
  onUpdate: (id: string, patch: Partial<Task>) => void
  showCompleted: boolean
  search: string
  isDark: boolean
}) {
  const t = isDark ? dark : light
  const [collapsed, setCollapsed] = useState<Set<TaskStatus>>(new Set())
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editTitle, setEditTitle] = useState("")

  const groups = useMemo(() => {
    const visible = tasks.filter((t) => {
      if (!showCompleted && t.completed) return false
      if (search && !t.title.toLowerCase().includes(search.toLowerCase())) return false
      return true
    })
    const g: Record<TaskStatus, Task[]> = { todo: [], in_progress: [], review: [], done: [] }
    visible.forEach((t) => g[t.status].push(t))
    return g
  }, [tasks, showCompleted, search])

  const memberMap = useMemo(() => Object.fromEntries(members.map((m) => [m.id, m])), [members])

  function commitRename(task: Task) {
    onUpdate(task.id, { title: editTitle.trim() || task.title })
    setEditingId(null)
  }

  return (
    <div className="scrollbar-hide min-h-0 flex-1 space-y-4 overflow-y-auto pr-1">
      {(Object.entries(groups) as [TaskStatus, Task[]][]).map(([status, items]) => {
        if (items.length === 0) return null
        const cfg = STATUS_CONFIG[status]
        const isCollapsed = collapsed.has(status)
        return (
          <div
            key={status}
            className={cn("overflow-hidden rounded-lg border shadow-sm", t.tableBorder, t.tableBg)}
          >
            <button
              type="button"
              onClick={() =>
                setCollapsed((prev) => {
                  const s = new Set(prev)
                  if (s.has(status)) s.delete(status)
                  else s.add(status)
                  return s
                })
              }
              className={cn(
                "flex w-full items-center gap-3 border-b px-5 py-3 transition-colors",
                t.tableBorder,
                t.tableHeader,
                isDark ? "hover:bg-[#2e3447]" : "hover:bg-slate-100",
              )}
            >
              <span className={cn("flex items-center gap-1.5 text-xs font-semibold", cfg.color)}>
                {cfg.icon}{cfg.label}
              </span>
              <span className="text-xs text-slate-400 font-medium ml-1">{items.length}</span>
              <div className="ml-auto">
                {isCollapsed ? <ChevronRight className="w-4 h-4 text-slate-400" /> : <ChevronUp className="w-4 h-4 text-slate-400" />}
              </div>
            </button>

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
                      {items.map((task, index) => {
                        const assignee = task.assigneeId ? memberMap[task.assigneeId] : null
                        const pCfg = PRIORITY_CONFIG[task.priority]
                        return (
                          <motion.tr
                            key={task.id}
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={rowTransition(index)}
                            className={cn("group transition-colors", t.tableRowHover)}
                          >
                            <td className="px-5 py-3">
                              <button onClick={() => onToggle(task.id)} className="flex items-center justify-center">
                                {task.completed
                                  ? <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                                  : <Circle className="w-4 h-4 text-slate-300 hover:text-slate-400 transition-colors" />
                                }
                              </button>
                            </td>
                            <td className="px-4 py-3">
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
                                      isDark
                                        ? "border-[#4be277] bg-[#151b2d] text-[#dce1fb]"
                                        : "border-blue-400 bg-slate-50 text-slate-700",
                                    )}
                                  />
                                ) : (
                                  <span
                                    className={cn(
                                      "text-sm font-medium",
                                      task.completed ? "line-through text-slate-400" : t.tableCell,
                                    )}
                                  >
                                    {task.title}
                                  </span>
                                )}
                                {task.subtasks && (
                                  <div className="flex items-center gap-1.5">
                                    <div className="w-12 h-1 bg-slate-100 rounded-full overflow-hidden">
                                      <div className="h-full bg-emerald-400 rounded-full" style={{ width: `${Math.round((task.subtasks.filter((s) => s.done).length / task.subtasks.length) * 100)}%` }} />
                                    </div>
                                    <span className="text-[10px] text-slate-400">{task.subtasks.filter((s) => s.done).length}/{task.subtasks.length}</span>
                                  </div>
                                )}
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              {assignee
                                ? <div className="flex items-center gap-1.5"><AvatarBubble member={assignee} /><span className="text-xs text-slate-500 truncate">{assignee.name.split(" ")[0]}</span></div>
                                : <span className="text-xs text-slate-300">—</span>
                              }
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-1.5">
                                <PriorityDot priority={task.priority} />
                                <span className={cn("text-xs font-medium", pCfg.color)}>{pCfg.label}</span>
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              {task.dueDate
                                ? <span className="text-xs text-slate-500">{new Date(task.dueDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</span>
                                : <span className="text-xs text-slate-300">—</span>
                              }
                            </td>
                            <td className="px-4 py-3">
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
                      })}
                    </tbody>
                  </table>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )
      })}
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
}: {
  tasks: Task[]
  members: Member[]
  onDelete: (id: string) => void
  onUpdate: (id: string, patch: Partial<Task>) => void
  showCompleted: boolean
  search: string
  isDark: boolean
}) {
  const t = isDark ? dark : light
  const memberMap = useMemo(() => Object.fromEntries(members.map((m) => [m.id, m])), [members])

  const columns = useMemo(() => {
    const visible = tasks.filter((t) => {
      if (!showCompleted && t.completed) return false
      if (search && !t.title.toLowerCase().includes(search.toLowerCase())) return false
      return true
    })
    const cols: Record<TaskStatus, Task[]> = { todo: [], in_progress: [], review: [], done: [] }
    visible.forEach((t) => cols[t.status].push(t))
    return cols
  }, [tasks, showCompleted, search])

  return (
    <div className="scrollbar-hide grid min-h-0 flex-1 grid-cols-4 gap-4 overflow-auto pb-2">
      {BOARD_COLUMNS.map((status) => {
        const cfg = STATUS_CONFIG[status]
        const items = columns[status]
        return (
          <div key={status} className="flex flex-col gap-3 min-w-[220px]">
            <div className={cn("flex items-center gap-2 px-3 py-2 rounded-lg", cfg.bg)}>
              <span className={cfg.color}>{cfg.icon}</span>
              <span className={cn("text-xs font-semibold", cfg.color)}>{cfg.label}</span>
              <span className="ml-auto text-xs font-bold text-slate-400">{items.length}</span>
            </div>
            <div className="space-y-2">
              <AnimatePresence>
                {items.map((task) => {
                  const assignee = task.assigneeId ? memberMap[task.assigneeId] : null
                  const pCfg = PRIORITY_CONFIG[task.priority]
                  return (
                    <motion.div
                      key={task.id}
                      layout
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className={cn(
                        "group space-y-2.5 rounded-xl border p-3 shadow-sm transition-colors",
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
                      {task.subtasks && (
                        <div className="flex items-center gap-1.5">
                          <div className="flex-1 h-1 bg-slate-100 rounded-full overflow-hidden">
                            <div className="h-full bg-emerald-400 rounded-full" style={{ width: `${Math.round((task.subtasks.filter((s) => s.done).length / task.subtasks.length) * 100)}%` }} />
                          </div>
                          <span className="text-[10px] text-slate-400 shrink-0">{task.subtasks.filter((s) => s.done).length}/{task.subtasks.length}</span>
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
                })}
              </AnimatePresence>
            </div>
          </div>
        )
      })}
    </div>
  )
}

const TASK_PROJECT_COLORS = ["#6366f1", "#22c55e", "#f59e0b", "#ec4899", "#14b8a6", "#8b5cf6", "#0ea5e9"]

function mapApiTask(row: Record<string, unknown>): Task {
  return {
    id: String(row.id ?? ""),
    title: String(row.title ?? "Untitled task"),
    status: (row.status ?? "todo") as TaskStatus,
    priority: "medium",
    assigneeId: (row.assignedTo as string) || (row.assigned_to as string) || null,
    projectId: String(row.projectId ?? row.project_id ?? "p1"),
    dueDate: (row.dueDate as string) || (row.due_date as string) || null,
    completed: (row.status ?? "todo") === "done",
  }
}

function mapApiProject(row: Record<string, unknown>, idx: number): Project {
  return {
    id: String(row.id ?? `p-${idx}`),
    name: String(row.name ?? `Project ${idx + 1}`),
    color: TASK_PROJECT_COLORS[idx % TASK_PROJECT_COLORS.length]!,
    members: MEMBERS,
  }
}

async function fetchTasksList(): Promise<Task[]> {
  const rows = await getTasks()
  const mapped = (rows ?? []).map((r) => mapApiTask(r as unknown as Record<string, unknown>))
  return mapped.length > 0 ? mapped : INITIAL_TASKS
}

async function fetchProjectsList(): Promise<Project[]> {
  const rows = await getProjects()
  const mapped = (rows ?? []).map((r, i) => mapApiProject(r as unknown as Record<string, unknown>, i))
  return mapped.length > 0 ? mapped : PROJECTS
}

export function TasksPage() {
  const { isDark } = useTheme()
  const t = isDark ? dark : light
  const [view, setView] = useState<ViewMode>("list")
  const [selectedProjectId, setSelectedProjectId] = useState<string>("p1")
  const [selectedAssigneeId, setSelectedAssigneeId] = useState<string | null>(null)
  const [showCompleted, setShowCompleted] = useState(false)
  const [search, setSearch] = useState("")
  const [syncPulse, setSyncPulse] = useState(false)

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
    initialData: { projects: PROJECTS, tasks: INITIAL_TASKS },
  })

  const setTasks = (value: Task[] | ((prev: Task[]) => Task[])): void => {
    setTasksListData("tasks", value)
  }

  useEffect(() => {
    if (projectList.length === 0) return
    if (!projectList.some((p) => p.id === selectedProjectId)) {
      setSelectedProjectId(projectList[0]!.id)
    }
  }, [projectList, selectedProjectId])

  const activeProject = projectList.find((p) => p.id === selectedProjectId) ?? projectList[0]!

  const projectTasks = useMemo(
    () =>
      tasks.filter((task) => {
        if (task.projectId !== selectedProjectId) return false
        if (selectedAssigneeId && task.assigneeId !== selectedAssigneeId) return false
        return true
      }),
    [tasks, selectedProjectId, selectedAssigneeId],
  )

  function toggleTask(id: string) {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id
          ? { ...task, completed: !task.completed, status: !task.completed ? "done" : "todo" }
          : task,
      ),
    )
  }

  function deleteTask(id: string) {
    setTasks((prev) => prev.filter((task) => task.id !== id))
  }

  function updateTask(id: string, patch: Partial<Task>) {
    setTasks((prev) => {
      const exists = prev.some((task) => task.id === id)
      if (!exists) return [...prev, patch as Task]
      return prev.map((task) => (task.id === id ? { ...task, ...patch } : task))
    })
  }

  function addTask() {
    const id = `t${Date.now()}`
    setTasks((prev) => [
      ...prev,
      {
        id,
        title: "New task",
        status: "todo",
        priority: "medium",
        assigneeId: selectedAssigneeId,
        projectId: selectedProjectId,
        dueDate: null,
        completed: false,
      },
    ])
    setView("board")
  }

  function duplicateProject() {
    const ts = Date.now()
    const clones = tasks
      .filter((task) => task.projectId === selectedProjectId)
      .map((task) => ({ ...task, id: `${task.id}_copy_${ts}`, title: `${task.title} (copy)` }))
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
        {isLoading ? (
          <motion.div className="flex min-h-0 flex-1 flex-col" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
            <TasksSkeleton isDark={isDark} fillHeight />
          </motion.div>
        ) : (
          <>
            <motion.div
              layout
              className="mb-2 grid shrink-0 grid-cols-1 gap-2 [grid-template-areas:'center''left''right'] md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] md:items-center md:[grid-template-areas:'left_center_right']"
            >
              <motion.div className="[grid-area:left] flex min-w-0 flex-wrap items-center gap-2">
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
                options={projectList.map((p) => ({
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

              <motion.div
                layout
                className="[grid-area:center] flex flex-wrap items-center justify-center gap-2.5"
              >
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

              <motion.div className="[grid-area:right] flex min-w-0 flex-wrap items-center justify-end gap-2">
                <SelectDropdown
                  value={selectedAssigneeId}
                  onChange={setSelectedAssigneeId}
                  placeholder="Assignee"
                  width="w-40"
                  isDark={isDark}
                  options={activeProject.members.map((m) => ({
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

            <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.div key={view} {...viewSwitch} className="flex min-h-0 flex-1 flex-col">
                  {view === "list" && (
                    <ListView
                      tasks={projectTasks}
                      members={activeProject.members}
                      onToggle={toggleTask}
                      onDelete={deleteTask}
                      onUpdate={updateTask}
                      showCompleted={showCompleted}
                      search={search}
                      isDark={isDark}
                    />
                  )}
                  {view === "board" && (
                    <BoardView
                      tasks={projectTasks}
                      members={activeProject.members}
                      onDelete={deleteTask}
                      onUpdate={updateTask}
                      showCompleted={showCompleted}
                      search={search}
                      isDark={isDark}
                    />
                  )}
                  {view === "timeline" && (
                    <TasksTimelineCalendar
                      tasks={projectTasks}
                      members={activeProject.members}
                      showCompleted={showCompleted}
                      onShowCompletedChange={setShowCompleted}
                      search={search}
                      isDark={isDark}
                    />
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </>
        )}
      </motion.div>
    </motion.div>
  )
}
