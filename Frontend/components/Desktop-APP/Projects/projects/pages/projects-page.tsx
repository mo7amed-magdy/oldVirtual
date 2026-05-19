"use client"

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
  Calendar,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { getProjects } from "@/lib/api"
import type { Team } from "@/lib/api/teams"
import { useAuth } from "@/components/Desktop-APP/auth-context"
import { MultiSelect } from "@/components/Desktop-APP/people/teams/primitives"
import { fetchUserTeams } from "../lib/fetch-user-teams"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/Desktop-APP/ui/popover"

const MODAL_SCROLL_HIDDEN =
  "min-h-0 flex-1 overflow-y-auto px-7 py-6 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"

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

const projects: Project[] = [
  {
    id: "1", name: "Frontend Architecture", color: "#6366f1", status: "active",
    teams: ["Engineering"], members: 5, memberLimit: 8,
    todos: { done: 12, total: 20 },
    budget: { spent: 4200, total: 8000, currency: "$" },
  },
  {
    id: "2", name: "API Development", color: "#22c55e", status: "active",
    teams: ["Backend", "DevOps"], members: 3, memberLimit: null,
    todos: { done: 8, total: 15 },
    budget: { spent: 2100, total: 5000, currency: "$" },
  },
  {
    id: "3", name: "UI/UX Design System", color: "#f59e0b", status: "active",
    teams: ["Design"], members: 4, memberLimit: 4,
    todos: { done: 22, total: 22 },
    budget: { spent: 3600, total: 6000, currency: "$" },
  },
  {
    id: "4", name: "Mobile App", color: "#ec4899", status: "active",
    teams: ["Mobile", "Design"], members: 6, memberLimit: 10,
    todos: { done: 5, total: 30 },
    budget: null,
  },
  {
    id: "5", name: "Backend Services", color: "#14b8a6", status: "active",
    teams: ["Backend"], members: 2, memberLimit: null,
    todos: { done: 18, total: 25 },
    budget: { spent: 1800, total: 4000, currency: "$" },
  },
  {
    id: "6", name: "Data Pipeline", color: "#8b5cf6", status: "active",
    teams: ["Data", "Backend"], members: 3, memberLimit: 5,
    todos: { done: 9, total: 18 },
    budget: { spent: 900, total: 3000, currency: "$" },
  },
  {
    id: "7", name: "Legacy Migration", color: "#64748b", status: "archived",
    teams: ["Engineering"], members: 4, memberLimit: null,
    todos: { done: 40, total: 40 },
    budget: { spent: 12000, total: 12000, currency: "$" },
  },
  {
    id: "8", name: "v1 Marketing Site", color: "#64748b", status: "archived",
    teams: ["Design", "Marketing"], members: 2, memberLimit: null,
    todos: { done: 15, total: 15 },
    budget: { spent: 2400, total: 2400, currency: "$" },
  },
]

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

function TodoProgress({ done, total }: { done: number; total: number }) {
  const pct = total === 0 ? 0 : Math.round((done / total) * 100)
  const all = pct === 100
  return (
    <div className="flex items-center gap-2">
      <span className={cn("text-xs font-medium", all ? "text-emerald-600" : "text-slate-600")}>
        {done}<span className="text-slate-300 font-normal">/{total}</span>
      </span>
      {all && <span className="text-[10px] bg-emerald-50 text-emerald-600 px-1.5 py-0.5 rounded-full font-medium">Done</span>}
    </div>
  )
}

function MemberLimit({ members, limit }: { members: number; limit: number | null }) {
  if (limit === null) return <span className="text-xs text-slate-400">—</span>
  const atLimit = members >= limit
  return (
    <span className={cn("text-xs font-medium", atLimit ? "text-red-500" : "text-slate-600")}>
      {members}<span className="text-slate-300">/{limit}</span>
    </span>
  )
}

function TeamBadge({ name }: { name: string }) {
  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-100 text-slate-500">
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

function ModalSelect({
  value,
  onChange,
  options,
  placeholder,
  className,
}: {
  value: string
  onChange: (value: string) => void
  options: string[]
  placeholder?: string
  className?: string
}) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={cn(
          "w-full appearance-none rounded-md border border-slate-300 bg-white px-4 py-2.5 pr-10 text-base text-slate-800 focus:border-[#2CA3EA] focus:outline-none",
          value ? "" : "text-slate-400",
          className
        )}
      >
        <option value="">{placeholder ?? "Select an option"}</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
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
    <div className="flex items-center justify-center gap-2.5 text-sm text-slate-700">
      <ToggleSwitch checked={checked} onChange={onChange} />
      {children}
    </div>
  )
}

