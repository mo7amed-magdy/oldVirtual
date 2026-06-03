"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { X, Check, Info } from "lucide-react"
import { cn } from "@/lib/utils"
import { TEAM_STEPS } from "../constants"
import { MultiSelect, Tooltip } from "../primitives"
import { Avatar } from "@/components/people/members/primitives"
import type { Member } from "@/types/people/members"
import { getMembers } from "@/lib/api/members"
import { getProjects } from "@/lib/api/projects"

export type TeamWizardSavePayload = {
  name: string
  schedule_weekly_report?: boolean
  memberIds: string[]
  leadIds: string[]
  projectIds: string[]
}

export type TeamWizardInitial = {
  name: string
  schedule_weekly_report?: boolean
  memberIds: string[]
  leadIds: string[]
  projectIds: string[]
}

interface AddTeamModalProps {
  onClose: () => void
  onSave: (team: TeamWizardSavePayload) => Promise<void>
  initial?: TeamWizardInitial | null
  mode?: "create" | "edit"
}

function Stepper({ step }: { step: number }) {
  return (
    <div className="flex items-start justify-center gap-0 mb-6">
      {TEAM_STEPS.map((s, i) => {
        const done = step > s.n
        const active = step === s.n
        return (
          <div key={s.n} className="flex items-start">
            <div className="flex flex-col items-center gap-2 w-28">
              <div
                className={cn(
                  "w-9 h-9 rounded-full border-2 flex items-center justify-center text-sm font-semibold transition-colors",
                  done
                    ? "bg-emerald-500 border-emerald-500 text-white"
                    : active
                      ? "bg-white border-blue-400 text-blue-500"
                      : "bg-white border-slate-200 text-slate-400"
                )}
              >
                {done ? <Check className="w-4 h-4" /> : s.n}
              </div>
              <span
                className={cn(
                  "text-[10px] font-bold tracking-wider uppercase text-center leading-tight whitespace-nowrap",
                  active ? "text-blue-500" : done ? "text-slate-400" : "text-slate-400"
                )}
              >
                {s.label}
              </span>
            </div>
            {i < TEAM_STEPS.length - 1 && (
              <div className="w-28 h-0.5 mt-[18px] relative">
                <div className="absolute inset-0 bg-slate-200 rounded-full" />
                <motion.div
                  className="absolute inset-y-0 left-0 bg-emerald-500 rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: done ? "100%" : "0%" }}
                  transition={{ duration: 0.4 }}
                />
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

export function AddTeamModal({ onClose, onSave, initial, mode = "create" }: AddTeamModalProps) {
  const isEdit = mode === "edit"
  const [step, setStep] = useState(1)
  const [teamName, setTeamName] = useState(initial?.name ?? "")
  const [selectedMembers, setSelectedMembers] = useState<string[]>(initial?.memberIds ?? [])
  const [selectedLeads, setSelectedLeads] = useState<string[]>(initial?.leadIds ?? [])
  const [selectedProjects, setSelectedProjects] = useState<string[]>(initial?.projectIds ?? [])
  const [scheduleReport, setScheduleReport] = useState(initial?.schedule_weekly_report ?? true)
  const [members, setMembers] = useState<Member[]>([])
  const [projects, setProjects] = useState<{ id: string; name: string }[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchData() {
      try {
        const [membersData, projectsData] = await Promise.all([
          getMembers({ fields: ["id", "first_name", "last_name", "work_email"] }),
          getProjects({ fields: ["id", "name"] }),
        ])
        setMembers(membersData)
        setProjects(projectsData)
      } catch (err) {
        console.error("Failed to fetch data:", err)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  function handleNext() {
    if (step < 3) setStep((s) => s + 1)
  }

  function handleBack() {
    if (step > 1) setStep((s) => s - 1)
  }

  async function handleSave() {
    if (!teamName.trim() || saving) return
    setSaving(true)
    setSaveError(null)
    try {
      await onSave({
        name: teamName.trim(),
        schedule_weekly_report: scheduleReport,
        memberIds: selectedMembers,
        leadIds: selectedLeads.filter((id) => selectedMembers.includes(id)),
        projectIds: selectedProjects,
      })
      onClose()
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : "Failed to save team")
    } finally {
      setSaving(false)
    }
  }

  const memberOptions = members.map((m) => ({
    label: m.name,
    value: m.id,
    meta: (
      <Avatar
        initials={m.avatar}
        color={m.avatarColor}
        imageUrl={m.avatarUrl}
        alt={m.name}
        size="sm"
      />
    ),
  }))

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-6"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.96, y: 12, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.96, y: 12, opacity: 0 }}
        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
        className="bg-white rounded-2xl w-full max-w-[600px] shadow-2xl flex flex-col overflow-hidden"
        style={{ height: 520 }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-7 pt-6 pb-2 shrink-0">
          <h2 className="text-xl font-bold text-slate-800">{isEdit ? "Edit team" : "New team"}</h2>
          <button onClick={onClose} className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors">
            <X className="w-5 h-5 text-slate-400" />
          </button>
        </div>

        {/* Stepper */}
        <div className="px-7 pt-4 pb-0 shrink-0">
          <Stepper step={step} />
        </div>

        {/* Body */}
        <div className="px-7 pb-4 flex-1 overflow-y-auto">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.18 }}
                className="space-y-4 pt-2"
              >
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 block">
                    TEAM NAME*
                  </label>
                  <input
                    autoFocus
                    type="text"
                    value={teamName}
                    onChange={(e) => setTeamName(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && teamName.trim() && handleNext()}
                    placeholder="Enter a team name"
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-400/20 transition-colors"
                  />
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.18 }}
                className="space-y-5 pt-2"
              >
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 block">
                    MEMBERS
                  </label>
                  <MultiSelect
                    placeholder="Select members"
                    options={memberOptions}
                    selected={selectedMembers}
                    onChange={setSelectedMembers}
                  />
                </div>
                <div>
                  <div className="flex items-center gap-1.5 mb-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      TEAM LEADS
                    </label>
                    <Tooltip text="Team leads can manage members, approve timesheets and more.">
                      <Info className="w-4 h-4 text-slate-400 cursor-default" />
                    </Tooltip>
                  </div>
                  <MultiSelect
                    placeholder="Select members"
                    options={memberOptions.filter((o) => selectedMembers.includes(o.value))}
                    selected={selectedLeads}
                    onChange={setSelectedLeads}
                  />
                  <p className="text-xs text-slate-400 mt-2">
                    You can customize the team lead permissions later.
                  </p>
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.18 }}
                className="space-y-5 pt-2"
              >
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 block">
                    PROJECTS
                  </label>
                  <MultiSelect
                    placeholder="Select projects"
                    options={projects.map((p) => ({ label: p.name, value: p.id }))}
                    selected={selectedProjects}
                    onChange={setSelectedProjects}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Schedule report toggle */}
        <div className="px-7 pb-4">
          <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50/60 px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-slate-800">Schedule weekly report</span>
              <Tooltip text="Automatically schedule a weekly time and activity report for this team to be sent to you and the team leads.">
                <Info className="w-4 h-4 text-slate-400 cursor-default" />
              </Tooltip>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={scheduleReport}
              onClick={() => setScheduleReport((v) => !v)}
              className={cn(
                "relative inline-flex h-6 w-11 shrink-0 rounded-full border-2 border-transparent transition-colors duration-200",
                scheduleReport ? "bg-blue-500" : "bg-slate-200"
              )}
            >
              {scheduleReport && (
                <span className="absolute left-1 top-1/2 -translate-y-1/2">
                  <Check className="w-3 h-3 text-white" />
                </span>
              )}
              <span
                className={cn(
                  "inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform duration-200",
                  scheduleReport ? "translate-x-5" : "translate-x-0"
                )}
              />
            </button>
          </div>
        </div>

        {saveError ? (
          <p className="px-7 pb-2 text-sm text-red-500">{saveError}</p>
        ) : null}

        {/* Footer */}
        <div className="flex items-center justify-between px-7 py-4 border-t border-slate-100 shrink-0 bg-white">
          <button
            onClick={onClose}
            className="px-5 py-2.5 text-sm font-medium text-slate-700 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors"
          >
            Cancel
          </button>
          <div className="flex items-center gap-3">
            {step > 1 && (
              <button
                onClick={handleBack}
                className="px-5 py-2.5 text-sm font-medium text-slate-700 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors"
              >
                Back
              </button>
            )}
            {step < 3 ? (
              <>
                {step > 1 && (
                  <button
                    onClick={() => {
                      if (teamName.trim()) handleSave()
                    }}
                    className="px-5 py-2.5 text-sm font-medium text-blue-500 hover:underline transition-colors"
                  >
                    Save and close
                  </button>
                )}
                <button
                  onClick={handleNext}
                  disabled={step === 1 && !teamName.trim()}
                  className="px-6 py-2.5 bg-blue-500 text-white text-sm font-semibold rounded-xl hover:bg-blue-600 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => {
                    if (teamName.trim()) handleSave()
                  }}
                  className="px-5 py-2.5 text-sm font-medium text-blue-500 hover:underline transition-colors"
                >
                  Save and close
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="px-6 py-2.5 bg-blue-500 text-white text-sm font-semibold rounded-xl hover:bg-blue-600 transition-colors disabled:opacity-50"
                >
                  {saving ? "Saving…" : "Save"}
                </button>
              </>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}
