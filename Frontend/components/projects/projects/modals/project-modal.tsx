"use client"

import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react"
import { motion } from "framer-motion"
import { X, Info } from "lucide-react"
import { cn } from "@/lib/utils"
import {
  fetchProjectForEdit,
  getProjectFormConfig,
  getProjectTeams,
  type CreateProjectFormPayload,
  type ProjectFormConfig,
  type ProjectFormTab,
  type ProjectTeamOption,
} from "@/lib/api"
import type { Team } from "@/lib/api/teams"
import {
  FORM_GRID,
  FORM_STACK,
  FORM_SCROLL_HIDDEN,
  useClientFormTheme,
} from "../../shared/form-styles"
import { DatePickerField, FormField, IconTooltip, SelectField, Toggle } from "../../shared/primitives"
import { AddProjectDynamicFields } from "../components/add-project-dynamic-fields"
import { ProjectNamesPreviewButton } from "../components/project-names-preview-button"
import { fetchUserTeams } from "../lib/fetch-user-teams"
import { ProjectModalSkeleton } from "../skeletons"

const MODAL_BODY_CLASS = cn("min-h-0 flex-1 px-5 py-5", FORM_SCROLL_HIDDEN)

interface AddProjectFormState {
  projectNames: string
  billable: boolean
  disableActivity: boolean
  allowProjectTracking: boolean
  disableIdleTime: boolean
  clientId: string
  teams: string[]
  managers: string[]
  users: string[]
  viewers: string[]
  members: string[]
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
  memberLimitMembers: string[]
  memberLimitType: string
  memberLimitBasedOn: string
  memberLimitResets: string
  memberLimitStartDate: string
  includeNonBillableTime: boolean
  budgetSpent: number
  budgetTotal: string
}

const PROJECT_COLOR_POOL = ["#6366f1", "#22c55e", "#f59e0b", "#ec4899", "#14b8a6", "#8b5cf6", "#0ea5e9"]
const DEFAULT_ADD_PROJECT_TABS: ProjectFormTab[] = [
  { key: "general", label: "GENERAL" },
  { key: "members", label: "MEMBERS" },
  { key: "budget", label: "BUDGET & LIMITS" },
  { key: "teams", label: "TEAMS" },
]
type AddProjectTab = string
type BudgetLimitsTab = "project-budget" | "member-limits"

function createDefaultAddForm(): AddProjectFormState {
  return {
    projectNames: "",
    billable: true,
    disableActivity: false,
    allowProjectTracking: true,
    disableIdleTime: false,
    clientId: "",
    teams: [],
    managers: [],
    users: [],
    viewers: [],
    members: [],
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
    memberLimitMembers: [],
    memberLimitType: "",
    memberLimitBasedOn: "",
    memberLimitResets: "Never",
    memberLimitStartDate: "",
    includeNonBillableTime: true,
    budgetSpent: 0,
    budgetTotal: "5000",
  }
}

function toSelectOptions(items: string[], placeholder = "Select") {
  return [{ value: "", label: placeholder }, ...items.map((item) => ({ value: item, label: item }))]
}

function ProjectModalSelect({
  value,
  onChange,
  options,
  placeholder = "Select",
}: {
  value: string
  onChange: (value: string) => void
  options: string[]
  placeholder?: string
}) {
  return <SelectField value={value} onChange={onChange} options={toSelectOptions(options, placeholder)} />
}

function SettingToggleRow({
  checked,
  onChange,
  label,
}: {
  checked: boolean
  onChange: (next: boolean) => void
  label: ReactNode
}) {
  const theme = useClientFormTheme()
  return (
    <div className="flex items-center justify-between gap-3">
      <span className={cn("inline-flex items-center gap-1 text-sm", theme.bodyText)}>{label}</span>
      <Toggle checked={checked} onChange={() => onChange(!checked)} />
    </div>
  )
}

