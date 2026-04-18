"use client"

import { useState, useMemo } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  Search, Plus, Settings, X, Check, ChevronDown,
  Info, MoreHorizontal, Pencil, Trash2, Users,
} from "lucide-react"
import { cn } from "@/lib/utils"

// ─── Types ──────────────────────────────────────────────────────────────────

interface Team {
  id: string
  name: string
  members: { name: string; avatar: string; color: string }[]
  projects: string[]
  leads: string[]
}

// ─── Data ────────────────────────────────────────────────────────────────────

const ALL_MEMBERS = [
  { name: "Sarah Johnson", avatar: "SJ", color: "#6366f1" },
  { name: "Mike Chen", avatar: "MC", color: "#22c55e" },
  { name: "Emily Davis", avatar: "ED", color: "#f59e0b" },
  { name: "Alex Thompson", avatar: "AT", color: "#ec4899" },
  { name: "Lisa Wang", avatar: "LW", color: "#14b8a6" },
  { name: "Jordan Lee", avatar: "JL", color: "#8b5cf6" },
]

const ALL_PROJECTS = [
  "Frontend Architecture", "API Development", "UI/UX Design System",
  "Mobile App", "Backend Services", "Data Pipeline",
]

const INITIAL_TEAMS: Team[] = [
  {
    id: "t1", name: "Engineering",
    members: [ALL_MEMBERS[0], ALL_MEMBERS[1], ALL_MEMBERS[3]],
    projects: ["Frontend Architecture", "API Development"],
    leads: ["Sarah Johnson"],
  },
  {
    id: "t2", name: "Design",
    members: [ALL_MEMBERS[2], ALL_MEMBERS[4]],
    projects: ["UI/UX Design System"],
    leads: ["Emily Davis"],
  },
  {
    id: "t3", name: "Backend",
    members: [ALL_MEMBERS[1], ALL_MEMBERS[3]],
    projects: ["Backend Services", "API Development"],
    leads: ["Mike Chen"],
  },
]

// ─── Shared ──────────────────────────────────────────────────────────────────

function AvatarStack({ members, max = 4 }: { members: { avatar: string; color: string; name: string }[]; max?: number }) {
  const visible = members.slice(0, max)
  const extra = members.length - max
  return (
    <div className="flex items-center">
      {visible.map((m, i) => (
        <div key={i} title={m.name}
          className="w-7 h-7 rounded-full border-2 border-white flex items-center justify-center text-[10px] font-bold text-white shrink-0"
          style={{ backgroundColor: m.color, marginLeft: i === 0 ? 0 : -8, zIndex: visible.length - i }}>
          {m.avatar}
        </div>
      ))}
      {extra > 0 && (
        <div className="w-7 h-7 rounded-full border-2 border-white bg-slate-200 flex items-center justify-center text-[10px] font-bold text-slate-500 shrink-0" style={{ marginLeft: -8 }}>
          +{extra}
        </div>
      )}
    </div>
  )
}

