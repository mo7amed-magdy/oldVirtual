"use client"

import { useEffect, useMemo, useState } from "react"
import { Check, Users, UsersRound, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { dark, light } from "@/constants/ui/people"
import { getTeamMembers, type TeamMember } from "@/lib/api/teams"
import type { ProjectTeamOption } from "@/lib/api/project-teams"
import type { MemberLookup } from "../lib/team-assignee-options"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/Desktop-APP/ui/dropdown-menu"
import {
  TABLE_ROW_MENU_ITEM_BASE,
  tableRowMenuContentClass,
  tableRowMenuItemClass,
} from "@/components/Desktop-APP/shared/table-row-menu-styles"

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
  isDark,
  onAssign,
}: {
  selectedTask: TaskLike | null
  projectTeams: ProjectTeamOption[]
  memberLookups: MemberLookup[]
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
    projectTeams.find((team) => team.id === activeTeamId)?.name ?? "Team"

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

  const roster = useMemo(() => {
    const seen = new Set<string>()
    const list: Array<{
      id: string
      name: string
      avatar: string
      color: string
      isLead: boolean
    }> = []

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

    return list.sort((a, b) => {
      if (a.isLead !== b.isLead) return a.isLead ? -1 : 1
      return a.name.localeCompare(b.name)
    })
  }, [teamMembers, memberById])

  const disabled = !selectedTask
  const needsTeamPick = projectTeams.length > 0 && !activeTeamId

  function applyAssign(teamId: string, assignedTo: string | null) {
    onAssign({ teamId, assignedTo })
    setOpen(false)
  }

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          disabled={disabled}
          title={disabled ? "Select a task first" : "Assign to team or member"}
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
      </DropdownMenuTrigger>

      {selectedTask ? (
        <DropdownMenuContent
          align="end"
          className={cn(tableRowMenuContentClass(isDark, "w-72"), "max-h-[min(24rem,70vh)] overflow-y-auto")}
          onCloseAutoFocus={(e) => e.preventDefault()}
        >
          <DropdownMenuLabel className={cn("px-2 py-1.5 text-[10px] font-semibold uppercase tracking-wide", t.tableCellMuted)}>
            Assign to
          </DropdownMenuLabel>
          <p className={cn("line-clamp-2 px-2 pb-1 text-xs font-medium", t.tableCell)}>
            {selectedTask.title}
          </p>
          <DropdownMenuSeparator className={t.tableBorder} />

          {projectTeams.length === 0 ? (
            <p className={cn("px-3 py-2 text-xs", t.tableCellMuted)}>
              Link a team to this project first (Project → Teams tab).
            </p>
          ) : (
            <>
              <p className={cn("px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wide", t.tableCellMuted)}>
                Teams on this project ({projectTeams.length})
              </p>
              {projectTeams.map((team) => {
                const isActive = activeTeamId === team.id
                return (
                  <DropdownMenuItem
                    key={team.id}
                    onSelect={(e) => {
                      e.preventDefault()
                      setActiveTeamId(team.id)
                    }}
                    className={cn(
                      TABLE_ROW_MENU_ITEM_BASE,
                      tableRowMenuItemClass(false, isDark),
                      isActive && (isDark ? "bg-[#4be277]/10" : "bg-blue-50"),
                    )}
                  >
                    <UsersRound className="h-3.5 w-3.5 shrink-0" />
                    <span className="min-w-0 flex-1 truncate">{team.name}</span>
                    {isActive ? <Check className={cn("h-3.5 w-3.5 shrink-0", isDark ? "text-[#4be277]" : "text-blue-600")} /> : null}
                  </DropdownMenuItem>
                )
              })}

              <DropdownMenuSeparator className={t.tableBorder} />

              {needsTeamPick ? (
                <p className={cn("px-3 py-2 text-xs", t.tableCellMuted)}>
                  Select a team above, then choose a member or assign the whole team.
                </p>
              ) : (
                <>
                  <DropdownMenuItem
                    onClick={() => applyAssign(activeTeamId!, null)}
                    className={cn(TABLE_ROW_MENU_ITEM_BASE, tableRowMenuItemClass(false, isDark))}
                  >
                    <UsersRound className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">Entire team — {activeTeamName}</span>
                  </DropdownMenuItem>
                  <p className={cn("px-3 py-1 text-[10px] font-semibold uppercase tracking-wide", t.tableCellMuted)}>
                    Or assign one member
                  </p>
                  {loading ? (
                    <div className={cn("flex items-center gap-2 px-3 py-2 text-xs", t.tableCellMuted)}>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Loading members…
                    </div>
                  ) : roster.length === 0 ? (
                    <p className={cn("px-3 py-2 text-xs", t.tableCellMuted)}>No members on this team.</p>
                  ) : (
                    roster.map((member) => (
                      <DropdownMenuItem
                        key={member.id}
                        onClick={() => applyAssign(activeTeamId!, member.id)}
                        className={cn(TABLE_ROW_MENU_ITEM_BASE, tableRowMenuItemClass(false, isDark))}
                      >
                        <span
                          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white"
                          style={{ backgroundColor: member.color }}
                        >
                          {member.avatar}
                        </span>
                        <span className="min-w-0 flex-1 truncate">{member.name}</span>
                        {member.isLead ? (
                          <span className={cn("shrink-0 text-[10px]", t.tableCellMuted)}>Lead</span>
                        ) : null}
                      </DropdownMenuItem>
                    ))
                  )}
                </>
              )}
            </>
          )}
        </DropdownMenuContent>
      ) : null}
    </DropdownMenu>
  )
}