function formStateToPayload(
  addForm: AddProjectFormState,
  name: string,
): CreateProjectFormPayload {
  return {
    name,
    billable: addForm.billable,
    disableActivity: addForm.disableActivity,
    allowProjectTracking: addForm.allowProjectTracking,
    disableIdleTime: addForm.disableIdleTime,
    clientId: addForm.clientId,
    teamIds: addForm.teams,
    managerIds: addForm.managers,
    userIds: addForm.users,
    viewerIds: addForm.viewers,
    memberIds: addForm.members,
    memberLimitMemberIds: addForm.memberLimitMembers,
    hasBudget: addForm.hasBudget,
    budgetType: addForm.budgetType,
    budgetBasedOn: addForm.budgetBasedOn,
    budgetTotal: addForm.budgetTotal,
    budgetResets: addForm.budgetResets,
    budgetNotifyAt: addForm.budgetNotifyAt,
    budgetWhoToNotify: addForm.budgetWhoToNotify,
    budgetStopTimersAt: addForm.budgetStopTimersAt,
    budgetStartDate: addForm.budgetStartDate,
    budgetIncludeNonBillable: addForm.budgetIncludeNonBillable,
    budgetNotifyMembers: addForm.budgetNotifyMembers,
    memberLimitType: addForm.memberLimitType,
    memberLimitBasedOn: addForm.memberLimitBasedOn,
    memberLimitResets: addForm.memberLimitResets,
    memberLimitStartDate: addForm.memberLimitStartDate,
    memberLimitNotifyAt: addForm.memberLimitNotifyAt,
    memberLimitNotifyMembers: addForm.memberLimitNotifyMembers,
    memberLimitMembers: addForm.memberLimit,
    budgetSpent: addForm.budgetSpent,
  }
}

interface ProjectModalProps {
  projectId: string | null
  user: any
  onClose: () => void
  onSave: (editingProjectId: string | null, payloads: CreateProjectFormPayload[], editingBudgetId?: string) => Promise<void>
}