function Tooltip({ text, children }: { text: string; children: React.ReactNode }) {
  const [show, setShow] = useState(false)
  return (
    <div className="relative inline-flex items-center" onMouseEnter={() => setShow(true)} onMouseLeave={() => setShow(false)}>
      {children}
      <AnimatePresence>
        {show && (
          <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 4 }} transition={{ duration: 0.12 }}
            className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-52 bg-slate-700 text-white text-xs rounded-lg px-3 py-2 text-center leading-relaxed z-50 pointer-events-none">
            {text}
            <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-slate-700" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// ─── Multi-select dropdown ────────────────────────────────────────────────────

function MultiSelect({ placeholder, options, selected, onChange }: {
  placeholder: string
  options: { label: string; meta?: React.ReactNode }[]
  selected: string[]
  onChange: (v: string[]) => void
}) {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState("")
  const filtered = options.filter(o => o.label.toLowerCase().includes(search.toLowerCase()))

  function toggle(label: string) {
    onChange(selected.includes(label) ? selected.filter(x => x !== label) : [...selected, label])
  }

  return (
    <div className="relative">
      <div
        onClick={() => setOpen(v => !v)}
        className={cn("w-full min-h-[42px] px-3 py-2 border rounded-lg cursor-pointer hover:border-blue-400 transition-colors flex flex-wrap gap-1 items-center",
          open ? "border-blue-400 ring-1 ring-blue-400" : "border-slate-200")}
      >
        {selected.length === 0 ? (
          <span className="text-sm text-slate-400">{placeholder}</span>
        ) : (
          selected.map(s => (
            <span key={s} className="flex items-center gap-1 px-2 py-0.5 bg-blue-50 text-blue-600 rounded-full text-xs font-medium">
              {s}
              <button type="button" onClick={e => { e.stopPropagation(); toggle(s) }}><X className="w-3 h-3" /></button>
            </span>
          ))
        )}
      </div>
      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
            <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.1 }}
              className="absolute left-0 top-full mt-1 z-20 w-full bg-white rounded-xl border border-slate-100 shadow-lg overflow-hidden">
              <div className="p-2 border-b border-slate-50">
                <input autoFocus value={search} onChange={e => setSearch(e.target.value)} placeholder="Search…"
                  className="w-full px-2 py-1.5 text-sm bg-slate-50 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-400" />
              </div>
              <div className="max-h-44 overflow-y-auto py-1">
                {filtered.length === 0 ? (
                  <p className="px-3 py-2 text-sm text-slate-400">No results</p>
                ) : filtered.map(opt => (
                  <button key={opt.label} type="button" onClick={() => toggle(opt.label)}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 transition-colors">
                    <div className={cn("w-4 h-4 rounded border-2 flex items-center justify-center shrink-0 transition-colors", selected.includes(opt.label) ? "bg-blue-500 border-blue-500" : "border-slate-300")}>
                      {selected.includes(opt.label) && <Check className="w-2.5 h-2.5 text-white" />}
                    </div>
                    {opt.meta && opt.meta}
                    <span className="truncate">{opt.label}</span>
                  </button>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}

// ─── Add Team Modal (3-step) ──────────────────────────────────────────────────

const STEPS = [
  { n: 1, label: "CREATE TEAM" },
  { n: 2, label: "ADD MEMBERS" },
  { n: 3, label: "ADD PROJECTS" },
]

function Stepper({ step }: { step: number }) {
  return (
    <div className="flex items-start justify-center gap-0 mb-6">
      {STEPS.map((s, i) => {
        const done = step > s.n
        const active = step === s.n
        return (
          <div key={s.n} className="flex items-start">
            {/* Step circle + label */}
            <div className="flex flex-col items-center gap-2 w-28">
              <div className={cn(
                "w-9 h-9 rounded-full border-2 flex items-center justify-center text-sm font-semibold transition-colors",
                done ? "bg-emerald-500 border-emerald-500 text-white" : active ? "bg-white border-blue-400 text-blue-500" : "bg-white border-slate-200 text-slate-400"
              )}>
                {done ? <Check className="w-4 h-4" /> : s.n}
              </div>
              <span className={cn("text-[10px] font-bold tracking-wider uppercase text-center leading-tight whitespace-nowrap",
                active ? "text-blue-500" : done ? "text-slate-400" : "text-slate-400")}>
                {s.label}
              </span>
            </div>
            {/* Connector line between steps */}
            {i < STEPS.length - 1 && (
              <div className="w-28 h-0.5 mt-[18px] relative">
                <div className="absolute inset-0 bg-slate-200 rounded-full" />
                <motion.div className="absolute inset-y-0 left-0 bg-emerald-500 rounded-full" initial={{ width: 0 }} animate={{ width: done ? "100%" : "0%" }} transition={{ duration: 0.4 }} />
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

function AddTeamModal({ onClose, onSave }: { onClose: () => void; onSave: (team: Omit<Team, "id">) => void }) {
  const [step, setStep] = useState(1)
  const [teamName, setTeamName] = useState("")
  const [selectedMembers, setSelectedMembers] = useState<string[]>([])
  const [selectedLeads, setSelectedLeads] = useState<string[]>([])
  const [selectedProjects, setSelectedProjects] = useState<string[]>([])
  const [scheduleReport, setScheduleReport] = useState(true)

  function handleNext() { if (step < 3) setStep(s => s + 1) }
  function handleBack() { if (step > 1) setStep(s => s - 1) }
  function handleSave() {
    if (!teamName.trim()) return
    onSave({
      name: teamName,
      members: ALL_MEMBERS.filter(m => selectedMembers.includes(m.name)),
      projects: selectedProjects,
      leads: selectedLeads,
    })
    onClose()
  }

  const memberOptions = ALL_MEMBERS.map(m => ({
    label: m.name,
    meta: <div className="w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-bold text-white shrink-0" style={{ backgroundColor: m.color }}>{m.avatar}</div>,
  }))

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-6" onClick={onClose}>
      <motion.div
        initial={{ scale: 0.96, y: 12, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.96, y: 12, opacity: 0 }}
        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
        className="bg-white rounded-2xl w-full max-w-[520px] shadow-2xl flex flex-col overflow-hidden"
        style={{ height: 480 }}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-7 pt-6 pb-2 shrink-0">
          <h2 className="text-xl font-bold text-slate-800">New team</h2>
          <button onClick={onClose} className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors">
            <X className="w-5 h-5 text-slate-400" />
          </button>
        </div>

        {/* Stepper */}
        <div className="px-7 pt-4 pb-0 shrink-0">
          <Stepper step={step} />
        </div>

        {/* Body — fixed height, scrollable if needed */}
        <div className="px-7 pb-4 flex-1 overflow-y-auto">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.18 }}
                className="space-y-4 pt-2">
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 block">TEAM NAME*</label>
                  <input
                    autoFocus
                    type="text"
                    value={teamName}
                    onChange={e => setTeamName(e.target.value)}
                    onKeyDown={e => e.key === "Enter" && teamName.trim() && handleNext()}
                    placeholder="Enter a team name"
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-400/20 transition-colors"
                  />
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.18 }}
                className="space-y-5 pt-2">
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 block">MEMBERS</label>
                  <MultiSelect placeholder="Select members" options={memberOptions} selected={selectedMembers} onChange={setSelectedMembers} />
                </div>
                <div>
                  <div className="flex items-center gap-1.5 mb-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">TEAM LEADS</label>
                    <Tooltip text="Team leads can manage members, approve timesheets and more.">
                      <Info className="w-4 h-4 text-slate-400 cursor-default" />
                    </Tooltip>
                  </div>
                  <MultiSelect
                    placeholder="Select members"
                    options={memberOptions.filter(o => selectedMembers.includes(o.label))}
                    selected={selectedLeads}
                    onChange={setSelectedLeads}
                  />
                  <p className="text-xs text-slate-400 mt-2">You can customize the team lead permissions later.</p>
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div key="step3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.18 }}
                className="space-y-5 pt-2">
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 block">PROJECTS</label>
                  <MultiSelect
                    placeholder="Select projects"
                    options={ALL_PROJECTS.map(p => ({ label: p }))}
                    selected={selectedProjects}
                    onChange={setSelectedProjects}
                  />
                </div>
                <div className="flex justify-end">
                  <label className="flex items-center gap-2.5 cursor-pointer select-none">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={scheduleReport}
                      onClick={() => setScheduleReport(v => !v)}
                      className={cn("relative inline-flex h-6 w-11 shrink-0 rounded-full border-2 border-transparent transition-colors duration-200", scheduleReport ? "bg-blue-500" : "bg-slate-200")}
                    >
                      {scheduleReport && (
                        <span className="absolute left-1 top-1/2 -translate-y-1/2">
                          <Check className="w-3 h-3 text-white" />
                        </span>
                      )}
                      <span className={cn("inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform duration-200", scheduleReport ? "translate-x-5" : "translate-x-0")} />
                    </button>
                    <span className="text-sm text-slate-700 font-medium">Schedule weekly report</span>
                    <Tooltip text="Automatically schedule a weekly time and activity report for this team to be sent to you and the team leads.">
                      <Info className="w-4 h-4 text-slate-400 cursor-default" />
                    </Tooltip>
                  </label>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-7 py-4 border-t border-slate-100 shrink-0 bg-white">
          <button onClick={onClose} className="px-5 py-2.5 text-sm font-medium text-slate-700 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors">
            Cancel
          </button>
          <div className="flex items-center gap-3">
            {step > 1 && (
              <button onClick={handleBack} className="px-5 py-2.5 text-sm font-medium text-slate-700 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors">
                Back
              </button>
            )}
            {step < 3 ? (
              <>
                {step > 1 && (
                  <button onClick={() => { if (teamName.trim()) handleSave() }} className="px-5 py-2.5 text-sm font-medium text-blue-500 hover:underline transition-colors">
                    Save and close
                  </button>
                )}
                <button onClick={handleNext} disabled={step === 1 && !teamName.trim()}
                  className="px-6 py-2.5 bg-blue-500 text-white text-sm font-semibold rounded-xl hover:bg-blue-600 transition-colors disabled:opacity-40 disabled:cursor-not-allowed">
                  Next
                </button>
              </>
            ) : (
              <>
                <button onClick={() => { if (teamName.trim()) handleSave() }} className="px-5 py-2.5 text-sm font-medium text-blue-500 hover:underline transition-colors">
                  Save and close
                </button>
                <button onClick={handleSave} className="px-6 py-2.5 bg-blue-500 text-white text-sm font-semibold rounded-xl hover:bg-blue-600 transition-colors">
                  Save
                </button>
              </>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}

// ─── Row menu ─────────────────────────────────────────────────────────────────

function TeamRowMenu({ onEdit, onDelete }: { onEdit: () => void; onDelete: () => void }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="relative">
      <button onClick={e => { e.stopPropagation(); setOpen(v => !v) }}
        className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors opacity-0 group-hover:opacity-100">
        <MoreHorizontal className="w-4 h-4 text-slate-400" />
      </button>
      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
            <motion.div initial={{ opacity: 0, scale: 0.95, y: -4 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: -4 }} transition={{ duration: 0.12 }}
              className="absolute right-0 top-8 z-20 bg-white rounded-xl border border-slate-100 shadow-lg py-1 w-40">
              {[
                { label: "Edit team", icon: <Pencil className="w-3.5 h-3.5" />, action: onEdit },
                { label: "Delete team", icon: <Trash2 className="w-3.5 h-3.5" />, action: onDelete, danger: true },
              ].map(item => (
                <button key={item.label} onClick={e => { e.stopPropagation(); item.action(); setOpen(false) }}
                  className={cn("w-full flex items-center gap-2.5 px-3 py-2 text-xs hover:bg-slate-50 transition-colors", item.danger ? "text-red-500 hover:bg-red-50" : "text-slate-600")}>
                  {item.icon}{item.label}
                </button>
              ))}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}

// ─── Main page ────────────────────────────────────────────────────────────────

export function TeamsPage() {
  const [teams, setTeams] = useState<Team[]>(INITIAL_TEAMS)
  const [search, setSearch] = useState("")
  const [showBanner, setShowBanner] = useState(true)
  const [dontShow, setDontShow] = useState(false)
  const [showModal, setShowModal] = useState(false)

  const filtered = useMemo(() =>
    teams.filter(t => t.name.toLowerCase().includes(search.toLowerCase())), [teams, search])

  function addTeam(team: Omit<Team, "id">) {
    setTeams(prev => [...prev, { ...team, id: `t${Date.now()}` }])
  }

  function deleteTeam(id: string) { setTeams(prev => prev.filter(t => t.id !== id)) }

  return (
    <div className="min-h-screen bg-slate-50/40">
      <div className="max-w-[1200px] mx-auto px-6 py-6 space-y-6">

        {/* Benefits banner */}
        <AnimatePresence>
          {showBanner && (
            <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, height: 0, marginBottom: 0 }} transition={{ duration: 0.2 }}
              className="relative bg-purple-50 border border-purple-200 rounded-2xl px-7 py-6 overflow-hidden">
              {/* Decorative illustration area */}
              <div className="absolute right-8 top-1/2 -translate-y-1/2 flex items-center gap-3 opacity-80 pointer-events-none select-none">
                {/* Simple SVG illustration of person + team icon */}
                <svg width="90" height="90" viewBox="0 0 90 90" fill="none">
                  <ellipse cx="45" cy="70" rx="30" ry="10" fill="#e9d5ff" opacity="0.5"/>
                  <rect x="28" y="35" width="34" height="36" rx="8" fill="#c4b5fd"/>
                  <circle cx="45" cy="28" r="14" fill="#7c3aed" opacity="0.7"/>
                  <circle cx="45" cy="26" r="10" fill="#ddd6fe"/>
                  <rect x="36" y="38" width="18" height="3" rx="1.5" fill="#7c3aed" opacity="0.4"/>
                  <rect x="36" y="44" width="14" height="3" rx="1.5" fill="#7c3aed" opacity="0.4"/>
                </svg>
                <div className="w-16 h-16 rounded-full bg-blue-400/60 flex items-center justify-center">
                  <Users className="w-8 h-8 text-white" />
                </div>
              </div>

              <button onClick={() => setShowBanner(false)} className="absolute top-4 right-4 p-1.5 hover:bg-purple-100 rounded-lg transition-colors">
                <X className="w-4 h-4 text-purple-400" />
              </button>

              <div className="max-w-[680px]">
                <h3 className="text-lg font-bold text-slate-800 mb-2">Benefits of teams</h3>
                <p className="text-sm text-slate-600 leading-relaxed mb-4">
                  Having teams makes it quick and easy to add new people to several projects automatically. It also allows you to assign a team lead with extra permissions for the people on their team. Delegate tasks like creating shifts, setting up projects, approving timesheets, and more.
                </p>

                {/* Feature bullets */}
                <div className="flex flex-wrap gap-x-8 gap-y-2 mb-5">
                  {[
                    "Assign members to projects automatically",
                    "Manage team lead permissions",
                    "Measure team productivity",
                  ].map(f => (
                    <div key={f} className="flex items-start gap-2">
                      <div className="w-2 h-2 rounded-full bg-purple-500 mt-1.5 shrink-0" />
                      <span className="text-sm font-semibold text-slate-700 max-w-[160px] leading-snug">{f}</span>
                    </div>
                  ))}
                </div>

                {/* Actions */}
                <div className="flex items-center gap-3">
                  <button onClick={() => setShowModal(true)} className="px-5 py-2 bg-purple-600 text-white text-sm font-bold rounded-lg hover:bg-purple-700 transition-colors">
                    Create team
                  </button>
                  <button className="px-5 py-2 text-sm font-bold text-purple-600 border border-purple-400 rounded-lg hover:bg-purple-50 transition-colors">
                    Learn more
                  </button>
                  <label className="flex items-center gap-2 cursor-pointer select-none ml-2">
                    <div
                      onClick={() => setDontShow(v => !v)}
                      className={cn("w-4 h-4 rounded border-2 flex items-center justify-center transition-colors cursor-pointer", dontShow ? "bg-purple-500 border-purple-500" : "border-slate-300")}
                    >
                      {dontShow && <Check className="w-2.5 h-2.5 text-white" />}
                    </div>
                    <span className="text-sm text-slate-600">Don't show this again</span>
                  </label>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Page header */}
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-light text-slate-800">Teams</h1>
          <button className="flex items-center gap-1.5 text-sm text-blue-500 font-medium hover:text-blue-600 transition-colors">
            <Settings className="w-4 h-4" />Setting
          </button>
        </div>

        {/* Search + Add */}
        <div className="flex items-center justify-between gap-4">
          <div className="relative max-w-xs flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search teams"
              className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-blue-400/20 focus:border-blue-400 transition-colors" />
          </div>
          <button onClick={() => setShowModal(true)}
            className="flex items-center gap-2 px-5 py-2.5 bg-blue-500 text-white text-sm font-semibold rounded-xl hover:bg-blue-600 transition-colors shrink-0">
            <Plus className="w-4 h-4" />Add team
          </button>
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="text-left px-6 py-3.5 text-sm font-semibold text-slate-700 w-1/3">Name</th>
                <th className="text-left px-6 py-3.5 text-sm font-semibold text-slate-700 w-1/3">Members</th>
                <th className="text-left px-6 py-3.5 text-sm font-semibold text-slate-700 w-1/3">Projects</th>
                <th className="w-10 px-4" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-16 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center">
                        <Users className="w-6 h-6 text-slate-300" />
                      </div>
                      <p className="text-sm text-slate-400">
                        {search ? `No teams matching "${search}"` : "No teams yet. Create your first team."}
                      </p>
                      {!search && (
                        <button onClick={() => setShowModal(true)} className="text-sm text-blue-500 font-medium hover:underline">
                          + Add team
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : filtered.map((team, i) => (
                <motion.tr key={team.id} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
                  className="group hover:bg-slate-50/60 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center shrink-0">
                        <Users className="w-4 h-4 text-purple-500" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-700">{team.name}</p>
                        {team.leads.length > 0 && (
                          <p className="text-xs text-slate-400 mt-0.5">Lead: {team.leads.join(", ")}</p>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <AvatarStack members={team.members} />
                      <span className="text-sm text-slate-500">{team.members.length} member{team.members.length !== 1 ? "s" : ""}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    {team.projects.length === 0 ? (
                      <span className="text-sm text-slate-400">No projects</span>
                    ) : (
                      <div className="flex flex-wrap gap-1">
                        {team.projects.slice(0, 2).map(p => (
                          <span key={p} className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded-full text-xs font-medium">{p}</span>
                        ))}
                        {team.projects.length > 2 && (
                          <span className="px-2 py-0.5 bg-slate-100 text-slate-500 rounded-full text-xs font-medium">+{team.projects.length - 2} more</span>
                        )}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-4">
                    <TeamRowMenu onEdit={() => {}} onDelete={() => deleteTeam(team.id)} />
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      <AnimatePresence>
        {showModal && <AddTeamModal onClose={() => setShowModal(false)} onSave={addTeam} />}
      </AnimatePresence>
    </div>
  )
}


