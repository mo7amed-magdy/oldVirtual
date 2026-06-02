"use client"

import { useMemo, useState, useEffect, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Search, Plus, X, Users, Check } from "lucide-react"
import { cn } from "@/lib/utils"
import { useTheme } from "@/components/providers/theme-context"
import { useAuth } from "@/components/providers/auth-context"
import { usePageSearch } from "@/components/layout/page-search-context"
import { dark, light } from "@/constants/ui/people"
import { TEAMS_TABLE_ROWS_PER_PAGE } from "../../shared/constants"
import { useCachedList, usePaginatedTable } from "../../shared/hooks"
import { PeopleTableScroll, TablePagination } from "../../shared/ui"
import { TeamsTable } from "../tables"
import { AddTeamModal } from "../modals"
import { fetchEnrichedTeams, type EnrichedTeam } from "../lib/enrich-teams"
import { TeamsSkeleton } from "../skeletons/teams-skeleton"
import {
  addTeamMember,
  addTeamProject,
  createTeam,
  deleteTeam as deleteTeamApi,
  getTeamMembers,
  getTeamProjects,
  removeTeamMember,
  removeTeamProject,
  updateTeam,
  updateTeamMember,
} from "@/lib/api/teams"
import type { TeamWizardSavePayload } from "../modals/add-team-modal"
import { getMembers } from "@/lib/api/members"

