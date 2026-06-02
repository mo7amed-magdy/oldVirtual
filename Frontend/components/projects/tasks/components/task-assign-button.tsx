"use client"

import { useEffect, useMemo, useState } from "react"
import { Users, UsersRound, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { dark, light } from "@/constants/ui/people"
import { getTeamMembers, type TeamMember } from "@/lib/api/teams"
import type { ProjectTeamOption } from "@/lib/api/project-teams"
import type { MemberLookup } from "../lib/team-assignee-options"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { SearchableSelectField } from "../../shared/primitives"

type TaskLike = {
  id: string
  title: string
  teamId: string | null
}

function displayNameForMember(
  memberId: string,
  fromLookup: MemberLookup | undefined,
  row: TeamMember,
): string {
  if (fromLookup?.name?.trim()) return fromLookup.name.trim()
  if (row.member_name?.trim()) return row.member_name.trim()
  if (row.member_email?.trim()) return row.member_email.trim()
  return "Unknown member"
}

function avatarForMember(
  fromLookup: MemberLookup | undefined,
  row: TeamMember,
  name: string,
): string {
  if (fromLookup?.avatar?.trim()) return fromLookup.avatar.trim()
  if (row.member_avatar?.trim()) return row.member_avatar.trim()
  return (
    name
      .split(/\s+/)
      .map((p) => p[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "??"
  )
}

export function TaskAssignButton({
  selectedTask,
  projectTeams,
  memberLookups,
  directProjectMembers = [],
  isDark,
  onAssign,
}: {
  selectedTask: TaskLike | null
  projectTeams: ProjectTeamOption[]
  memberLookups: MemberLookup[]
  /** Direct project members (not via team). Merged into the roster for display. */
  directProjectMembers?: MemberLookup[]
  isDark: boolean
  onAssign: (patch: { teamId: string; assignedTo: string | null }) => void
}) {
  const t = isDark ? dark : light
  const [open, setOpen] = useState(false)
  const [activeTeamId, setActiveTeamId] = useState<string | null>(null)
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([])
  const [loading, setLoading] = useState(false)

  const memberById = useMemo(
    () => new Map(memberLookups.map((m) => [m.id, m])),
    [memberLookups],
  )

  const activeTeamName =
    projectTeams.find((team) => team.id === activeTeamId)?.name ?? "Teams"

  useEffect(() => {
    if (!open) {
      setActiveTeamId(null)
      return
    }
    if (!selectedTask) return

    const taskTeam = selectedTask.teamId
    if (taskTeam && projectTeams.some((team) => team.id === taskTeam)) {
      setActiveTeamId(taskTeam)
    } else if (projectTeams.length === 1) {
      setActiveTeamId(projectTeams[0]!.id)
    } else {
      setActiveTeamId(null)
    }
  }, [open, selectedTask, projectTeams])

  useEffect(() => {
    if (!open || !activeTeamId) {
      setTeamMembers([])
      return
    }
    let cancelled = false
    setLoading(true)
    getTeamMembers(activeTeamId)
      .then((rows) => {
        if (!cancelled) setTeamMembers(rows)
      })
      .catch(() => {
        if (!cancelled) setTeamMembers([])
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [open, activeTeamId])

  // Build roster: team members + direct project members (deduped)
  const roster = useMemo(() => {
    const seen = new Set<string>()
    const list: Array<{
      id: string
      name: string
      avatar: string
      color: string
      isLead: boolean
    }> = []

    // Team members first
    for (const row of teamMembers) {
      const memberId = row.member_id
      if (!memberId || seen.has(memberId)) continue
      seen.add(memberId)

      const fromLookup = memberById.get(memberId)
      const name = displayNameForMember(memberId, fromLookup, row)
      list.push({
        id: memberId,
        name,
        avatar: avatarForMember(fromLookup, row, name),
        color: fromLookup?.color ?? row.member_color ?? "#6366f1",
        isLead: row.is_lead,
      })
    }

    // Then direct project members not already in the team
    for (const m of directProjectMembers) {
      if (!m.id || seen.has(m.id)) continue
      seen.add(m.id)
      const initials = m.name
        .split(/\s+/)
        .map((p) => p[0])
        .join("")
        .slice(0, 2)
        .toUpperCase() || "??"
      list.push({
        id: m.id,
        name: m.name,
        avatar: initials,
        color: m.color ?? "#6366f1",
        isLead: false,
      })
    }

    return list.sort((a, b) => {
      if (a.isLead !== b.isLead) return a.isLead ? -1 : 1
      return a.name.localeCompare(b.name)
    })
  }, [teamMembers, memberById, directProjectMembers])

  const disabled = !selectedTask
  const needsTeamPick = projectTeams.length > 0 && !activeTeamId
  const borderedInputClass = cn(
    "w-full px-4 py-3 border rounded-lg focus:outline-none focus:border-blue-500 text-sm",
    isDark ? "bg-[#191f31] border-[#2e3447]" : "bg-white border-slate-200",
  )
  const sectionLabelClass = cn("text-xs font-semibold", isDark ? "text-slate-400" : "text-slate-500")

  function applyAssign(teamId: string, assignedTo: string | null) {
    onAssign({ teamId, assignedTo })
    setOpen(false)
  }

  return (
    <>
      <button
        type="button"
        disabled={disabled}
        title={disabled ? "Select a task first" : "Assign to team or member"}
        onClick={() => {
          if (!selectedTask) return
          setOpen(true)
        }}
        className={cn(
          "flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-sm font-medium transition-colors",
          disabled
            ? isDark
              ? "cursor-not-allowed border-[#3d4a3d]/20 bg-[#151b2d] text-[#3d4a3d]"
              : "cursor-not-allowed border-slate-100 bg-slate-50 text-slate-300"
            : cn(
                t.searchWrap,
                isDark ? "hover:bg-[#2e3447]" : "hover:bg-slate-50",
                open && (isDark ? "ring-1 ring-[#4be277]/40" : "ring-1 ring-blue-200"),
              ),
        )}
      >
        <Users className="h-4 w-4 shrink-0" />
        <span className="hidden sm:inline">Assign</span>
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          className={cn(
            "flex w-[92vw] max-w-3xl flex-col gap-0 overflow-hidden p-6 sm:max-w-3xl",
            "max-h-[min(85vh,40rem)]",
            isDark ? "bg-[#151b2d] border-[#2e3447] text-[#dce1fb]" : "",
          )}
        >
          <DialogHeader className="shrink-0 pb-1 text-left">
            <DialogTitle className="text-lg font-semibold">Assign task</DialogTitle>
            {selectedTask ? (
              <p className={cn("truncate text-sm font-normal", t.tableCell)}>{selectedTask.title}</p>
            ) : null}
          </DialogHeader>

          <div className="scrollbar-hide min-h-0 flex-1 overflow-y-auto py-4 pr-1">
            {projectTeams.length === 0 ? (
              <p className={cn("text-sm", isDark ? "text-[#bccbb9]" : "text-slate-500")}>
                Link a team to this project first (Project → Teams tab).
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)]">
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className={sectionLabelClass}>
                      TEAM {projectTeams.length > 1 ? <span className="text-red-500">*</span> : null}
                    </label>
                    <SearchableSelectField
                      value={activeTeamId}
                      onChange={(teamId) => setActiveTeamId(teamId)}
                      placeholder="Select team"
                      className="w-full"
                      isDark={isDark}
                      options={projectTeams.map((team) => ({ value: team.id, label: team.name }))}
                    />
                    {needsTeamPick ? (
                      <p className={cn("text-xs", isDark ? "text-[#bccbb9]" : "text-slate-500")}>
                        Pick a team, then assign the whole team or one member.
                      </p>
                    ) : null}
                  </div>

                  {!needsTeamPick ? (
                    <div className="space-y-2">
                      <p className={sectionLabelClass}>WHO GETS THIS TASK?</p>
                      {/* Entire Teams button */}
                      <button
                        type="button"
                        onClick={() => applyAssign(activeTeamId!, null)}
                        className={cn(
                          "flex w-full items-center gap-3 rounded-lg border px-3 py-2.5 text-left text-sm transition-colors",
                          borderedInputClass,
                          isDark ? "hover:bg-[#2e3447]" : "hover:bg-slate-50",
                        )}
                      >
                        <UsersRound className="h-5 w-5 shrink-0 opacity-70" />
                        <span className="min-w-0 font-medium truncate">
                          Entire Teams
                        </span>
                      </button>
                    </div>
                  ) : null}
                </div>

                {!needsTeamPick ? (
                  <div
                    className={cn(
                      "space-y-2 lg:border-l lg:pl-5",
                      isDark ? "lg:border-[#2e3447]" : "lg:border-slate-200",
                    )}
                  >
                    <p className={cn("text-[10px] font-semibold uppercase tracking-wide", t.tableCellMuted)}>
                      Or one member
                    </p>
                    {loading ? (
                      <div className={cn("flex items-center gap-2 py-4 text-sm", t.tableCellMuted)}>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Loading members…
                      </div>
                    ) : roster.length === 0 ? (
                      <p className={cn("text-sm", isDark ? "text-[#bccbb9]" : "text-slate-500")}>
                        No members on this team.
                      </p>
                    ) : (
                      <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                        {/* All Members button at the top */}
                        <button
                          type="button"
                          onClick={() => applyAssign(activeTeamId!, null)}
                          className={cn(
                            "col-span-full flex w-full items-center gap-2.5 rounded-lg border px-2.5 py-2 text-left text-sm font-medium transition-colors",
                            isDark
                              ? "border-[#4be277]/30 bg-[#4be277]/5 text-[#4be277] hover:bg-[#4be277]/10"
                              : "border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100",
                          )}
                        >
                          <Users className="h-4 w-4 shrink-0" />
                          <span>All Members</span>
                        </button>

                        {roster.map((member) => (
                          <button
                            key={member.id}
                            type="button"
                            onClick={() => applyAssign(activeTeamId!, member.id)}
                            className={cn(
                              "flex w-full items-center gap-2.5 rounded-lg border px-2.5 py-2 text-left text-sm transition-colors",
                              isDark ? "border-[#2e3447] hover:bg-[#2e3447]" : "border-slate-200 hover:bg-slate-50",
                            )}
                          >
                            <span
                              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white"
                              style={{ backgroundColor: member.color }}
                            >
                              {member.avatar}
                            </span>
                            <span className="min-w-0 flex-1 truncate font-medium">{member.name}</span>
                            {member.isLead ? (
                              <span className={cn("shrink-0 text-[10px]", t.tableCellMuted)}>Lead</span>
                            ) : null}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ) : null}
              </div>
            )}
          </div>

          <DialogFooter className={cn("shrink-0 gap-2 pt-2 sm:justify-end")}>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className={cn(
                "rounded-lg px-6 py-2.5 text-sm font-medium transition-colors border",
                isDark ? "border-[#2e3447] hover:bg-[#2e3447]" : "border-slate-200 hover:bg-slate-50",
              )}
            >
              Cancel
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
