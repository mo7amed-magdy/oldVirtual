"use client"

import { useState, useMemo, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  List,
  LayoutGrid,
  GanttChartSquare,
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
  Flag,
} from "lucide-react"
import { cn } from "@/lib/utils"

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
  todo: { label: "To do", color: "text-slate-500", bg: "bg-slate-100", icon: <Circle className="w-3.5 h-3.5" /> },
  in_progress: { label: "In progress", color: "text-blue-600", bg: "bg-blue-50", icon: <Clock className="w-3.5 h-3.5" /> },
  review: { label: "In review", color: "text-amber-600", bg: "bg-amber-50", icon: <AlertCircle className="w-3.5 h-3.5" /> },
  done: { label: "Done", color: "text-emerald-600", bg: "bg-emerald-50", icon: <CheckCircle2 className="w-3.5 h-3.5" /> },
}

const PRIORITY_CONFIG: Record<Priority, { label: string; color: string; dot: string }> = {
  low: { label: "Low", color: "text-slate-400", dot: "bg-slate-300" },
  medium: { label: "Medium", color: "text-blue-500", dot: "bg-blue-400" },
  high: { label: "High", color: "text-amber-600", dot: "bg-amber-400" },
  urgent: { label: "Urgent", color: "text-red-500", dot: "bg-red-400" },
}

const BOARD_COLUMNS: TaskStatus[] = ["todo", "in_progress", "review", "done"]

function AvatarBubble({ member, size = "sm" }: { member: Member; size?: "sm" | "md" }) {
  const dim = size === "sm" ? "w-6 h-6 text-[10px]" : "w-7 h-7 text-xs"
  return (
    <div
      className={cn("rounded-full flex items-center justify-center font-semibold text-white shrink-0", dim)}
      style={{ backgroundColor: member.color }}
    >
      {member.avatar}
    </div>
  )
}

function PriorityDot({ priority }: { priority: Priority }) {
  return <div className={cn("w-2 h-2 rounded-full shrink-0", PRIORITY_CONFIG[priority].dot)} />
}

function SelectDropdown<T extends string>({
  value, onChange, options, placeholder, width = "w-44",
}: {
  value: T | null
  onChange: (v: T | null) => void
  options: { value: T; label: string; meta?: React.ReactNode }[]
  placeholder: string
  width?: string
}) {
  const [open, setOpen] = useState(false)
  const selected = options.find((o) => o.value === value)
  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm hover:bg-slate-50 transition-colors"
      >
        {selected?.meta && selected.meta}
        <span className="text-slate-600 truncate max-w-[120px]">{selected?.label ?? placeholder}</span>
        <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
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
              className={cn("absolute left-0 top-10 z-20 bg-white rounded-xl border border-slate-100 shadow-lg py-1", width)}
            >
              {value !== null && (
                <button
                  onClick={() => { onChange(null); setOpen(false) }}
                  className="w-full text-left px-3 py-2 text-xs text-slate-400 hover:bg-slate-50"
                >
                  Clear
                </button>
              )}
              {options.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => { onChange(opt.value); setOpen(false) }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 transition-colors"
                >
                  {opt.meta && opt.meta}
                  <span className="truncate">{opt.label}</span>
                  {opt.value === value && <Check className="w-3.5 h-3.5 text-[#22C55E] ml-auto" />}
                </button>
              ))}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}