export function TeamsPage() {
  const { isDark } = useTheme()
  const t = isDark ? dark : light
  const { user } = useAuth()
  const {
    data: teams,
    setData: setTeams,
    isLoading,
    refetch: refetchTeams,
  } = useCachedList<EnrichedTeam[]>({
    cacheKey: "people:teams",
    fetch: fetchEnrichedTeams,
    onError: (err) => console.error("Failed to fetch teams:", err),
    refetchIntervalMs: 50_000,
    refetchOnVisibility: true,
    backgroundRefetch: { showLoading: true },
  })
  const { query: search, setQuery: setSearch } = usePageSearch()
  const [showModal, setShowModal] = useState(false)
  const [editingTeam, setEditingTeam] = useState<EnrichedTeam | null>(null)
  const [currentMemberRole, setCurrentMemberRole] = useState<string>("")

  // Fetch current user's role from members
  useEffect(() => {
    if (!user?.uid) return
    getMembers()
      .then((members) => {
        const currentMember = members.find((m: any) => m.firebaseUid === user.uid || m.email === user.email)
        if (currentMember?.role) {
          setCurrentMemberRole(currentMember.role)
        }
      })
      .catch(() => {})
  }, [user?.uid, user?.email])

  // Role hierarchy for permissions
  const normalizedRole = currentMemberRole.toLowerCase().replace(/\s+/g, "")
  const isSuperAdmin = normalizedRole === "superadmin"
  const isAdminOrOwner = isSuperAdmin || normalizedRole === "admin" || normalizedRole === "owner"
  const isManager = normalizedRole === "manager"
  const isSuperManager = normalizedRole === "supermanager" || normalizedRole === "supermanger"
  const canManageTeams = isAdminOrOwner || isManager || isSuperManager

  const filtered = useMemo(
    () => teams.filter((t) => t.name.toLowerCase().includes(search.toLowerCase())),
    [teams, search]
  )

  const tableBodyRef = useRef<HTMLDivElement>(null)
  const { currentPage, setCurrentPage, totalPages, visibleRows: paginatedTeams, fillsRemaining, rowsPerPage } =
    usePaginatedTable(filtered, TEAMS_TABLE_ROWS_PER_PAGE, tableBodyRef)

  function openCreateTeamModal() {
    setEditingTeam(null)
    setShowModal(true)
  }

  function openEditTeamModal(team: EnrichedTeam) {
    setEditingTeam(team)
    setShowModal(true)
  }

  function closeTeamModal() {
    setShowModal(false)
    setEditingTeam(null)
  }

  async function syncTeamMembersForTeam(
    teamId: string,
    memberIds: string[],
    leadIds: string[],
  ): Promise<void> {
    const existing = await getTeamMembers(teamId)
    for (const row of existing) {
      if (!memberIds.includes(row.member_id)) {
        await removeTeamMember(row.id)
      }
    }
    const existingIds = new Set(existing.map((row) => row.member_id))
    const leadIdSet = new Set(leadIds)
    for (const memberId of memberIds) {
      if (!existingIds.has(memberId)) {
        await addTeamMember({
          team_id: teamId,
          member_id: memberId,
          is_lead: leadIdSet.has(memberId),
        })
      }
    }
    for (const row of existing) {
      if (!memberIds.includes(row.member_id)) continue
      const shouldLead = leadIdSet.has(row.member_id)
      if (row.is_lead !== shouldLead) {
        await updateTeamMember(row.id, { is_lead: shouldLead })
      }
    }
  }

  async function syncTeamProjectsForTeam(teamId: string, projectIds: string[]): Promise<void> {
    const existing = await getTeamProjects(teamId)
    for (const row of existing) {
      if (!projectIds.includes(row.project_id)) {
        await removeTeamProject(row.id)
      }
    }
    const existingIds = new Set(existing.map((row) => row.project_id))
    for (const projectId of projectIds) {
      if (!existingIds.has(projectId)) {
        await addTeamProject({ team_id: teamId, project_id: projectId })
      }
    }
  }

  async function saveTeam(teamData: TeamWizardSavePayload) {
    if (editingTeam) {
      await updateTeam(editingTeam.id, {
        name: teamData.name,
        schedule_weekly_report: teamData.schedule_weekly_report,
      })
      await syncTeamMembersForTeam(editingTeam.id, teamData.memberIds, teamData.leadIds)
      await syncTeamProjectsForTeam(editingTeam.id, teamData.projectIds)
      await refetchTeams({ showLoading: true, forceRefetch: true })
      closeTeamModal()
      return
    }

    await createTeamWithLinks(teamData)
  }

  async function createTeamWithLinks(teamData: TeamWizardSavePayload) {
    const created = await createTeam({
      name: teamData.name,
      schedule_weekly_report: teamData.schedule_weekly_report,
    })
    const teamId = created?.id
    if (!teamId) throw new Error("Team was created but no id was returned")

    const linkErrors: string[] = []
    for (const memberId of teamData.memberIds) {
      try {
        await addTeamMember({
          team_id: teamId,
          member_id: memberId,
          is_lead: teamData.leadIds.includes(memberId),
        })
      } catch (err) {
        linkErrors.push(
          `member ${memberId}: ${err instanceof Error ? err.message : "failed"}`,
        )
      }
    }
    for (const projectId of teamData.projectIds) {
      try {
        await addTeamProject({ team_id: teamId, project_id: projectId })
      } catch (err) {
        linkErrors.push(
          `project ${projectId}: ${err instanceof Error ? err.message : "failed"}`,
        )
      }
    }

    await refetchTeams({ showLoading: true, forceRefetch: true })
    closeTeamModal()

    if (linkErrors.length > 0) {
      throw new Error(`Team created, but some links failed: ${linkErrors.join("; ")}`)
    }
  }

  async function deleteTeam(id: string) {
    try {
      await deleteTeamApi(id)
      setTeams((prev) => prev.filter((t) => t.id !== id))
    } catch (err) {
      console.error("Failed to delete team:", err)
    }
  }

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden">
      <div className="flex min-h-0 flex-1 flex-col px-4 pb-4 pt-2">
        <div className="mb-3 flex shrink-0 items-center justify-between gap-4">
          <div className="flex flex-1 items-center gap-3">
            <button className={cn("flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold", t.tabActive)}>
              <Users className="h-4 w-4" />
              Teams
              <span className={cn("ml-1 rounded-full px-2 py-0.5 text-xs", t.tabBadge)}>{teams.length}</span>
            </button>
            <div className={cn("relative flex-1 max-w-md rounded-lg border", t.searchWrap)}>
              <Search className={cn("absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2", t.searchIcon)} />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search teams..."
                className={cn("w-full bg-transparent pl-10 pr-4 py-2 text-sm focus:outline-none", t.searchInput)}
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            {canManageTeams && (
              <button
                onClick={openCreateTeamModal}
                className={cn("flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg transition-colors", t.btnPrimary)}
              >
                <Plus className="h-4 w-4" />
                Add team
              </button>
            )}
          </div>
        </div>

        <motion.div className="flex min-h-0 flex-1 flex-col">
          {isLoading ? (
            <TeamsSkeleton isDark={isDark} rowCount={TEAMS_TABLE_ROWS_PER_PAGE} fillHeight />
          ) : (
            <motion.div
              className={cn(
                "flex min-h-0 flex-col overflow-hidden rounded-lg border",
                "flex-1",
                t.tableBorder,
                t.tableBg,
              )}
            >
            {filtered.length === 0 ? (
              <motion.div className={cn("flex flex-1 flex-col items-center justify-center", fillsRemaining ? "px-4" : "px-4 py-16")}>
                <motion.div className={cn("mb-2 flex h-10 w-10 items-center justify-center rounded-full", isDark ? "bg-[#191f31]" : "bg-slate-100")}>
                  <Users className={cn("h-5 w-5", isDark ? "text-[#3d4a3d]" : "text-slate-300")} />
                </motion.div>
                <p className={cn("text-sm", isDark ? "text-[#bccbb9]" : "text-slate-500")}>
                  {search ? `No teams matching "${search}"` : "No teams yet. Create your first team."}
                </p>
                {!search && canManageTeams && (
                  <button onClick={openCreateTeamModal} className={cn("mt-2 text-sm font-medium hover:underline", isDark ? "text-[#4be277]" : "text-blue-500")}>
                    + Add team
                  </button>
                )}
              </motion.div>
            ) : (
              <>
                <PeopleTableScroll visibleRowCount={paginatedTeams.length} scrollRef={tableBodyRef}>
                  {(rowH) => (
                    <table className="w-full h-full">
                      <thead className={cn("border-b", t.tableBorder, t.tableBg)}>
                        <tr className={t.tableHeader}>
                          <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider">Name</th>
                          <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider">Members</th>
                          <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider">Projects</th>
                          <th className="w-10 px-2" />
                        </tr>
                      </thead>
                      <tbody className={cn("divide-y", t.tableBorder)}>
                        <TeamsTable
                          teams={paginatedTeams}
                          onEdit={openEditTeamModal}
                          onDelete={deleteTeam}
                          isDark={isDark}
                          distributedRowHeight={rowH}
                        />
                      </tbody>
                    </table>
                  )}
                </PeopleTableScroll>
                <TablePagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  totalItems={filtered.length}
                  rowsPerPage={rowsPerPage}
                  onPageChange={setCurrentPage}
                  isDark={isDark}
                  borderClassName={t.tableBorder}
                />
              </>
            )}
          </motion.div>
          )}
        </motion.div>
      </div>

      {/* Modal */}
      <AnimatePresence>
        {showModal && (
          <AddTeamModal
            mode={editingTeam ? "edit" : "create"}
            initial={
              editingTeam
                ? {
                    name: editingTeam.name,
                    schedule_weekly_report: editingTeam.schedule_weekly_report,
                    memberIds: editingTeam.members.map((m) => m.id),
                    leadIds: editingTeam.members.filter((m) => m.is_lead).map((m) => m.id),
                    projectIds: editingTeam.projects.map((p) => p.id),
                  }
                : null
            }
            onClose={closeTeamModal}
            onSave={saveTeam}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
