"use client"

import { useMemo, useState, useEffect, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Search, Plus, X, Users, Check } from "lucide-react"
import { cn } from "@/lib/utils"
import { useTheme } from "@/components/Desktop-APP/theme-context"
import { useAuth } from "@/components/Desktop-APP/auth-context"
import { dark, light } from "@/constants/ui/people"
import { TEAM_BANNER_DISMISSED_KEY } from "../constants"
import { PEOPLE_TABLE_ROWS_PER_PAGE } from "../../shared/constants"
import { useCachedList, usePaginatedTable } from "../../shared/hooks"
import { PeopleTableScroll, TablePagination } from "../../shared/ui"
import { TeamsTable } from "../tables"
import { AddTeamModal } from "../modals"
import { fetchEnrichedTeams, type EnrichedTeam } from "../lib/enrich-teams"
import { TeamsSkeleton } from "../skeletons/teams-skeleton"
import { createTeam, deleteTeam as deleteTeamApi } from "@/lib/api/teams"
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
  const [search, setSearch] = useState("")
  const [showBanner, setShowBanner] = useState(true)
  const [dontShow, setDontShow] = useState(false)
  const [showModal, setShowModal] = useState(false)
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

  // Check localStorage for banner dismissed state
  useEffect(() => {
    if (typeof window === "undefined") return
    try {
      const dismissed = window.localStorage.getItem(TEAM_BANNER_DISMISSED_KEY)
      if (dismissed === "1") setShowBanner(false)
    } catch {
      // ignore storage failures
    }
  }, [])

  const filtered = useMemo(
    () => teams.filter((t) => t.name.toLowerCase().includes(search.toLowerCase())),
    [teams, search]
  )

  const containerRef = useRef<HTMLDivElement>(null)
  const { currentPage, setCurrentPage, totalPages, visibleRows: paginatedTeams, fillsRemaining, rowsPerPage } =
    usePaginatedTable(filtered, undefined, containerRef)

  async function addTeam(teamData: { name: string; schedule_weekly_report?: boolean }) {
    try {
      await createTeam(teamData)
      await refetchTeams({ showLoading: true, forceRefetch: true })
      setShowModal(false)
    } catch (err) {
      console.error("Failed to create team:", err)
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

  function handleDismissBanner() {
    setShowBanner(false)
    if (dontShow) {
      try {
        window.localStorage.setItem(TEAM_BANNER_DISMISSED_KEY, "1")
      } catch {
        // ignore
      }
    }
  }

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden">
      {/* Benefits banner - only for privileged roles */}
      <AnimatePresence>
        {showBanner && canManageTeams && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, height: 0, marginBottom: 0 }}
            transition={{ duration: 0.2 }}
            className={cn("relative mx-4 mb-2 mt-1 shrink-0 overflow-hidden rounded-2xl px-6 py-5", t.bannerBg, t.bannerBorder)}
          >
            <button
              onClick={handleDismissBanner}
              className={cn("absolute top-4 right-4 p-1.5 rounded-lg transition-colors", isDark ? "hover:bg-white/10" : "hover:bg-purple-100")}
            >
              <X className={cn("w-4 h-4", t.bannerClose)} />
            </button>

            <div className="flex items-start gap-4">
              <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center shrink-0", t.purpleIconBg)}>
                <Users className={cn("w-6 h-6", t.purpleIcon)} />
              </div>
              <div className="flex-1">
                <h3 className={cn("text-base font-bold mb-1", t.modalHeader)}>Benefits of teams</h3>
                <p className={cn("text-sm leading-relaxed mb-3", t.modalText)}>
                  Having teams makes it quick and easy to add new people to several projects automatically. It also
                  allows you to assign a team lead with extra permissions for the people on their team.
                </p>

                {/* Feature bullets */}
                <div className="flex flex-wrap gap-x-6 gap-y-1.5 mb-4">
                  {[
                    "Assign members to projects automatically",
                    "Manage team lead permissions",
                    "Measure team productivity",
                  ].map((f) => (
                    <div key={f} className="flex items-center gap-2">
                      <div className={cn("w-1.5 h-1.5 rounded-full shrink-0", isDark ? "bg-[#4be277]" : "bg-purple-500")} />
                      <span className={cn("text-sm", t.tableCell)}>{f}</span>
                    </div>
                  ))}
                </div>

                {/* Actions */}
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setShowModal(true)}
                    className={cn("px-4 py-2 text-sm font-semibold rounded-lg transition-colors", t.btnPrimary)}
                  >
                    Create team
                  </button>
                  <button className={cn("px-4 py-2 text-sm font-semibold rounded-lg border transition-colors", isDark ? "text-[#4be277] border-[#4be277]/50 hover:bg-[#4be277]/10" : "text-purple-600 border-purple-400 hover:bg-purple-50")}>
                    Learn more
                  </button>
                  <label className="flex items-center gap-2 cursor-pointer select-none ml-2">
                    <div
                      onClick={() => setDontShow((v) => !v)}
                      className={cn(
                        "w-4 h-4 rounded border-2 flex items-center justify-center transition-colors cursor-pointer",
                        dontShow
                          ? isDark ? "bg-[#4be277] border-[#4be277]" : "bg-purple-500 border-purple-500"
                          : isDark ? "border-[#3d4a3d]" : "border-slate-300"
                      )}
                    >
                      {dontShow && <Check className={cn("w-2.5 h-2.5", isDark ? "text-[#0c1324]" : "text-white")} />}
                    </div>
                    <span className={cn("text-sm", t.modalText)}>Don&apos;t show this again</span>
                  </label>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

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
                onClick={() => setShowModal(true)}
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
            <TeamsSkeleton isDark={isDark} rowCount={PEOPLE_TABLE_ROWS_PER_PAGE} fillHeight />
          ) : (
            <motion.div
              ref={containerRef}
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
                  <button onClick={() => setShowModal(true)} className={cn("mt-2 text-sm font-medium hover:underline", isDark ? "text-[#4be277]" : "text-blue-500")}>
                    + Add team
                  </button>
                )}
              </motion.div>
            ) : (
              <>
                <PeopleTableScroll fillsRemaining={fillsRemaining} visibleRowCount={paginatedTeams.length}>
                  {() => (
                    <table className="w-full">
                      <thead className={cn("sticky top-0 z-10 border-b", t.tableBorder, t.tableBg)}>
                        <tr className={t.tableHeader}>
                          <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider">Name</th>
                          <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider">Members</th>
                          <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider">Projects</th>
                          <th className="w-10 px-2" />
                        </tr>
                      </thead>
                      <tbody className={cn("divide-y", t.tableBorder)}>
                        <TeamsTable teams={paginatedTeams} onDelete={deleteTeam} isDark={isDark} />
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
        {showModal && <AddTeamModal onClose={() => setShowModal(false)} onSave={addTeam} />}
      </AnimatePresence>
    </div>
  )
}
