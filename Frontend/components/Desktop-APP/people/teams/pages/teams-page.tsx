"use client"

import { useMemo, useState, useEffect, useCallback, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Search, Plus, X, Users, Check, ChevronLeft, ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"
import { useTheme } from "@/components/Desktop-APP/theme-context"
import { useAuth } from "@/components/Desktop-APP/auth-context"
import { dark, light } from "@/constants/ui/people"
import { TEAM_BANNER_DISMISSED_KEY } from "../constants"
import { TeamsTable } from "../tables"
import { AddTeamModal } from "../modals"
import type { TeamWithRelations } from "../types"
import { TeamsSkeleton } from "../skeletons/teams-skeleton"
import {
  getTeams,
  createTeam,
  deleteTeam as deleteTeamApi,
  getTeamMembers,
  getTeamProjects,
} from "@/lib/api/teams"
import { getMembers } from "@/lib/api/members"
import { getProjects } from "@/lib/api/projects"

interface EnrichedTeam extends TeamWithRelations {
  memberCount: number
  projectCount: number
}

// Global cache to prevent loading skeleton flashes on tab switches
let globalTeamsCache: EnrichedTeam[] | null = null
let globalLastFetchTime = 0
let globalFetchPromise: Promise<void> | null = null

export function TeamsPage() {
  const { isDark } = useTheme()
  const t = isDark ? dark : light
  const { user, profile } = useAuth()
  const [teams, setTeams] = useState<EnrichedTeam[]>(globalTeamsCache || [])
  const [isLoading, setIsLoading] = useState(!globalTeamsCache)
  const isMountedRef = useRef(true)
  const [search, setSearch] = useState("")
  const [showBanner, setShowBanner] = useState(true)
  const [dontShow, setDontShow] = useState(false)
  const [showModal, setShowModal] = useState(false)
  const [currentMemberRole, setCurrentMemberRole] = useState<string>("")

  useEffect(() => {
    isMountedRef.current = true
    return () => { isMountedRef.current = false }
  }, [])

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

  // Fetch teams from backend. Initial load and explicit refreshes use skeletons.
  const fetchTeams = useCallback((options?: { showLoading?: boolean; forceRefetch?: boolean }) => {
    const showLoading = options?.showLoading ?? false
    const forceRefetch = options?.forceRefetch ?? false
    const startedAt = Date.now()
    const now = Date.now()

    if (!forceRefetch && (globalFetchPromise || now - globalLastFetchTime < 2000)) {
      if (globalFetchPromise) {
        globalFetchPromise.then(() => {
          if (!isMountedRef.current) return
          setTeams(globalTeamsCache || [])
          if (showLoading && globalTeamsCache) setIsLoading(false)
        })
      } else {
        if (showLoading && globalTeamsCache && isMountedRef.current) setIsLoading(false)
      }
      return Promise.resolve()
    }

    if (showLoading && !globalTeamsCache && isMountedRef.current) {
      setIsLoading(true)
    }

    const fetchTask = Promise.all([
      getTeams(),
      getTeamMembers(),
      getTeamProjects(),
      getMembers(),
      getProjects(),
    ]).then(([teamsData, teamMembersData, teamProjectsData, membersData, projectsData]) => {
      // Enrich teams with member and project data
      const enriched: EnrichedTeam[] = teamsData.map((team) => {
        const memberRelations = teamMembersData.filter((tm) => tm.team_id === team.id)
        const projectRelations = teamProjectsData.filter((tp) => tp.team_id === team.id)

        const members = memberRelations.map((mr) => {
          const member = membersData.find((m) => m.id === mr.member_id)
          return {
            id: mr.member_id,
            name: member?.name || "Unknown",
            avatar: member?.avatar || member?.name?.slice(0, 2).toUpperCase() || "?",
            color: member?.avatarColor || "#6366f1",
            is_lead: mr.is_lead,
          }
        })

        const leads = members.filter((m) => m.is_lead).map((m) => m.name)

        const projects = projectRelations.map((pr) => {
          const project = projectsData.find((p) => p.id === pr.project_id)
          return {
            id: pr.project_id,
            name: project?.name || "Unknown Project",
          }
        })

        return {
          ...team,
          members,
          projects,
          leads,
          memberCount: members.length,
          projectCount: projects.length,
        }
      })
      globalTeamsCache = enriched
    }).catch(err => {
      console.error("Failed to fetch teams:", err)
    }).finally(() => {
      globalLastFetchTime = Date.now()
      globalFetchPromise = null
    })

    globalFetchPromise = fetchTask

    return fetchTask.then(() => {
      if (!isMountedRef.current) return
      setTeams(globalTeamsCache || [])
      
      // If fetch failed, keep skeleton
      if (!globalTeamsCache) {
        setIsLoading(true)
        return
      }

      if (showLoading) {
        const elapsed = Date.now() - startedAt
        const remaining = Math.max(0, 900 - elapsed)
        setTimeout(() => {
          if (isMountedRef.current) setIsLoading(false)
        }, remaining)
      } else {
        setIsLoading(false)
      }
    })
  }, [])

  useEffect(() => {
    fetchTeams({ showLoading: true })
  }, [fetchTeams])

  // Periodic refetch
  useEffect(() => {
    function refetch() {
      void fetchTeams({ showLoading: true })
    }
    const id = setInterval(() => {
      void refetch()
    }, 50_000)
    const onVis = () => {
      if (document.visibilityState === "visible") void refetch()
    }
    document.addEventListener("visibilitychange", onVis)
    return () => {
      clearInterval(id)
      document.removeEventListener("visibilitychange", onVis)
    }
  }, [fetchTeams])

  const filtered = useMemo(
    () => teams.filter((t) => t.name.toLowerCase().includes(search.toLowerCase())),
    [teams, search]
  )

  const [currentPage, setCurrentPage] = useState(1)
  const rowsPerPage = 5
  const totalPages = Math.ceil(filtered.length / rowsPerPage)

  useEffect(() => {
    setCurrentPage(1)
  }, [search])

  const paginatedTeams = useMemo(() => {
    const start = (currentPage - 1) * rowsPerPage
    return filtered.slice(start, start + rowsPerPage)
  }, [filtered, currentPage, rowsPerPage])

  async function addTeam(teamData: { name: string; schedule_weekly_report?: boolean }) {
    try {
      await createTeam(teamData)
      await fetchTeams({ showLoading: true, forceRefetch: true })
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
    <div className="relative">
      {/* Benefits banner - only for privileged roles */}
      <AnimatePresence>
        {showBanner && canManageTeams && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, height: 0, marginBottom: 0 }}
            transition={{ duration: 0.2 }}
            className={cn("relative rounded-2xl px-6 py-5 overflow-hidden mx-4 my-2", t.bannerBg, t.bannerBorder)}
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

      <div className="px-4 py-6">
        {/* Tab + Search + Add row */}
        <div className="mb-4 flex items-center justify-between gap-4">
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

        <div className="py-4" />

        {isLoading ? (
          <TeamsSkeleton isDark={isDark} rowCount={4} />
        ) : (
          <div className={cn("rounded-lg border", t.tableBorder, t.tableBg)}>
            <table className="w-full">
              <thead className={cn("border-b", t.tableBorder)}>
                <tr className={t.tableHeader}>
                  <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider">Name</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider">Members</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider">Projects</th>
                  <th className="w-10 px-2" />
                </tr>
              </thead>
              <tbody className={cn("divide-y", t.tableBorder)}>
                <TeamsTable teams={paginatedTeams} search={search} onDelete={deleteTeam} onAdd={() => setShowModal(true)} isDark={isDark} />
              </tbody>
            </table>

            {/* Pagination */}
            {!isLoading && totalPages > 1 && (
              <div className={cn("flex items-center justify-between px-5 py-3 border-t", t.tableBorder)}>
                <div className={cn("text-sm", isDark ? "text-[#bccbb9]" : "text-slate-500")}>
                  Showing {(currentPage - 1) * rowsPerPage + 1}–{Math.min(currentPage * rowsPerPage, filtered.length)} of {filtered.length}
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={(e) => { e.preventDefault(); setCurrentPage((p) => Math.max(1, p - 1)) }}
                    disabled={currentPage === 1}
                    className={cn("p-1 rounded transition-colors disabled:opacity-50 disabled:pointer-events-none", isDark ? "text-[#bccbb9] hover:bg-[#2e3447]" : "text-slate-500 hover:bg-slate-100")}
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  {(() => {
                    const items = []
                    for (let i = 1; i <= totalPages; i++) {
                      items.push(
                        <button
                          key={i}
                          onClick={(e) => { e.preventDefault(); setCurrentPage(i) }}
                          className={cn(
                            "min-w-[28px] h-7 px-1 text-sm rounded transition-colors flex items-center justify-center",
                            currentPage === i 
                              ? (isDark ? "bg-[#4be277] text-[#0c1324]" : "bg-blue-500 text-white")
                              : (isDark ? "text-[#bccbb9] hover:bg-[#2e3447]" : "text-slate-600 hover:bg-slate-100")
                          )}
                        >
                          {i}
                        </button>
                      )
                    }
                    return items
                  })()}

                  <button
                    onClick={(e) => { e.preventDefault(); setCurrentPage((p) => Math.min(totalPages, p + 1)) }}
                    disabled={currentPage === totalPages}
                    className={cn("p-1 rounded transition-colors disabled:opacity-50 disabled:pointer-events-none", isDark ? "text-[#bccbb9] hover:bg-[#2e3447]" : "text-slate-500 hover:bg-slate-100")}
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Modal */}
      <AnimatePresence>
        {showModal && <AddTeamModal onClose={() => setShowModal(false)} onSave={addTeam} />}
      </AnimatePresence>
    </div>
  )
}
