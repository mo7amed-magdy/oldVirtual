//components/Projects/project-management.tsx
"use client"

import { useState, useMemo, type FormEvent } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  Search,
  Upload,
  Plus,
  ChevronDown,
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
} from "lucide-react"
import { cn } from "@/lib/utils"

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
  name: string
  teams: string
  members: number
  memberLimit: string
  todoDone: number
  todoTotal: number
  hasBudget: boolean
  budgetSpent: number
  budgetTotal: string
}

const BATCH_ACTIONS = ["Archive selected", "Delete selected", "Export selected", "Set member limit"]
const PROJECT_COLOR_POOL = ["#6366f1", "#22c55e", "#f59e0b", "#ec4899", "#14b8a6", "#8b5cf6", "#0ea5e9"]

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

export function Projects() {
  const [tab, setTab] = useState<"active" | "archived">("active")
  const [search, setSearch] = useState("")
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [batchOpen, setBatchOpen] = useState(false)
  const [data, setData] = useState<Project[]>(projects)
  const [isAddOpen, setIsAddOpen] = useState(false)
  const [addForm, setAddForm] = useState<AddProjectFormState>({
    name: "",
    teams: "Engineering",
    members: 1,
    memberLimit: "",
    todoDone: 0,
    todoTotal: 1,
    hasBudget: true,
    budgetSpent: 0,
    budgetTotal: "5000",
  })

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
    if (!addForm.name.trim()) return
    const teams = addForm.teams
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean)
    const todoTotal = Math.max(addForm.todoTotal, 0)
    const todoDone = Math.min(Math.max(addForm.todoDone, 0), todoTotal)
    const color = PROJECT_COLOR_POOL[Math.floor(Math.random() * PROJECT_COLOR_POOL.length)]!
    const next: Project = {
      id: `${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
      name: addForm.name.trim(),
      color,
      status: "active",
      teams: teams.length > 0 ? teams : ["Engineering"],
      members: Math.max(addForm.members, 1),
      memberLimit:
        addForm.memberLimit.trim() === "" ? null : Math.max(Number(addForm.memberLimit) || 1, 1),
      todos: { done: todoDone, total: todoTotal },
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
    setAddForm({
      name: "",
      teams: "Engineering",
      members: 1,
      memberLimit: "",
      todoDone: 0,
      todoTotal: 1,
      hasBudget: true,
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
              className="w-full max-w-2xl rounded-xl border border-slate-100 bg-white shadow-xl"
            >
              <div className="flex items-center justify-between border-b border-slate-100 p-5">
                <h3 className="text-lg font-semibold text-slate-800">Add project</h3>
                <button
                  onClick={() => setIsAddOpen(false)}
                  className="rounded-lg px-2 py-1 text-sm text-slate-500 hover:bg-slate-100"
                >
                  Close
                </button>
              </div>
              <form onSubmit={handleSubmitAddProject} className="p-5 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="space-y-1.5">
                    <span className="text-xs font-medium text-slate-500">Project name</span>
                    <input
                      value={addForm.name}
                      onChange={(e) => setAddForm((p) => ({ ...p, name: e.target.value }))}
                      required
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#22C55E]/20 focus:border-[#22C55E]"
                      placeholder="New project"
                    />
                  </label>
                  <label className="space-y-1.5">
                    <span className="text-xs font-medium text-slate-500">Teams (comma separated)</span>
                    <input
                      value={addForm.teams}
                      onChange={(e) => setAddForm((p) => ({ ...p, teams: e.target.value }))}
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#22C55E]/20 focus:border-[#22C55E]"
                      placeholder="Engineering, Design"
                    />
                  </label>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <label className="space-y-1.5">
                    <span className="text-xs font-medium text-slate-500">Members</span>
                    <input
                      type="number"
                      min={1}
                      value={addForm.members}
                      onChange={(e) => setAddForm((p) => ({ ...p, members: Number(e.target.value) }))}
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    />
                  </label>
                  <label className="space-y-1.5">
                    <span className="text-xs font-medium text-slate-500">Member limit</span>
                    <input
                      type="number"
                      min={1}
                      value={addForm.memberLimit}
                      onChange={(e) => setAddForm((p) => ({ ...p, memberLimit: e.target.value }))}
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                      placeholder="No limit"
                    />
                  </label>
                  <label className="space-y-1.5">
                    <span className="text-xs font-medium text-slate-500">To-dos done</span>
                    <input
                      type="number"
                      min={0}
                      value={addForm.todoDone}
                      onChange={(e) => setAddForm((p) => ({ ...p, todoDone: Number(e.target.value) }))}
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    />
                  </label>
                  <label className="space-y-1.5">
                    <span className="text-xs font-medium text-slate-500">To-dos total</span>
                    <input
                      type="number"
                      min={0}
                      value={addForm.todoTotal}
                      onChange={(e) => setAddForm((p) => ({ ...p, todoTotal: Number(e.target.value) }))}
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    />
                  </label>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <label className="flex items-center gap-2 text-sm text-slate-600">
                    <input
                      type="checkbox"
                      checked={addForm.hasBudget}
                      onChange={(e) => setAddForm((p) => ({ ...p, hasBudget: e.target.checked }))}
                      className="h-4 w-4 rounded border-slate-300 accent-[#22C55E]"
                    />
                    Has budget
                  </label>
                  <label className="space-y-1.5">
                    <span className="text-xs font-medium text-slate-500">Budget spent ($)</span>
                    <input
                      type="number"
                      min={0}
                      disabled={!addForm.hasBudget}
                      value={addForm.budgetSpent}
                      onChange={(e) => setAddForm((p) => ({ ...p, budgetSpent: Number(e.target.value) }))}
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm disabled:bg-slate-50"
                    />
                  </label>
                  <label className="space-y-1.5">
                    <span className="text-xs font-medium text-slate-500">Budget total ($)</span>
                    <input
                      type="number"
                      min={0}
                      disabled={!addForm.hasBudget}
                      value={addForm.budgetTotal}
                      onChange={(e) => setAddForm((p) => ({ ...p, budgetTotal: e.target.value }))}
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm disabled:bg-slate-50"
                      placeholder="Optional"
                    />
                  </label>
                </div>
                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setIsAddOpen(false)}
                    className="rounded-lg px-4 py-2 text-sm text-slate-600 hover:bg-slate-100"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-lg bg-[#22C55E] px-4 py-2 text-sm font-medium text-white hover:bg-[#16a34a]"
                  >
                    Save project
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