function ModalCalendarPanel({ onSelect }: { onSelect: (date: string) => void }) {
  return (
    <div className="w-[240px] overflow-hidden rounded-md border border-slate-300 bg-white shadow-lg">
      <div className="flex items-center justify-between bg-[#2CA3EA] px-3 py-2 text-white">
        <ChevronLeft className="h-4 w-4" />
        <span className="text-sm font-semibold">Apr 2026</span>
        <ChevronRight className="h-4 w-4" />
      </div>
      <div className="grid grid-cols-7 gap-y-1 px-2 py-2 text-center text-xs text-slate-500">
        {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((d) => (
          <span key={d} className="py-0.5 font-medium">
            {d}
          </span>
        ))}
        {Array.from({ length: 35 }).map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => onSelect("2026-04-16")}
            className={cn(
              "mx-auto h-7 w-7 rounded text-slate-700 hover:bg-slate-100",
              i === 17 && "bg-[#2CA3EA] text-white hover:bg-[#2CA3EA]"
            )}
          >
            {i < 2 ? "" : i - 1}
          </button>
        ))}
      </div>
    </div>
  )
}

function ModalDateField({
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
  const [open, setOpen] = useState(false)

  return (
    <div className="min-w-0">
      <ModalLabel withInfo={withInfo}>{label}</ModalLabel>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button
            type="button"
            className="flex w-full items-center justify-between rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-700"
          >
            <span className="truncate">{value || "Select date"}</span>
            <Calendar className="h-3.5 w-3.5 shrink-0 text-[#2CA3EA]" />
          </button>
        </PopoverTrigger>
        <PopoverContent className="z-110 w-auto border-0 bg-transparent p-0 shadow-none" align="start" sideOffset={4}>
          <ModalCalendarPanel
            onSelect={(date) => {
              onChange(date)
              setOpen(false)
            }}
          />
        </PopoverContent>
      </Popover>
    </div>
  )
}

function RowMenu({ project, onArchive, onDelete }: { project: Project; onArchive: () => void; onDelete: () => void }) {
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
        onClick={(e) => { e.stopPropagation(); setOpen((v) => !v) }}
        className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
      >
        <MoreHorizontal className="w-4 h-4 text-slate-400" />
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
              className="absolute right-0 top-8 z-20 bg-white rounded-xl border border-slate-100 shadow-lg py-1 w-40"
            >
              {items.map((item) => (
                <button
                  key={item.label}
                  onClick={(e) => { e.stopPropagation(); item.action() }}
                  className={cn(
                    "w-full flex items-center gap-2.5 px-3 py-2 text-xs hover:bg-slate-50 transition-colors text-left",
                    item.danger ? "text-red-500" : "text-slate-600"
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

export function ProjectsPage() {
  const { user } = useAuth()
  const [tab, setTab] = useState<"active" | "archived">("active")
  const [search, setSearch] = useState("")
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [batchOpen, setBatchOpen] = useState(false)
  const [data, setData] = useState<Project[]>(projects)
  useEffect(() => {
    const ac = new AbortController()
    let cancelled = false
    getProjects({ signal: ac.signal })
      .then((rows) => {
        if (cancelled) return
        const mapped = (rows ?? []).map((p: any, idx: number) => ({
          id: p.id,
          name: p.name ?? `Project ${idx + 1}`,
          color: PROJECT_COLOR_POOL[idx % PROJECT_COLOR_POOL.length]!,
          status: p.status === "archived" ? "archived" : "active",
          teams: Array.isArray(p.teams) ? p.teams : [],
          members: typeof p.members === "number" ? p.members : 0,
          memberLimit: typeof p.memberLimit === "number" ? p.memberLimit : null,
          todos: { done: 0, total: 0 },
          budget: null,
        })) as Project[]
        if (mapped.length > 0) setData(mapped)
      })
      .catch(() => {})
    return () => {
      cancelled = true
      ac.abort()
    }
  }, [])

  const [isAddOpen, setIsAddOpen] = useState(false)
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

  function archiveProject(id: string) {
    setData((prev) => prev.map((p) => p.id === id ? { ...p, status: p.status === "active" ? "archived" : "active" } : p))
    setSelected((prev) => { const s = new Set(prev); s.delete(id); return s })
  }

  function deleteProject(id: string) {
    setData((prev) => prev.filter((p) => p.id !== id))
    setSelected((prev) => { const s = new Set(prev); s.delete(id); return s })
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

  function handleSubmitAddProject(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const firstProjectName = addForm.projectNames
      .split("\n")
      .map((name) => name.trim())
      .find(Boolean)
    if (!firstProjectName) return
    const teams = addForm.teams
      .map((teamId) => availableTeams.find((t) => t.id === teamId)?.name)
      .filter((name): name is string => Boolean(name))
    const color = PROJECT_COLOR_POOL[Math.floor(Math.random() * PROJECT_COLOR_POOL.length)]!
    const next: Project = {
      id: `${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
      name: firstProjectName,
      color,
      status: "active",
      teams,
      members: Math.max(addForm.members, 1),
      memberLimit:
        addForm.memberLimit.trim() === "" ? null : Math.max(Number(addForm.memberLimit) || 1, 1),
      todos: { done: 0, total: 0 },
      budget: addForm.hasBudget
        ? {
            spent: Math.max(addForm.budgetSpent, 0),
            total:
              addForm.budgetTotal.trim() === ""
                ? null
                : Math.max(Number(addForm.budgetTotal) || 0, 0),
            currency: "$",
          }
        : null,
    }
    setData((prev) => [next, ...prev])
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
  }

  const selectedInView = filtered.filter((p) => selected.has(p.id)).length

  return (
    <div className="p-6 space-y-5">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col gap-1"
      >
        <h1 className="text-2xl font-bold text-slate-800">Projects</h1>
        <p className="text-slate-500 text-sm">Manage and track all your team projects</p>
      </motion.div>

      {/* Tab Switch */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="inline-flex bg-slate-100 rounded-xl p-1 gap-1"
      >
        {(["active", "archived"] as const).map((t) => (
          <button
            key={t}
            onClick={() => { setTab(t); setSelected(new Set()) }}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all",
              tab === t ? "bg-white shadow-sm text-slate-800" : "text-slate-500 hover:text-slate-700"
            )}
          >
            {t === "active" ? <FolderOpen className="w-4 h-4" /> : <FolderArchive className="w-4 h-4" />}
            {t.charAt(0).toUpperCase() + t.slice(1)}
            <span className={cn(
              "text-[11px] font-semibold px-1.5 py-0.5 rounded-full",
              tab === t ? "bg-[#22C55E]/10 text-[#22C55E]" : "bg-slate-200 text-slate-400"
            )}>
              {counts[t]}
            </span>
          </button>
        ))}
      </motion.div>

      {/* Search + Actions Row */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between"
      >
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects..."
            className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#22C55E]/20 focus:border-[#22C55E]"
          />
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={handleExportProjects}
            className="flex items-center gap-2 px-3.5 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
          >
            <Upload className="w-4 h-4" />
            Export projects
          </button>
          <button
            onClick={() => setIsAddOpen(true)}
            className="flex items-center gap-2 px-3.5 py-2 text-sm font-medium text-white bg-[#22C55E] rounded-lg hover:bg-[#16a34a] transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add project
          </button>
        </div>
      </motion.div>

      {/* Batch Actions Row */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.13 }}
        className="flex items-center gap-3"
      >
        <div className="relative">
          <button
            onClick={() => setBatchOpen((v) => !v)}
            disabled={selectedInView === 0}
            className={cn(
              "flex items-center gap-2 px-3.5 py-2 text-sm font-medium border rounded-lg transition-colors",
              selectedInView > 0
                ? "text-slate-700 bg-white border-slate-200 hover:bg-slate-50"
                : "text-slate-300 bg-slate-50 border-slate-100 cursor-not-allowed"
            )}
          >
            Batch actions
            <ChevronDown className="w-4 h-4" />
          </button>
          <AnimatePresence>
            {batchOpen && selectedInView > 0 && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setBatchOpen(false)} />
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: -4 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: -4 }}
                  transition={{ duration: 0.12 }}
                  className="absolute left-0 top-10 z-20 bg-white rounded-xl border border-slate-100 shadow-lg py-1 w-44"
                >
                  {BATCH_ACTIONS.map((action) => (
                    <button
                      key={action}
                      onClick={() => setBatchOpen(false)}
                      className={cn(
                        "w-full text-left px-3 py-2 text-xs hover:bg-slate-50 transition-colors",
                        action.includes("Delete") ? "text-red-500" : "text-slate-600"
                      )}
                    >
                      {action}
                    </button>
                  ))}
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>
        <span className="text-sm text-slate-400">
          <span className={cn("font-semibold", selectedInView > 0 ? "text-slate-700" : "text-slate-400")}>
            {selectedInView}
          </span>
          /{filtered.length} selected
        </span>
      </motion.div>

      {/* Table */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.16 }}
        className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden"
      >
        <table className="w-full">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100">
              <th className="px-5 py-3 w-10">
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={toggleAll}
                  className="w-4 h-4 rounded border-slate-300 accent-[#22C55E] cursor-pointer"
                />
              </th>
              {[
                { label: "Name", icon: <FolderOpen className="w-3.5 h-3.5" /> },
                { label: "Teams", icon: <Users className="w-3.5 h-3.5" /> },
                { label: "Members", icon: <User className="w-3.5 h-3.5" /> },
                { label: "To-dos", icon: <CheckSquare className="w-3.5 h-3.5" /> },
                { label: "Budget", icon: <DollarSign className="w-3.5 h-3.5" /> },
                { label: "Member limits", icon: <UserCog className="w-3.5 h-3.5" /> },
              ].map((col) => (
                <th
                  key={col.label}
                  className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider"
                >
                  <div className="flex items-center gap-1.5">
                    <span className="text-slate-300">{col.icon}</span>
                    {col.label}
                  </div>
                </th>
              ))}
              <th className="px-4 py-3 w-10" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            <AnimatePresence>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-5 py-16 text-center">
                    <div className="flex flex-col items-center gap-2">
                      <FolderOpen className="w-8 h-8 text-slate-200" />
                      <p className="text-sm text-slate-400">No {tab} projects found</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filtered.map((project, index) => (
                  <motion.tr
                    key={project.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ delay: index * 0.04 }}
                    className={cn(
                      "group hover:bg-slate-50/80 transition-colors",
                      selected.has(project.id) && "bg-[#22C55E]/5"
                    )}
                  >
                    {/* Checkbox */}
                    <td className="px-5 py-3.5">
                      <input
                        type="checkbox"
                        checked={selected.has(project.id)}
                        onChange={() => toggleOne(project.id)}
                        className="w-4 h-4 rounded border-slate-300 accent-[#22C55E] cursor-pointer"
                      />
                    </td>

                    {/* Name */}
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: project.color }} />
                        <span className="text-sm font-medium text-slate-700">{project.name}</span>
                      </div>
                    </td>

                    {/* Teams */}
                    <td className="px-4 py-3.5">
                      <div className="flex flex-wrap gap-1">
                        {project.teams.map((t) => <TeamBadge key={t} name={t} />)}
                      </div>
                    </td>

                    {/* Members */}
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-slate-300" />
                        <span className="text-sm text-slate-600">{project.members}</span>
                      </div>
                    </td>

                    {/* To-dos */}
                    <td className="px-4 py-3.5">
                      <TodoProgress done={project.todos.done} total={project.todos.total} />
                    </td>

                    {/* Budget */}
                    <td className="px-4 py-3.5">
                      {project.budget ? (
                        project.budget.total ? (
                          <BudgetBar spent={project.budget.spent} total={project.budget.total} />
                        ) : (
                          <span className="text-xs text-slate-500">{formatBudget(project.budget.spent)}</span>
                        )
                      ) : (
                        <span className="text-xs text-slate-300">—</span>
                      )}
                    </td>

                    {/* Member limits */}
                    <td className="px-4 py-3.5">
                      <MemberLimit members={project.members} limit={project.memberLimit} />
                    </td>

                    {/* Row actions */}
                    <td className="px-4 py-3.5">
                      <RowMenu
                        project={project}
                        onArchive={() => archiveProject(project.id)}
                        onDelete={() => deleteProject(project.id)}
                      />
                    </td>
                  </motion.tr>
                ))
              )}
            </AnimatePresence>
          </tbody>
        </table>

        {/* Footer */}
        {filtered.length > 0 && (
          <div className="px-5 py-3 border-t border-slate-50 flex items-center justify-between">
            <span className="text-xs text-slate-400">{filtered.length} project{filtered.length !== 1 ? "s" : ""}</span>
            <span className="text-xs text-slate-300">
              {tab === "active" ? "Showing all active projects" : "Showing all archived projects"}
            </span>
          </div>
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
              className="flex h-[min(680px,calc(100vh-2rem))] w-full max-w-2xl flex-col rounded-xl border border-slate-200 bg-white shadow-xl"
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
                        <ModalLabel required withInfo>Project names</ModalLabel>
                        <textarea
                          required
                          value={addForm.projectNames}
                          onChange={(e) => setAddForm((p) => ({ ...p, projectNames: e.target.value }))}
                          rows={3}
                          placeholder="Add project names separated by new lines"
                          className="w-full resize-none rounded-md border border-slate-300 px-4 py-3 text-base text-slate-800 placeholder:text-slate-400 focus:border-[#2CA3EA] focus:outline-none"
                        />
                        <p className="mt-1 text-xs text-slate-500">Create multiple projects by adding project names on separate lines.</p>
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
                      <div className="rounded border border-[#2CA3EA] bg-[#F5FBFF] px-4 py-3 text-base text-slate-700">
                        Moving Project viewers to Users or Managers will move them from a free seat to a paid seat.
                        <span className="ml-1 text-[#2CA3EA]">Learn more</span>
                      </div>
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

                      {budgetLimitsTab === "project-budget" ? (
                        <div className="space-y-4">
                          <div className="grid grid-cols-2 gap-3">
                            <label className="block min-w-0">
                              <ModalLabel required>Type</ModalLabel>
                              <ModalSelect
                                value={addForm.budgetType}
                                onChange={(value) => setAddForm((p) => ({ ...p, budgetType: value }))}
                                placeholder="Select a type"
                                options={["Total cost", "Hours limit", "Amount limit"]}
                                className="px-3 py-2 pr-9 text-sm"
                              />
                            </label>
                            <label className="block min-w-0">
                              <ModalLabel required>Based on</ModalLabel>
                              <ModalSelect
                                value={addForm.budgetBasedOn}
                                onChange={(value) => setAddForm((p) => ({ ...p, budgetBasedOn: value }))}
                                placeholder="Select a rate"
                                options={["Bill rate", "Pay rate"]}
                                className="px-3 py-2 pr-9 text-sm"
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
                              <ModalSelect
                                value={addForm.budgetWhoToNotify}
                                onChange={(value) => setAddForm((p) => ({ ...p, budgetWhoToNotify: value }))}
                                placeholder="Select a type"
                                options={["Org management", "All members"]}
                                className="px-3 py-2 pr-9 text-sm"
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
                              <ModalSelect
                                value={addForm.budgetResets}
                                onChange={(value) => setAddForm((p) => ({ ...p, budgetResets: value }))}
                                options={["Never", "Weekly", "Monthly"]}
                                className="px-3 py-2 pr-9 text-sm"
                              />
                            </label>
                            <ModalDateField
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
                                className="px-3 py-2 text-sm"
                              />
                            </label>
                            <div className="mt-3 grid grid-cols-2 gap-3">
                              <label className="block min-w-0">
                                <ModalLabel required>Type</ModalLabel>
                                <ModalSelect
                                  value={addForm.memberLimitType}
                                  onChange={(value) => setAddForm((p) => ({ ...p, memberLimitType: value }))}
                                  placeholder="Select a type"
                                  options={["Total cost", "Hours limit", "Amount limit"]}
                                  className="px-3 py-2 pr-9 text-sm"
                                />
                              </label>
                              <label className="block min-w-0">
                                <ModalLabel required>Based on</ModalLabel>
                                <ModalSelect
                                  value={addForm.memberLimitBasedOn}
                                  onChange={(value) => setAddForm((p) => ({ ...p, memberLimitBasedOn: value }))}
                                  placeholder="Select a rate"
                                  options={["Bill rate", "Pay rate"]}
                                  className="px-3 py-2 pr-9 text-sm"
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
                                <ModalSelect
                                  value={addForm.memberLimitResets}
                                  onChange={(value) => setAddForm((p) => ({ ...p, memberLimitResets: value }))}
                                  options={["Never", "Weekly", "Monthly"]}
                                  className="px-3 py-2 pr-9 text-sm"
                                />
                              </label>
                              <ModalDateField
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
                        <MultiSelect
                          placeholder={availableTeams.length === 0 ? "No teams available" : "Select teams"}
                          options={availableTeams.map((team) => ({ label: team.name, value: team.id }))}
                          selected={addForm.teams}
                          onChange={(teams) => setAddForm((p) => ({ ...p, teams }))}
                        />
                      )}
                    </label>
                  ) : null}
                </div>

                <div className="flex shrink-0 justify-end gap-3 border-t border-slate-200 px-7 py-4">
                  <button
                    type="button"
                    onClick={() => setIsAddOpen(false)}
                    className="rounded-lg border border-slate-300 px-6 py-2 text-base font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-lg bg-[#2CA3EA] px-7 py-2 text-base font-semibold text-white hover:bg-[#1f8fd3]"
                  >
                    Save
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  )
}