export function ProjectModal({
  projectId,
  user,
  onClose,
  onSave,
}: ProjectModalProps) {
  const formTheme = useClientFormTheme()
  const isEditMode = projectId !== null

  const [addForm, setAddForm] = useState<AddProjectFormState>(createDefaultAddForm)
  const [editingBudgetId, setEditingBudgetId] = useState<string | undefined>(undefined)
  const [addProjectTab, setAddProjectTab] = useState<AddProjectTab>("general")
  const [budgetLimitsTab, setBudgetLimitsTab] = useState<BudgetLimitsTab>("project-budget")

  const [formConfig, setFormConfig] = useState<ProjectFormConfig | null>(null)
  const [formConfigLoading, setFormConfigLoading] = useState(false)
  const [formConfigError, setFormConfigError] = useState<string | null>(null)

  const [availableTeams, setAvailableTeams] = useState<Team[]>([])
  const [linkedTeamOptions, setLinkedTeamOptions] = useState<ProjectTeamOption[]>([])
  const [teamsLoading, setTeamsLoading] = useState(false)
  const [teamsLoadError, setTeamsLoadError] = useState<string | null>(null)

  const [editFormLoading, setEditFormLoading] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const modalContentLoading = editFormLoading || formConfigLoading
  const addProjectTabs = formConfig?.tabs ?? DEFAULT_ADD_PROJECT_TABS

  const teamPickerOptions = useMemo((): Team[] => {
    const map = new Map<string, Team>()
    for (const team of availableTeams) map.set(team.id, team)
    for (const team of linkedTeamOptions) {
      if (!map.has(team.id)) {
        map.set(team.id, { id: team.id, name: team.name, schedule_weekly_report: false })
      }
    }
    for (const teamId of addForm.teams) {
      if (!map.has(teamId)) {
        map.set(teamId, { id: teamId, name: teamId, schedule_weekly_report: false })
      }
    }
    return [...map.values()].sort((a, b) => a.name.localeCompare(b.name))
  }, [availableTeams, linkedTeamOptions, addForm.teams])

  // Fetch configs
  useEffect(() => {
    let cancelled = false
    setFormConfigLoading(true)
    setFormConfigError(null)
    getProjectFormConfig()
      .then((config) => {
        if (!cancelled) setFormConfig(config)
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setFormConfig(null)
          setFormConfigError(err instanceof Error ? err.message : "Failed to load form fields")
        }
      })
      .finally(() => {
        if (!cancelled) setFormConfigLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  // Fetch teams
  useEffect(() => {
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
  }, [user?.uid, user?.email])

  // Fetch project details for editing
  useEffect(() => {
    if (!projectId) return
    let cancelled = false
    setEditFormLoading(true)
    setSubmitError(null)
    Promise.all([
      fetchProjectForEdit(projectId),
      getProjectTeams(projectId),
    ])
      .then(([loaded, linkedTeams]) => {
        if (cancelled) return
        setLinkedTeamOptions(linkedTeams)
        const { budgetId, ...payload } = loaded
        setEditingBudgetId(budgetId)
        setAddForm({
          projectNames: payload.name,
          billable: payload.billable,
          disableActivity: payload.disableActivity,
          allowProjectTracking: payload.allowProjectTracking,
          disableIdleTime: payload.disableIdleTime,
          clientId: payload.clientId,
          teams: payload.teamIds,
          managers: payload.managerIds,
          users: payload.userIds,
          viewers: payload.viewerIds,
          members: payload.memberIds,
          memberLimit: payload.memberLimitMembers ?? "",
          memberLimitMembers: payload.memberLimitMemberIds,
          hasBudget: payload.hasBudget,
          budgetType: payload.budgetType,
          budgetBasedOn: payload.budgetBasedOn,
          budgetResets: payload.budgetResets,
          budgetNotifyAt: payload.budgetNotifyAt,
          budgetWhoToNotify: payload.budgetWhoToNotify,
          budgetStopTimersAt: payload.budgetStopTimersAt,
          budgetStartDate: payload.budgetStartDate,
          budgetIncludeNonBillable: payload.budgetIncludeNonBillable,
          budgetNotifyMembers: payload.budgetNotifyMembers,
          memberLimitNotifyAt: payload.memberLimitNotifyAt,
          memberLimitNotifyMembers: payload.memberLimitNotifyMembers,
          memberLimitType: payload.memberLimitType,
          memberLimitBasedOn: payload.memberLimitBasedOn,
          memberLimitResets: payload.memberLimitResets,
          memberLimitStartDate: payload.memberLimitStartDate,
          includeNonBillableTime: payload.budgetIncludeNonBillable,
          budgetSpent: payload.budgetSpent,
          budgetTotal: payload.budgetTotal,
        })
      })
      .catch((err) => {
        if (!cancelled) {
          setSubmitError(err instanceof Error ? err.message : "Failed to load project details")
        }
      })
      .finally(() => {
        if (!cancelled) setEditFormLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [projectId])

  function parseProjectNamesFromInput(raw: string): string[] {
    const seen = new Set<string>()
    const names: string[] = []
    for (const line of raw.split("\n")) {
      const name = line.trim()
      if (!name) continue
      const key = name.toLowerCase()
      if (seen.has(key)) continue
      seen.add(key)
      names.push(name)
    }
    return names
  }

  const previewProjectNames = useMemo(
    () => parseProjectNamesFromInput(addForm.projectNames),
    [addForm.projectNames],
  )

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const projectNames = parseProjectNamesFromInput(addForm.projectNames)
    if (projectNames.length === 0) return
    setIsSubmitting(true)
    setSubmitError(null)

    try {
      const payloads = projectNames.map(name => formStateToPayload(addForm, name))
      await onSave(projectId, payloads, editingBudgetId)
      onClose()
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Failed to save project")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <motion.div
      initial={{ scale: 0.95, opacity: 0, y: 8 }}
      animate={{ scale: 1, opacity: 1, y: 0 }}
      exit={{ scale: 0.95, opacity: 0, y: 8 }}
      transition={{ duration: 0.18 }}
      className={cn(
        "flex h-[min(680px,calc(100vh-2rem))] w-full max-w-3xl flex-col overflow-hidden rounded-2xl shadow-2xl",
        formTheme.modal.panel,
      )}
      onClick={(e) => e.stopPropagation()}
    >
      <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
        <div className={cn("flex shrink-0 items-center justify-between border-b px-5 py-4", formTheme.modal.headerBorder)}>
          <div>
            <h2 className={cn("text-lg font-bold", formTheme.modal.title)}>
              {isEditMode ? "Edit project" : "New project"}
            </h2>
            <p className={cn("mt-0.5 text-sm", formTheme.modal.subtitle)}>
              {isEditMode
                ? "Update project settings, members, and budget"
                : "Add one or more projects — enter each name on a new line"}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className={cn(
              "rounded-lg p-2 transition-colors",
              formTheme.isDark ? "hover:bg-[#2e3447]" : "hover:bg-slate-100",
            )}
          >
            <X className={cn("h-5 w-5", formTheme.isDark ? "text-[#bccbb9]" : "text-slate-400")} />
          </button>
        </div>

        <div className={cn("flex shrink-0 gap-1 overflow-x-auto border-b px-5", formTheme.modal.headerBorder)}>
          {addProjectTabs.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setAddProjectTab(item.key)}
              className={cn(
                "whitespace-nowrap border-b-2 px-3 py-3 text-xs font-semibold transition-colors",
                addProjectTab === item.key ? formTheme.tab.active : formTheme.tab.inactive,
              )}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className={MODAL_BODY_CLASS}>
          {modalContentLoading ? (
            <ProjectModalSkeleton
              isDark={formTheme.isDark}
              activeTab={addProjectTab}
              budgetSubTab={budgetLimitsTab}
            />
          ) : formConfigError ? (
            <p className="text-sm text-red-500">{formConfigError}</p>
          ) : null}

          {!modalContentLoading && !formConfigError && addProjectTab === "general" ? (
            <div className={FORM_STACK}>
              <FormField
                label={isEditMode ? "Project name" : "Project names"}
                required
                hint={
                  isEditMode
                    ? undefined
                    : "Create multiple projects by adding each name on a separate line"
                }
              >
                {isEditMode ? (
                  <input
                    required
                    value={addForm.projectNames}
                    onChange={(e) => setAddForm((p) => ({ ...p, projectNames: e.target.value }))}
                    placeholder="Project name"
                    className={formTheme.control}
                  />
                ) : (
                  <>
                    <textarea
                      required
                      value={addForm.projectNames}
                      onChange={(e) => setAddForm((p) => ({ ...p, projectNames: e.target.value }))}
                      rows={3}
                      placeholder="Add project names separated by new lines"
                      className={formTheme.textarea}
                    />
                    {previewProjectNames.length > 0 ? (
                      <div className="mt-2 flex justify-end">
                        <ProjectNamesPreviewButton names={previewProjectNames} />
                      </div>
                    ) : null}
                  </>
                )}
              </FormField>

              <div className={cn("space-y-3 rounded-xl border p-3", formTheme.card)}>
                <SettingToggleRow
                  checked={addForm.billable}
                  onChange={(next) => setAddForm((p) => ({ ...p, billable: next }))}
                  label="Billable"
                />
                <SettingToggleRow
                  checked={addForm.disableActivity}
                  onChange={(next) => setAddForm((p) => ({ ...p, disableActivity: next }))}
                  label={
                    <>
                      Disable activity
                      <Info className={cn("h-3.5 w-3.5", formTheme.isDark ? "text-[#bccbb9]" : "text-slate-400")} />
                    </>
                  }
                />
                <SettingToggleRow
                  checked={addForm.allowProjectTracking}
                  onChange={(next) => setAddForm((p) => ({ ...p, allowProjectTracking: next }))}
                  label={
                    <>
                      Allow project tracking
                      <Info className={cn("h-3.5 w-3.5", formTheme.isDark ? "text-[#bccbb9]" : "text-slate-400")} />
                    </>
                  }
                />
                <SettingToggleRow
                  checked={addForm.disableIdleTime}
                  onChange={(next) => setAddForm((p) => ({ ...p, disableIdleTime: next }))}
                  label={
                    <>
                      Disable idle time
                      <Info className={cn("h-3.5 w-3.5", formTheme.isDark ? "text-[#bccbb9]" : "text-slate-400")} />
                    </>
                  }
                />
              </div>

              {formConfig ? (
                <AddProjectDynamicFields
                  fields={formConfig.fields}
                  tab="general"
                  values={addForm}
                  onChange={(key, value) => setAddForm((p) => ({ ...p, [key]: value }))}
                  clientOptions={formConfig.options.clients}
                  memberOptions={formConfig.options.members}
                  availableTeams={teamPickerOptions}
                  teamsLoading={teamsLoading}
                  teamsLoadError={teamsLoadError}
                />
              ) : null}
            </div>
          ) : null}

          {!modalContentLoading && !formConfigError && addProjectTab === "members" && formConfig ? (
            <AddProjectDynamicFields
              fields={formConfig.fields}
              tab="members"
              values={addForm}
              onChange={(key, value) => setAddForm((p) => ({ ...p, [key]: value }))}
              clientOptions={formConfig.options.clients}
              memberOptions={formConfig.options.members}
              availableTeams={teamPickerOptions}
              teamsLoading={teamsLoading}
              teamsLoadError={teamsLoadError}
            />
          ) : null}

          {!modalContentLoading && !formConfigError && addProjectTab === "budget" ? (
            <div className={FORM_STACK}>
              <div
                className={cn(
                  "flex w-full max-w-md rounded-full p-0.5 text-sm font-medium",
                  formTheme.isDark ? "bg-[#191f31]" : "bg-slate-100",
                )}
              >
                {(["project-budget", "member-limits"] as const).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setBudgetLimitsTab(key)}
                    className={cn(
                      "flex-1 rounded-full px-3 py-2 text-center transition-colors",
                      budgetLimitsTab === key
                        ? formTheme.isDark
                          ? "bg-[#2e3447] text-[#dce1fb] shadow-sm"
                          : "bg-white text-slate-800 shadow-sm"
                        : formTheme.mutedText,
                    )}
                  >
                    {key === "project-budget" ? "Project budget" : "Member limits"}
                  </button>
                ))}
              </div>

              {budgetLimitsTab === "project-budget" ? (
                <div className={FORM_STACK}>
                  <div className={FORM_GRID}>
                    <FormField label="Type" required>
                      <ProjectModalSelect
                        value={addForm.budgetType}
                        onChange={(value) => setAddForm((p) => ({ ...p, budgetType: value }))}
                        placeholder="Select a type"
                        options={["Total cost", "Hours limit", "Amount limit"]}
                      />
                    </FormField>
                    <FormField label="Based on" required>
                      <ProjectModalSelect
                        value={addForm.budgetBasedOn}
                        onChange={(value) => setAddForm((p) => ({ ...p, budgetBasedOn: value }))}
                        placeholder="Select a rate"
                        options={["Bill rate", "Pay rate"]}
                      />
                    </FormField>
                    <FormField label="Cost" required className="sm:col-span-2">
                      <div className="relative">
                        <span
                          className={cn(
                            "absolute left-3 top-1/2 -translate-y-1/2 text-sm",
                            formTheme.isDark ? "text-[#bccbb9]" : "text-slate-400",
                          )}
                        >
                          $
                        </span>
                        <input
                          type="number"
                          min={0}
                          value={addForm.budgetTotal}
                          onChange={(e) => setAddForm((p) => ({ ...p, budgetTotal: e.target.value }))}
                          className={cn(formTheme.control, "pl-7")}
                        />
                      </div>
                    </FormField>
                  </div>

                  <SettingToggleRow
                    checked={addForm.budgetNotifyMembers}
                    onChange={(next) => setAddForm((p) => ({ ...p, budgetNotifyMembers: next }))}
                    label={
                      <>
                        Notify project members
                        <Info className={cn("h-3.5 w-3.5", formTheme.isDark ? "text-[#bccbb9]" : "text-slate-400")} />
                      </>
                    }
                  />

                  <div className={FORM_GRID}>
                    <FormField label="Notify at">
                      <div className="relative">
                        <input
                          value={addForm.budgetNotifyAt}
                          onChange={(e) => setAddForm((p) => ({ ...p, budgetNotifyAt: e.target.value }))}
                          className={cn(formTheme.control, "pr-20")}
                        />
                        <span
                          className={cn(
                            "absolute right-3 top-1/2 -translate-y-1/2 text-xs",
                            formTheme.isDark ? "text-[#bccbb9]" : "text-slate-400",
                          )}
                        >
                          % budget
                        </span>
                      </div>
                    </FormField>
                    <FormField label="Who to notify">
                      <ProjectModalSelect
                        value={addForm.budgetWhoToNotify}
                        onChange={(value) => setAddForm((p) => ({ ...p, budgetWhoToNotify: value }))}
                        placeholder="Select"
                        options={["Org management", "All members"]}
                      />
                    </FormField>
                  </div>

                  <SettingToggleRow
                    checked={addForm.hasBudget}
                    onChange={(next) => setAddForm((p) => ({ ...p, hasBudget: next }))}
                    label="Stop timers when budget is reached"
                  />

                  <FormField label="Stop timers at" className="max-w-xs">
                    <div className="relative">
                      <input
                        value={addForm.budgetStopTimersAt}
                        onChange={(e) => setAddForm((p) => ({ ...p, budgetStopTimersAt: e.target.value }))}
                        className={cn(formTheme.control, "pr-20")}
                      />
                      <span
                        className={cn(
                          "absolute right-3 top-1/2 -translate-y-1/2 text-xs",
                          formTheme.isDark ? "text-[#bccbb9]" : "text-slate-400",
                        )}
                      >
                        % budget
                      </span>
                    </div>
                  </FormField>

                  <div className={FORM_GRID}>
                    <FormField label="Resets" required>
                      <ProjectModalSelect
                        value={addForm.budgetResets}
                        onChange={(value) => setAddForm((p) => ({ ...p, budgetResets: value }))}
                        options={["Never", "Weekly", "Monthly"]}
                      />
                    </FormField>
                    <FormField label="Start date">
                      <DatePickerField
                        value={addForm.budgetStartDate}
                        onChange={(date) => setAddForm((p) => ({ ...p, budgetStartDate: date }))}
                        placeholder="Select date"
                      />
                    </FormField>
                  </div>

                  <SettingToggleRow
                    checked={addForm.budgetIncludeNonBillable}
                    onChange={(next) => setAddForm((p) => ({ ...p, budgetIncludeNonBillable: next }))}
                    label="Include non-billable time"
                  />
                </div>
              ) : (
                <div className={FORM_STACK}>
                  <p className={formTheme.mutedText}>
                    Member limits aim to stop time tracking at the set amount. While uncommon,
                    technical factors such as network connectivity may occasionally cause a slight overrun.
                  </p>

                  <FormField label="Notify at" className="max-w-xs">
                    <div className="relative">
                      <input
                        value={addForm.memberLimitNotifyAt}
                        onChange={(e) => setAddForm((p) => ({ ...p, memberLimitNotifyAt: e.target.value }))}
                        className={cn(formTheme.control, "pr-16")}
                      />
                      <span
                        className={cn(
                          "absolute right-3 top-1/2 -translate-y-1/2 text-xs",
                          formTheme.isDark ? "text-[#bccbb9]" : "text-slate-400",
                        )}
                      >
                        % limit
                      </span>
                    </div>
                  </FormField>

                  <SettingToggleRow
                    checked={addForm.memberLimitNotifyMembers}
                    onChange={(next) => setAddForm((p) => ({ ...p, memberLimitNotifyMembers: next }))}
                    label="Notify project members"
                  />

                  {formConfig ? (
                    <AddProjectDynamicFields
                      fields={formConfig.fields}
                      tab="budget"
                      budgetSubTab="member-limits"
                      values={addForm}
                      onChange={(key, value) => setAddForm((p) => ({ ...p, [key]: value }))}
                      clientOptions={formConfig.options.clients}
                      memberOptions={formConfig.options.members}
                      availableTeams={teamPickerOptions}
                      teamsLoading={teamsLoading}
                      teamsLoadError={teamsLoadError}
                    />
                  ) : null}

                  <div className={cn("rounded-xl border p-4", formTheme.card)}>
                    <div className={FORM_GRID}>
                      <FormField label="Type" required>
                        <ProjectModalSelect
                          value={addForm.memberLimitType}
                          onChange={(value) => setAddForm((p) => ({ ...p, memberLimitType: value }))}
                          placeholder="Select a type"
                          options={["Total cost", "Hours limit", "Amount limit"]}
                        />
                      </FormField>
                      <FormField label="Based on" required>
                        <ProjectModalSelect
                          value={addForm.memberLimitBasedOn}
                          onChange={(value) => setAddForm((p) => ({ ...p, memberLimitBasedOn: value }))}
                          placeholder="Select a rate"
                          options={["Bill rate", "Pay rate"]}
                        />
                      </FormField>
                      <FormField label="Cost" required className="sm:col-span-2">
                        <div className="relative">
                          <span
                            className={cn(
                              "absolute left-3 top-1/2 -translate-y-1/2 text-sm",
                              formTheme.isDark ? "text-[#bccbb9]" : "text-slate-400",
                            )}
                          >
                            $
                          </span>
                          <input
                            type="number"
                            min={0}
                            value={addForm.budgetSpent}
                            onChange={(e) =>
                              setAddForm((p) => ({ ...p, budgetSpent: Number(e.target.value) }))
                            }
                            className={cn(formTheme.control, "pl-7")}
                          />
                        </div>
                      </FormField>
                      <FormField label="Resets" required>
                        <ProjectModalSelect
                          value={addForm.memberLimitResets}
                          onChange={(value) => setAddForm((p) => ({ ...p, memberLimitResets: value }))}
                          options={["Never", "Weekly", "Monthly"]}
                        />
                      </FormField>
                      <FormField label="Start date">
                        <DatePickerField
                          value={addForm.memberLimitStartDate}
                          onChange={(date) => setAddForm((p) => ({ ...p, memberLimitStartDate: date }))}
                          placeholder="Select date"
                        />
                      </FormField>
                    </div>
                  </div>

                  <button
                    type="button"
                    className={cn("text-sm font-medium hover:underline", formTheme.accent.link)}
                  >
                    + Add member limit
                  </button>
                </div>
              )}
            </div>
          ) : null}

          {!modalContentLoading && !formConfigError && addProjectTab === "teams" && formConfig ? (
            <AddProjectDynamicFields
              fields={formConfig.fields}
              tab="teams"
              values={addForm}
              onChange={(key, value) => setAddForm((p) => ({ ...p, [key]: value }))}
              clientOptions={formConfig.options.clients}
              memberOptions={formConfig.options.members}
              availableTeams={teamPickerOptions}
              teamsLoading={teamsLoading}
              teamsLoadError={teamsLoadError}
            />
          ) : null}
        </div>

        {submitError ? (
          <div
            className={cn(
              "mx-5 mb-2 rounded-lg border px-3 py-2 text-sm",
              formTheme.isDark
                ? "border-red-500/30 bg-red-500/10 text-red-300"
                : "border-red-200 bg-red-50 text-red-800",
            )}
          >
            {submitError}
          </div>
        ) : null}
        <div
          className={cn(
            "flex shrink-0 items-center justify-between border-t px-5 py-4",
            formTheme.footer.border,
            formTheme.modal.footerBg,
          )}
        >
          <div className="flex gap-1">
            {addProjectTabs.map((item) => (
              <div
                key={item.key}
                className={cn(
                  "h-1.5 w-1.5 rounded-full transition-colors",
                  addProjectTab === item.key ? formTheme.accent.dot : formTheme.footer.dotInactive,
                )}
              />
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting || modalContentLoading}
              className={cn(
                "rounded-lg px-4 py-2 text-sm font-medium transition-colors disabled:opacity-50",
                formTheme.footer.cancel,
              )}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || modalContentLoading}
              className={cn(
                "rounded-lg px-4 py-2 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50",
                formTheme.accent.primarySolid,
              )}
            >
              {isSubmitting ? "Saving…" : isEditMode ? "Save changes" : "Save"}
            </button>
          </div>
        </div>
      </form>
    </motion.div>
  )
}
