"use client"

import type { ProjectFormField, ProjectFormOption } from "@/lib/api/project-form"
import type { Team } from "@/lib/api/teams"
import { cn } from "@/lib/utils"
import { FORM_STACK, useClientFormTheme } from "../../shared/form-styles"
import { Skeleton } from "@/components/Desktop-APP/ui/skeleton"
import { FormField, MultiSelectField, SelectField } from "../../shared/primitives"

export type AddProjectRelationFields = {
  clientId: string
  managers: string[]
  users: string[]
  viewers: string[]
  members: string[]
  teams: string[]
  memberLimitMembers: string[]
}

type AddProjectDynamicFieldsProps = {
  fields: ProjectFormField[]
  tab: string
  budgetSubTab?: string
  values: AddProjectRelationFields
  onChange: <K extends keyof AddProjectRelationFields>(key: K, value: AddProjectRelationFields[K]) => void
  clientOptions: ProjectFormOption[]
  memberOptions: ProjectFormOption[]
  availableTeams: Team[]
  teamsLoading: boolean
  teamsLoadError: string | null
}

function memberOptionsToSelect(options: ProjectFormOption[]) {
  return options.map((m) => ({
    label: m.label,
    value: m.id,
    meta: (
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-200 text-[10px] font-semibold text-slate-600 dark:bg-[#2e3447] dark:text-[#bccbb9]">
        {m.initials ?? m.label.slice(0, 2).toUpperCase()}
      </span>
    ),
  }))
}

export function AddProjectDynamicFields({
  fields,
  tab,
  budgetSubTab,
  values,
  onChange,
  clientOptions,
  memberOptions,
  availableTeams,
  teamsLoading,
  teamsLoadError,
}: AddProjectDynamicFieldsProps) {
  const theme = useClientFormTheme()
  const visible = fields.filter((f) => {
    if (f.tab !== tab) return false
    if (f.budgetSubTab && f.budgetSubTab !== budgetSubTab) return false
    return true
  })

  if (visible.length === 0) return null

  const memberSelectOptions = memberOptionsToSelect(memberOptions)

  return (
    <div className={FORM_STACK}>
      {visible.map((field) => {
        const key = field.key as keyof AddProjectRelationFields

        if (field.type === "select" && field.key === "clientId") {
          const clientSelectOptions = clientOptions.map((c) => ({ value: c.id, label: c.label }))
          return (
            <FormField
              key={field.key}
              label={field.label}
              hint={
                clientSelectOptions.length === 0
                  ? "No clients yet — add one from the Clients page first"
                  : undefined
              }
            >
              {clientSelectOptions.length === 0 ? (
                <div className={theme.preview}>
                  <span className={theme.isDark ? "text-[#bccbb9]/70" : "text-slate-400"}>
                    {field.placeholder ?? "Select a client"}
                  </span>
                </div>
              ) : (
                <SelectField
                  value={values.clientId}
                  onChange={(v) => onChange("clientId", v)}
                  options={[
                    { value: "", label: field.placeholder ?? "Select a client" },
                    ...clientSelectOptions,
                  ]}
                />
              )}
            </FormField>
          )
        }

        if (field.type === "multiselect" && field.optionsSource === "teams") {
          return (
            <FormField key={field.key} label={field.label}>
              {teamsLoading ? (
                <Skeleton
                  className={cn(
                    "h-10 w-full rounded-lg",
                    theme.isDark ? "bg-[#2e3447]" : "bg-slate-200",
                  )}
                  aria-hidden
                />
              ) : teamsLoadError ? (
                <p className="text-sm text-red-500">{teamsLoadError}</p>
              ) : (
                <MultiSelectField
                  placeholder={
                    availableTeams.length === 0
                      ? "No teams available"
                      : (field.placeholder ?? "Select teams")
                  }
                  options={availableTeams.map((team) => ({ label: team.name, value: team.id }))}
                  selected={values.teams}
                  onChange={(next) => onChange("teams", next)}
                />
              )}
            </FormField>
          )
        }

        if (field.type === "multiselect" && field.optionsSource === "members") {
          const selected = values[key] as string[]
          return (
            <FormField key={field.key} label={field.label} hint={field.helper}>
              <MultiSelectField
                placeholder={field.placeholder ?? "Select members"}
                options={memberSelectOptions}
                selected={selected}
                onChange={(next) => onChange(key, next)}
              />
            </FormField>
          )
        }

        return null
      })}
    </div>
  )
}