function TaskRowMenu({ task, onDelete, onStatusChange, onDuplicate, onRename }: {
  task: Task
  onDelete: () => void
  onStatusChange: (s: TaskStatus) => void
  onDuplicate: () => void
  onRename: () => void
}) {
  const [open, setOpen] = useState(false)
  const [statusOpen, setStatusOpen] = useState(false)

  return (
    <div className="relative">
      <button
        onClick={(e) => { e.stopPropagation(); setOpen((v) => !v); setStatusOpen(false) }}
        className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
      >
        <MoreHorizontal className="w-4 h-4 text-slate-400" />
      </button>
      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => { setOpen(false); setStatusOpen(false) }} />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: -4 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -4 }}
              transition={{ duration: 0.12 }}
              className="absolute right-0 top-8 z-20 bg-white rounded-xl border border-slate-100 shadow-lg py-1 w-44"
            >
              <button
                onClick={(e) => { e.stopPropagation(); onRename(); setOpen(false) }}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-slate-600 hover:bg-slate-50 transition-colors"
              >
                <Pencil className="w-3.5 h-3.5" />Rename
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); onDuplicate(); setOpen(false) }}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-slate-600 hover:bg-slate-50 transition-colors"
              >
                <Copy className="w-3.5 h-3.5" />Duplicate
              </button>
              <div className="relative">
                <button
                  onClick={(e) => { e.stopPropagation(); setStatusOpen((v) => !v) }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-slate-600 hover:bg-slate-50 transition-colors"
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
                      className="absolute right-full top-0 mr-1 z-30 bg-white rounded-xl border border-slate-100 shadow-lg py-1 w-40"
                    >
                      {(Object.entries(STATUS_CONFIG) as [TaskStatus, typeof STATUS_CONFIG[TaskStatus]][]).map(([s, cfg]) => (
                        <button
                          key={s}
                          onClick={(e) => { e.stopPropagation(); onStatusChange(s); setStatusOpen(false); setOpen(false) }}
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
              <div className="my-1 border-t border-slate-100" />
              <button
                onClick={(e) => { e.stopPropagation(); onDelete(); setOpen(false) }}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-red-500 hover:bg-red-50 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />Delete task
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}

function ListView({ tasks, members, onToggle, onDelete, onUpdate, showCompleted, search }: {
  tasks: Task[]
  members: Member[]
  onToggle: (id: string) => void
  onDelete: (id: string) => void
  onUpdate: (id: string, patch: Partial<Task>) => void
  showCompleted: boolean
  search: string
}) {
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

  return (
    <div className="space-y-4">
      {(Object.entries(groups) as [TaskStatus, Task[]][]).map(([status, items]) => {
        if (items.length === 0) return null
        const cfg = STATUS_CONFIG[status]
        const isCollapsed = collapsed.has(status)
        return (
          <div key={status} className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
            <button
              onClick={() => setCollapsed((prev) => { const s = new Set(prev); s.has(status) ? s.delete(status) : s.add(status); return s })}
              className="w-full flex items-center gap-3 px-5 py-3 bg-slate-50 hover:bg-slate-100 transition-colors border-b border-slate-100"
            >
              <span className={cn("flex items-center gap-1.5 text-xs font-semibold", cfg.color)}>
                {cfg.icon}
                {cfg.label}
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
                        <th className="text-left text-[10px] font-semibold text-slate-300 uppercase tracking-wider px-5 py-2 w-8" />
                        <th className="text-left text-[10px] font-semibold text-slate-300 uppercase tracking-wider px-4 py-2">Task</th>
                        <th className="text-left text-[10px] font-semibold text-slate-300 uppercase tracking-wider px-4 py-2 w-28">Assignee</th>
                        <th className="text-left text-[10px] font-semibold text-slate-300 uppercase tracking-wider px-4 py-2 w-24">Priority</th>
                        <th className="text-left text-[10px] font-semibold text-slate-300 uppercase tracking-wider px-4 py-2 w-28">Due date</th>
                        <th className="w-10 px-4 py-2" />
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {items.map((task) => {
                        const assignee = task.assigneeId ? memberMap[task.assigneeId] : null
                        const pCfg = PRIORITY_CONFIG[task.priority]
                        return (
                          <motion.tr
                            key={task.id}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="group hover:bg-slate-50/80 transition-colors"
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
                                    onBlur={() => { onUpdate(task.id, { title: editTitle || task.title }); setEditingId(null) }}
                                    onKeyDown={(e) => { if (e.key === "Enter") { onUpdate(task.id, { title: editTitle || task.title }); setEditingId(null) } if (e.key === "Escape") setEditingId(null) }}
                                    className="text-sm font-medium text-slate-700 bg-slate-50 border border-[#22C55E] rounded px-2 py-0.5 w-full focus:outline-none"
                                  />
                                ) : (
                                  <span className={cn("text-sm font-medium", task.completed ? "line-through text-slate-400" : "text-slate-700")}>
                                    {task.title}
                                  </span>
                                )}
                                {task.subtasks && (
                                  <div className="flex items-center gap-1.5">
                                    <div className="w-12 h-1 bg-slate-100 rounded-full overflow-hidden">
                                      <div
                                        className="h-full bg-emerald-400 rounded-full"
                                        style={{ width: `${Math.round((task.subtasks.filter((s) => s.done).length / task.subtasks.length) * 100)}%` }}
                                      />
                                    </div>
                                    <span className="text-[10px] text-slate-400">
                                      {task.subtasks.filter((s) => s.done).length}/{task.subtasks.length}
                                    </span>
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
                                onDuplicate={() => onUpdate(task.id + "_dup", { ...task, id: `${task.id}_dup_${Date.now()}`, title: `${task.title} (copy)` } as any)}
                                onRename={() => { setEditingId(task.id); setEditTitle(task.title) }}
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

function BoardView({ tasks, members, onToggle, onDelete, onUpdate, showCompleted, search }: {
  tasks: Task[]
  members: Member[]
  onToggle: (id: string) => void
  onDelete: (id: string) => void
  onUpdate: (id: string, patch: Partial<Task>) => void
  showCompleted: boolean
  search: string
}) {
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
    <div className="grid grid-cols-4 gap-4 overflow-x-auto pb-2">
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
                      className="group bg-white rounded-xl border border-slate-100 shadow-sm p-3 space-y-2.5 cursor-pointer hover:border-slate-200 transition-colors"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className={cn("text-sm font-medium leading-snug", task.completed ? "line-through text-slate-400" : "text-slate-700")}>
                          {task.title}
                        </span>
                        <TaskRowMenu
                          task={task}
                          onDelete={() => onDelete(task.id)}
                          onStatusChange={(s) => onUpdate(task.id, { status: s, completed: s === "done" })}
                          onDuplicate={() => onUpdate(`${task.id}_dup_${Date.now()}`, { ...task, id: `${task.id}_dup_${Date.now()}`, title: `${task.title} (copy)` } as any)}
                          onRename={() => {}}
                        />
                      </div>

                      {task.subtasks && (
                        <div className="flex items-center gap-1.5">
                          <div className="flex-1 h-1 bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-emerald-400 rounded-full"
                              style={{ width: `${Math.round((task.subtasks.filter((s) => s.done).length / task.subtasks.length) * 100)}%` }}
                            />
                          </div>
                          <span className="text-[10px] text-slate-400 shrink-0">
                            {task.subtasks.filter((s) => s.done).length}/{task.subtasks.length}
                          </span>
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

function TimelineView({ tasks, members, showCompleted, search }: {
  tasks: Task[]
  members: Member[]
  showCompleted: boolean
  search: string
}) {
  const memberMap = useMemo(() => Object.fromEntries(members.map((m) => [m.id, m])), [members])

  const visible = useMemo(() => tasks.filter((t) => {
    if (!showCompleted && t.completed) return false
    if (search && !t.title.toLowerCase().includes(search.toLowerCase())) return false
    if (!t.dueDate) return false
    return true
  }).sort((a, b) => new Date(a.dueDate!).getTime() - new Date(b.dueDate!).getTime()), [tasks, showCompleted, search])

  const today = new Date()
  const startDate = new Date(today)
  startDate.setDate(today.getDate() - 3)
  const DAYS = 21
  const days = Array.from({ length: DAYS }, (_, i) => {
    const d = new Date(startDate)
    d.setDate(startDate.getDate() + i)
    return d
  })

  const colWidth = 48

  return (
    <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <div style={{ minWidth: `${200 + DAYS * colWidth}px` }}>
          {/* Day headers */}
          <div className="flex border-b border-slate-100 bg-slate-50">
            <div className="w-48 shrink-0 px-4 py-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">Task</div>
            {days.map((d, i) => {
              const isToday = d.toDateString() === today.toDateString()
              return (
                <div
                  key={i}
                  style={{ width: colWidth }}
                  className={cn("shrink-0 text-center py-2 text-[10px] font-semibold", isToday ? "text-[#22C55E]" : "text-slate-400")}
                >
                  <div>{d.toLocaleDateString("en-US", { weekday: "short" })}</div>
                  <div className={cn("w-5 h-5 mx-auto flex items-center justify-center rounded-full text-[10px]", isToday ? "bg-[#22C55E] text-white" : "")}>{d.getDate()}</div>
                </div>
              )
            })}
          </div>

          {/* Task rows */}
          {visible.length === 0 ? (
            <div className="px-5 py-12 text-center text-sm text-slate-400">No tasks with due dates found</div>
          ) : (
            visible.map((task) => {
              const assignee = task.assigneeId ? memberMap[task.assigneeId] : null
              const due = new Date(task.dueDate!)
              const dueIdx = days.findIndex((d) => d.toDateString() === due.toDateString())
              const pCfg = PRIORITY_CONFIG[task.priority]
              const sCfg = STATUS_CONFIG[task.status]

              return (
                <div key={task.id} className="flex items-center border-b border-slate-50 hover:bg-slate-50/60 transition-colors group">
                  <div className="w-48 shrink-0 px-4 py-2.5 flex items-center gap-2">
                    {assignee ? <AvatarBubble member={assignee} /> : <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center"><User className="w-3 h-3 text-slate-400" /></div>}
                    <span className={cn("text-xs font-medium truncate", task.completed ? "line-through text-slate-400" : "text-slate-600")}>{task.title}</span>
                  </div>
                  {days.map((d, i) => {
                    const isBar = i === dueIdx
                    const isToday = d.toDateString() === today.toDateString()
                    return (
                      <div
                        key={i}
                        style={{ width: colWidth }}
                        className={cn("shrink-0 h-10 flex items-center justify-center relative", isToday && "bg-[#22C55E]/5")}
                      >
                        {isBar && (
                          <motion.div
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: 1 }}
                            className={cn("absolute inset-x-1 h-6 rounded-md flex items-center justify-center", sCfg.bg)}
                          >
                            <span className={cn("text-[9px] font-bold", sCfg.color)}>
                              {due.toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                            </span>
                          </motion.div>
                        )}
                        {isToday && !isBar && <div className="w-px h-full bg-[#22C55E]/20 absolute left-1/2" />}
                      </div>
                    )
                  })}
                </div>
              )
            })
          )}
        </div>
      </div>
    </div>
  )
}

export function Tasks() {
  const [view, setView] = useState<ViewMode>("list")
  const [selectedProjectId, setSelectedProjectId] = useState<string>("p1")
  const [selectedAssigneeId, setSelectedAssigneeId] = useState<string | null>(null)
  const [showCompleted, setShowCompleted] = useState(false)
  const [search, setSearch] = useState("")
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS)
  const [syncPulse, setSyncPulse] = useState(false)

  const activeProject = PROJECTS.find((p) => p.id === selectedProjectId) ?? PROJECTS[0]

  const projectTasks = useMemo(() => {
    return tasks.filter((t) => {
      if (t.projectId !== selectedProjectId) return false
      if (selectedAssigneeId && t.assigneeId !== selectedAssigneeId) return false
      return true
    })
  }, [tasks, selectedProjectId, selectedAssigneeId])

  function toggleTask(id: string) {
    setTasks((prev) => prev.map((t) => t.id === id ? { ...t, completed: !t.completed, status: !t.completed ? "done" : "todo" } : t))
  }

  function deleteTask(id: string) {
    setTasks((prev) => prev.filter((t) => t.id !== id))
  }

  function addTask() {
    const newTask: Task = {
      id: `t${Date.now()}`,
      title: "New task",
      status: "todo",
      priority: "medium",
      assigneeId: selectedAssigneeId,
      projectId: selectedProjectId,
      dueDate: null,
      completed: false,
    }
    setTasks((prev) => [...prev, newTask])
    setView("board")
  }

  function updateTask(id: string, patch: Partial<Task>) {
    setTasks((prev) => {
      const existing = prev.find((t) => t.id === id)
      if (!existing) return [...prev, patch as Task]
      return prev.map((t) => t.id === id ? { ...t, ...patch } : t)
    })
  }
    const clonedTasks = tasks.filter((t) => t.projectId === selectedProjectId).map((t) => ({ ...t, id: `${t.id}_copy_${Date.now()}`, title: `${t.title} (copy)` }))
    setTasks((prev) => [...prev, ...clonedTasks])
  }

  function handleSync() {
    setSyncPulse(true)
    setTimeout(() => setSyncPulse(false), 1200)
  }

  const VIEW_TABS: { mode: ViewMode; icon: React.ReactNode; label: string }[] = [
    { mode: "list", icon: <List className="w-4 h-4" />, label: "List" },
    { mode: "board", icon: <LayoutGrid className="w-4 h-4" />, label: "Visual card board" },
    { mode: "timeline", icon: <GanttChartSquare className="w-4 h-4" />, label: "Timeline" },
  ]

  return (
    <div className="p-6 space-y-5">
      {/* Page header */}
      <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold text-slate-800">Tasks</h1>
        <p className="text-slate-500 text-sm">Manage tasks across all your projects</p>
      </motion.div>

      {/* View mode tabs — centered */}
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="flex justify-center">
        <div className="inline-flex bg-slate-100 rounded-xl p-1 gap-1">
          {VIEW_TABS.map(({ mode, icon, label }) => (
            <button
              key={mode}
              onClick={() => setView(mode)}
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all",
                view === mode ? "bg-white shadow-sm text-slate-800" : "text-slate-500 hover:text-slate-700"
              )}
            >
              {icon}
              {label}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Row 1: Project + Assignee | Duplicate + Add task */}
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }} className="flex flex-wrap items-center gap-3">
        {/* Project selector */}
        <SelectDropdown
          value={selectedProjectId as any}
          onChange={(v) => { if (v) setSelectedProjectId(v); setSelectedAssigneeId(null) }}
          placeholder="Select project"
          width="w-56"
          options={PROJECTS.map((p) => ({
            value: p.id,
            label: p.name,
            meta: <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: p.color }} />,
          }))}
        />

        {/* Assignee selector */}
        <SelectDropdown
          value={selectedAssigneeId as any}
          onChange={setSelectedAssigneeId}
          placeholder="Assignee"
          width="w-48"
          options={activeProject.members.map((m) => ({
            value: m.id,
            label: m.name,
            meta: <AvatarBubble member={m} />,
          }))}
        />

        <div className="ml-auto flex items-center gap-2">
          <button
            onClick={duplicateProject}
            className="flex items-center gap-2 px-3.5 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
          >
            <Copy className="w-4 h-4" />
            Duplicate project
          </button>
          <button
            onClick={addTask}
            className="flex items-center gap-2 px-3.5 py-2 text-sm font-medium text-white bg-[#22C55E] rounded-lg hover:bg-[#16a34a] transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add task
          </button>
        </div>
      </motion.div>

      {/* Row 2: Show completed + Search | Sync button */}
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.11 }} className="flex flex-wrap items-center gap-4">
        {/* Show completed toggle */}
        <label className="flex items-center gap-2.5 cursor-pointer select-none group">
          <span
            onClick={() => setShowCompleted((v) => !v)}
            role="switch"
            aria-checked={showCompleted}
            className={cn(
              "relative inline-flex w-9 h-5 shrink-0 rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out cursor-pointer",
              showCompleted ? "bg-[#22C55E]" : "bg-slate-200"
            )}
          >
            <span
              className={cn(
                "pointer-events-none inline-block h-4 w-4 rounded-full bg-white shadow-sm transform transition-transform duration-200 ease-in-out",
                showCompleted ? "translate-x-4" : "translate-x-0"
              )}
            />
          </span>
          <span className="text-sm text-slate-600 group-hover:text-slate-800 transition-colors">Show completed tasks</span>
        </label>

        {/* Search */}
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tasks..."
            className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#22C55E]/20 focus:border-[#22C55E]"
          />
        </div>

        {/* Sync button */}
        <div className="ml-auto flex flex-col items-end gap-0.5">
          <button
            onClick={handleSync}
            className="flex items-center gap-2 px-3.5 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
          >
            <motion.div animate={syncPulse ? { rotate: 360 } : {}} transition={{ duration: 0.6 }}>
              <RefreshCw className="w-4 h-4" />
            </motion.div>
            Sync Hubstaff Tasks
            <Link2 className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-xs bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full font-medium">
              {activeProject.name}
            </span>
          </button>
          <span className="text-[11px] text-slate-400 pr-1">
            {syncPulse ? "Syncing now…" : "Next sync will happen soon"}
          </span>
        </div>
      </motion.div>

      {/* View content */}
      <motion.div key={view} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.18 }}>
        {view === "list" && (
          <ListView tasks={projectTasks} members={activeProject.members} onToggle={toggleTask} onDelete={deleteTask} onUpdate={updateTask} showCompleted={showCompleted} search={search} />
        )}
        {view === "board" && (
          <BoardView tasks={projectTasks} members={activeProject.members} onToggle={toggleTask} onDelete={deleteTask} onUpdate={updateTask} showCompleted={showCompleted} search={search} />
        )}
        {view === "timeline" && (
          <TimelineView tasks={projectTasks} members={activeProject.members} showCompleted={showCompleted} search={search} />
        )}
      </motion.div>
    </div>
  )
}
