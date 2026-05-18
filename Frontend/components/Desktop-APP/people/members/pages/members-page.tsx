"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Check, Download, Network, Search, SlidersHorizontal, Table2, Upload, UserPlus, Users, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { useTheme } from "@/components/Desktop-APP/theme-context"
import { dark, light } from "@/constants/ui/people"
import { useAuth } from "@/components/Desktop-APP/auth-context"
import {
  createInvitesBulk,
  deleteInvite,
  deleteMember,
  getInvites,
  getMembers,
  preprovisionMember,
  updateInvite,
  updateMember,
  getConnectedMembers,
  getVisibleMembersForClient,
} from "@/lib/api"
import { ALL_MEMBER_COLS } from "@/constants/people/members"
import type { AddMembersSubmission, Invite, InvitePatchBody, Member, MemberEntryAction, MemberPatchBody } from "@/types/people/members"
import { AddMembersModal } from "../modals/add-members"
import { OnboardingModal } from "../modals/onboarding-modal"
import { BatchActionsDropdown } from "../menus/batch-actions-dropdown"
import { MembersTab } from "../tables/members-tab"
import { InvitesTab } from "../tables/invites-tab"
import { MemberFiltersPanel } from "../filters/member-filters-panel"
import { MembersSkeleton, InvitesSkeleton } from "../skeletons/members-skeleton"

const MEMBERS_BANNER_DISMISSED_KEY = "vt-members-banner-dismissed-v1"

// Global cache to prevent loading skeleton flashes on tab switches
let globalMembersCache: Member[] | null = null
let globalInvitesCache: Invite[] | null = null
let globalLastFetchTime = 0
let globalFetchPromise: Promise<void> | null = null

export function MembersPage({ onNavigate }: { onNavigate?: (id: string) => void } = {}) {
  const { isDark } = useTheme()
  const t = isDark ? dark : light
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState<"members" | "invites">("members")
  const [isLoading, setIsLoading] = useState(!globalMembersCache)
  const [showBanner, setShowBanner] = useState(true)
  const [showAdd, setShowAdd] = useState(false)
  const [showFilters, setShowFilters] = useState(false)
  const [showOnboarding, setShowOnboarding] = useState(false)
  const [invites, setInvites] = useState<Invite[]>(globalInvitesCache || [])
  const [members, setMembers] = useState<Member[]>(globalMembersCache || [])
  const [treeMemberIds, setTreeMemberIds] = useState<Set<string>>(new Set())
  const memberImportInputRef = useRef<HTMLInputElement>(null)
  const [showMemberColPicker, setShowMemberColPicker] = useState(false)
  const [enabledCols, setEnabledCols] = useState<Set<string>>(
    new Set(["status", "role", "projects", "payment", "limits", "date_added", "teams", "email"])
  )
  const [colOrder, setColOrder] = useState<string[]>(["status", "role", "projects", "payment", "limits", "date_added", "teams", "email"])
  const [draggedCol, setDraggedCol] = useState<string | null>(null)
  const [sortCol, setSortCol] = useState<string | null>(null)
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc")
  const [inviteSortCol, setInviteSortCol] = useState<string | null>(null)
  const [inviteSortDir, setInviteSortDir] = useState<"asc" | "desc">("asc")
  const [inviteColOrder, setInviteColOrder] = useState<string[]>(["role", "teams", "projects", "payment", "weeklyLimit", "status"])
  const [draggedInviteCol, setDraggedInviteCol] = useState<string | null>(null)

  function toggleMemberCol(key: string) {
    setEnabledCols((prev) => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }

  function handleSort(col: string) {
    if (sortCol === col) {
      setSortDir(sortDir === "asc" ? "desc" : "asc")
    } else {
      setSortCol(col)
      setSortDir("asc")
    }
  }

  function handleInviteSort(col: string) {
    if (inviteSortCol === col) {
      setInviteSortDir(inviteSortDir === "asc" ? "desc" : "asc")
    } else {
      setInviteSortCol(col)
      setInviteSortDir("asc")
    }
  }

  function handleDragStart(col: string) {
    setDraggedCol(col)
  }

  function handleDragOver(e: React.DragEvent, col: string) {
    e.preventDefault()
    if (!draggedCol || draggedCol === col) return
  }

  function handleDrop(col: string) {
    if (!draggedCol || draggedCol === col) return
    const newOrder = [...colOrder]
    const draggedIdx = newOrder.indexOf(draggedCol)
    const targetIdx = newOrder.indexOf(col)
    newOrder.splice(draggedIdx, 1)
    newOrder.splice(targetIdx, 0, draggedCol)
    setColOrder(newOrder)
    setDraggedCol(null)
  }

  function handleDragEnd() {
    setDraggedCol(null)
  }

  function handleInviteDragStart(col: string) {
    setDraggedInviteCol(col)
  }

  function handleInviteDragOver(e: React.DragEvent, col: string) {
    e.preventDefault()
    if (!draggedInviteCol || draggedInviteCol === col) return
  }

  function handleInviteDrop(col: string) {
    if (!draggedInviteCol || draggedInviteCol === col) return
    const newOrder = [...inviteColOrder]
    const draggedIdx = newOrder.indexOf(draggedInviteCol)
    const targetIdx = newOrder.indexOf(col)
    newOrder.splice(draggedIdx, 1)
    newOrder.splice(targetIdx, 0, draggedInviteCol)
    setInviteColOrder(newOrder)
    setDraggedInviteCol(null)
  }

  function handleInviteDragEnd() {
    setDraggedInviteCol(null)
  }

  const [selectedMembers, setSelectedMembers] = useState<Set<string>>(new Set())
  const [search, setSearch] = useState("")

  const currentEmail = (user?.email || "").trim().toLowerCase()
  const currentUid = (user?.uid || "").trim()
  const currentMemberRecord =
    members.find((m) => (m.firebaseUid || "").trim() === currentUid) ??
    members.find((m) => (m.email || "").trim().toLowerCase() === currentEmail)
  const currentMemberRole = currentMemberRecord?.role ?? ""
  const normalizedRole = currentMemberRole.toLowerCase().replace(/\s+/g, "")

  // Role hierarchy for permissions
  const isSuperAdmin = normalizedRole === "superadmin"
  const isOwner = normalizedRole === "owner"
  const isAdminOrOwner = isSuperAdmin || normalizedRole === "admin" || normalizedRole === "owner"
  const isManager = normalizedRole === "manager"
  const isSuperManager = normalizedRole === "supermanager" || normalizedRole === "supermanger"
  const isManagerScopedRole = isManager || isSuperManager
  const isViewer = normalizedRole === "viewer" || normalizedRole === "client" || normalizedRole === "user"

  // Management permissions:
  // - Super Admin, Admin, Owner: can manage ALL members
  // - Manager, Super Manager: can manage only their tree members
  // - Viewer, Client, User: cannot manage members
  const canManageAllMembers = isAdminOrOwner
  const canManageTreeMembers = isManagerScopedRole
  const canManageMembers = canManageAllMembers || canManageTreeMembers
  const canViewMembersTree = isSuperAdmin || isOwner

  // Visibility:
  // - Super Admin, Admin, Owner: see ALL members
  // - Manager, Super Manager, Viewer, Client, User: see only their tree
  const canSeeAllMembers = isAdminOrOwner

  const visibleMembers = useMemo(() => {
    const deduped = (() => {
      const byKey = new Map<string, Member>()
      for (const m of members) {
        const key =
          (m.firebaseUid && `uid:${m.firebaseUid}`) ||
          ((m.email || "").trim().toLowerCase() && `email:${(m.email || "").trim().toLowerCase()}`) ||
          `id:${m.id}`
        if (!byKey.has(key)) byKey.set(key, m)
      }
      return Array.from(byKey.values())
    })()

    // Admin/Owner/SuperAdmin see all members
    if (canSeeAllMembers) return deduped

    // Others see only their tree members
    if (!currentMemberRecord) return []
    if (treeMemberIds.size === 0) return deduped.filter((m) => m.id === currentMemberRecord.id)

    return deduped.filter((m) => treeMemberIds.has(m.id))
  }, [members, canSeeAllMembers, currentMemberRecord, treeMemberIds])

  // Filter invites to only show those related to visible members
  const visibleInvites = useMemo(() => {
    if (canSeeAllMembers) return invites
    if (!currentMemberRecord) return []
    // Show invites where the email matches someone in the tree
    return invites.filter((invite) =>
      visibleMembers.some((m) => (m.email || "").toLowerCase() === (invite.email || "").toLowerCase())
    )
  }, [invites, canSeeAllMembers, currentMemberRecord, visibleMembers])

  const restrictedHiddenCols = new Set(["payment", "limits", "date_added"])
  const effectiveEnabledCols = canManageMembers
    ? enabledCols
    : new Set(Array.from(enabledCols).filter((key) => !restrictedHiddenCols.has(key)))

  useEffect(() => {
    if (!canManageMembers) setActiveTab("members")
  }, [canManageMembers])

  useEffect(() => {
    if (typeof window === "undefined") return
    try {
      const dismissed = window.localStorage.getItem(MEMBERS_BANNER_DISMISSED_KEY)
      if (dismissed === "1") setShowBanner(false)
    } catch {
      // ignore storage failures
    }
  }, [])

  // Fetch connected members (tree) for non-admin users
  // For clients/viewers: use project-based visibility to see members who share projects
  useEffect(() => {
    if (canSeeAllMembers) {
      setTreeMemberIds(new Set())
      return
    }
    if (!currentMemberRecord?.id) return

    let cancelled = false

    // Clients/Viewers use project-based visibility (tree + shared projects)
    if (isViewer) {
      getVisibleMembersForClient(currentMemberRecord.id)
        .then((result) => {
          if (cancelled) return
          setTreeMemberIds(new Set(result.all_visible))
        })
        .catch((err) => {
          if (cancelled) return
          console.error("[MembersPage] Failed to fetch visible members for client:", err)
          // Fallback: only show self
          setTreeMemberIds(new Set([currentMemberRecord.id]))
        })
    } else {
      // Managers use tree-based visibility only
      getConnectedMembers(currentMemberRecord.id)
        .then((result) => {
          if (cancelled) return
          setTreeMemberIds(new Set(result.members))
        })
        .catch((err) => {
          if (cancelled) return
          console.error("[MembersPage] Failed to fetch connected members:", err)
          // Fallback: only show self
          setTreeMemberIds(new Set([currentMemberRecord.id]))
        })
    }
    return () => { cancelled = true }
  }, [currentMemberRecord?.id, canSeeAllMembers, isViewer])

  function rowAllowedEntriesFor(member: Member): MemberEntryAction[] {
    // Check if user can manage this specific member
    const canManageThisMember = canManageAllMembers ||
      (canManageTreeMembers && treeMemberIds.has(member.id))

    if (canManageThisMember) {
      return ["edit-info", "edit-role", "edit-payment", "edit-limits", "disable-tracking", "reset-password", "remove-member"]
    }
    const isOwnRow = (member.email || "").trim().toLowerCase() === currentEmail
    return isOwnRow ? ["edit-info"] : []
  }

  useEffect(() => {
    let isMounted = true
    const startedAt = Date.now()
    const now = Date.now()

    // If currently fetching or fetched very recently
    if (globalFetchPromise || now - globalLastFetchTime < 2000) {
      if (globalMembersCache && !globalFetchPromise && isMounted) {
        setIsLoading(false)
      }
      if (globalFetchPromise) {
        globalFetchPromise.then(() => {
          if (!isMounted) return
          setMembers(globalMembersCache || [])
          setInvites(globalInvitesCache || [])
          setIsLoading(false)
        })
      }
      return
    }

    const isStale = now - globalLastFetchTime > 60000 // 1 minute cache for showing loader
    if (isStale || !globalMembersCache) {
      setIsLoading(true)
    }

    const fetchTask = Promise.allSettled([
      getMembers()
        .then((next) => {
          globalMembersCache = next as Member[]
        })
        .catch(() => {}),
      getInvites()
        .then((next) => {
          globalInvitesCache = next as Invite[]
        })
        .catch(() => {}),
    ]).then(() => {
      globalLastFetchTime = Date.now()
      globalFetchPromise = null
    })

    globalFetchPromise = fetchTask

    fetchTask.then(() => {
      if (!isMounted) return
      setMembers(globalMembersCache || [])
      setInvites(globalInvitesCache || [])
      
      // If the fetch failed, globalMembersCache will still be null.
      // In that case, keep showing the skeleton loader instead of an empty state,
      // as the background polling will keep trying to fetch it.
      if (!globalMembersCache) {
        setIsLoading(true)
        return
      }

      if (isStale) {
        const elapsed = Date.now() - startedAt
        const remaining = Math.max(0, 900 - elapsed)
        setTimeout(() => {
          if (isMounted) setIsLoading(false)
        }, remaining)
      } else {
        setIsLoading(false)
      }
    })

    return () => { isMounted = false }
  }, [])

  useEffect(() => {
    function refetch() {
      const now = Date.now()
      if (globalFetchPromise || now - globalLastFetchTime < 2000) return
      
      const fetchTask = Promise.allSettled([
        getMembers()
          .then((next) => {
            globalMembersCache = next as Member[]
            setMembers(next as Member[])
          })
          .catch(() => {})
      ]).then(() => {
        globalLastFetchTime = Date.now()
        globalFetchPromise = null
      })

      globalFetchPromise = fetchTask
    }
    const onPresencePing = () => {
      void refetch()
    }
    const id = setInterval(() => {
      void refetch()
    }, 50_000)
    const onVis = () => {
      if (document.visibilityState === "visible") void refetch()
    }
    document.addEventListener("visibilitychange", onVis)
    window.addEventListener("vt-presence-ping", onPresencePing)
    return () => {
      clearInterval(id)
      document.removeEventListener("visibilitychange", onVis)
      window.removeEventListener("vt-presence-ping", onPresencePing)
    }
  }, [])

  async function handleAddMembers(payload: AddMembersSubmission) {
    if (payload.mode === "invites") {
      const created = await createInvitesBulk(
        payload.rows.map((row) => ({ email: row.email, payRate: Number(row.payRate || 0) || undefined })),
        payload.role as any,
        payload.projects,
        { appOrigin: typeof window !== "undefined" ? window.location.origin : undefined, createdByUid: user?.uid },
      )
      if (created.length) {
        setInvites((prev) => [...created, ...prev])
      }
    } else {
      const row = payload.rows[0]
      if (!row?.name || !row?.email) return
      const result = await preprovisionMember({
        name: row.name,
        email: row.email,
        role: payload.role,
        projects: payload.projects,
        payRate: Number(row.payRate || 0) || undefined,
        sendWelcomeEmail: payload.sendWelcomeEmail,
        createdByUid: user?.uid,
      })
      if (typeof window !== "undefined" && result.tempPassword) {
        window.alert(
          `Pre-provisioned sign-in (copy for the user until email is configured):\n\nEmail: ${row.email}\nPassword: ${result.tempPassword}\n\nThey will choose a new password after first sign-in.`,
        )
      }
      const nextInvites = await getInvites()
      setInvites(nextInvites)
    }
  }

  async function handlePatchMember(id: string, body: MemberPatchBody) {
    // Verify permission before patching
    const canPatch = canManageAllMembers || (canManageTreeMembers && treeMemberIds.has(id))
    if (!canPatch) {
      console.error("[MembersPage] Permission denied: cannot edit member outside your tree")
      return Promise.reject(new Error("Permission denied"))
    }

    const updated = (await updateMember(id, body as any, "desktop-members")) as Member
    setMembers((prev) => prev.map((m) => (m.id === id ? { ...m, ...updated } : m)))
    return updated
  }

  async function handleRemoveMember(id: string) {
    // Verify permission before removing
    const member = members.find((m) => m.id === id)
    if (!member) return

    const canRemove = canManageAllMembers || (canManageTreeMembers && treeMemberIds.has(id))
    if (!canRemove) {
      console.error("[MembersPage] Permission denied: cannot remove member outside your tree")
      return
    }

    await deleteMember(id)
    setMembers((prev) => prev.filter((m) => m.id !== id))
  }

  async function handlePatchInvite(id: string, body: InvitePatchBody) {
    const updated = (await updateInvite(id, body as any, "desktop-members")) as Invite
    setInvites((prev) => prev.map((i) => (i.id === id ? { ...i, ...updated } : i)))
  }

  async function handleRemoveInvite(id: string) {
    await deleteInvite(id)
    setInvites((prev) => prev.filter((i) => i.id !== id))
  }

  async function handleBatchRemoveMembers(ids: string[]) {
    // Filter to only remove members the user has permission to remove
    const allowedIds = ids.filter((id) =>
      canManageAllMembers || (canManageTreeMembers && treeMemberIds.has(id))
    )

    if (allowedIds.length === 0) {
      console.error("[MembersPage] Permission denied: cannot remove any selected members outside your tree")
      return
    }

    if (allowedIds.length < ids.length) {
      console.warn(`[MembersPage] Removed ${ids.length - allowedIds.length} members from batch (permission denied)`)
    }

    await Promise.all(allowedIds.map((id) => deleteMember(id)))
    setMembers((prev) => prev.filter((m) => !allowedIds.includes(m.id)))
    setSelectedMembers((prev) => {
      const next = new Set(prev)
      for (const id of allowedIds) next.delete(id)
      return next
    })
  }

  async function handleRemoveMembers(ids: string[]) {
    await Promise.all(ids.map((id) => handleRemoveMember(id)))
    setSelectedMembers(new Set())
  }

  return (
    <div className="relative">
      {showBanner && canManageMembers && (
        <div className={cn("w-full mx-4 my-2 rounded-xl border bg-gradient-to-r", t.bannerBg, t.bannerBorder)}>
          <div className="px-4 py-3">
            <div className="flex items-center justify-between gap-4">
              <p className={cn("text-sm", t.bannerText)}>
                Create teams to auto assign members to projects and delegate tasks to team leads
              </p>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    setShowBanner(false)
                    try {
                      window.localStorage.setItem(MEMBERS_BANNER_DISMISSED_KEY, "1")
                    } catch {
                      // ignore storage failures
                    }
                  }}
                  className={cn("text-sm font-medium", t.bannerLink)}
                >
                  Don't show again
                </button>
                <button
                  onClick={() => {}}
                  className={cn("px-3 py-1.5 text-sm font-semibold rounded-md transition-colors", t.btnPrimary)}
                >
                  Try out it now
                </button>
                <button onClick={() => setShowBanner(false)} className={cn("p-1.5", t.bannerClose)}>
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="px-4 py-6">
        {canManageMembers && (
          <div className="mb-6 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setActiveTab("members")}
                className={cn(
                  "flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg transition-colors",
                  activeTab === "members" ? t.tabActive : t.tabInactive
                )}
              >
                <Users className="h-4 w-4" />
                Members
                <span className={cn("ml-1 rounded-full px-2 py-0.5 text-xs", t.tabBadge)}>{visibleMembers.length}</span>
              </button>
              <button
                onClick={() => setActiveTab("invites")}
                className={cn(
                  "flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg transition-colors",
                  activeTab === "invites" ? t.tabActive : t.tabInactive
                )}
              >
                <UserPlus className="h-4 w-4" />
                Invites
                <span className={cn("ml-1 rounded-full px-2 py-0.5 text-xs", t.tabBadge)}>{invites.length}</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowOnboarding(true)}
                className={cn("flex items-center gap-2 px-3 py-2 text-sm font-medium transition-colors", t.btnSecondary)}
              >
                <Check className="h-4 w-4" />
                Onboarding
              </button>
              {canViewMembersTree && (
                <button
                  onClick={() => onNavigate?.("people-members-tree")}
                  className={cn("flex items-center gap-2 px-3 py-2 text-sm font-medium transition-colors", t.btnSecondary)}
                >
                  <Network className="h-4 w-4" />
                  Members tree
                </button>
              )}
              <button
                onClick={() => setShowFilters(true)}
                className={cn("flex items-center gap-2 px-3 py-2 text-sm font-medium transition-colors", t.btnSecondary)}
              >
                <SlidersHorizontal className="h-4 w-4" />
                Filters
              </button>
              <div className={cn("h-4 w-px", t.divider)} />
              <input
                ref={memberImportInputRef}
                type="file"
                accept=".csv,.xlsx"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (file) {
                    e.target.value = ""
                  }
                }}
              />
              <button
                onClick={() => memberImportInputRef.current?.click()}
                className={cn("flex items-center gap-2 px-3 py-2 text-sm font-medium transition-colors", t.btnSecondary)}
              >
                <Upload className="h-4 w-4" />
                Import
              </button>
              <button
                onClick={() => {}}
                className={cn("flex items-center gap-2 px-3 py-2 text-sm font-medium transition-colors", t.btnSecondary)}
              >
                <Download className="h-4 w-4" />
                Export
              </button>
              <button
                onClick={() => setShowAdd(true)}
                className={cn("flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg transition-colors", t.btnPrimary)}
              >
                <UserPlus className="h-4 w-4" />
                Add members
              </button>
            </div>
          </div>
        )}

        <div className="py-4" />

        <div className="mb-4 flex items-center justify-between gap-4">
          <div className="flex flex-1 items-center gap-3">
            {!canManageMembers && (
              <button
                onClick={() => setActiveTab("members")}
                className={cn("flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold", t.tabActive)}
              >
                <Users className="h-4 w-4" />
                Members
                <span className={cn("ml-1 rounded-full px-2 py-0.5 text-xs", t.tabBadge)}>{visibleMembers.length}</span>
              </button>
            )}
            <div className={cn("relative flex-1 max-w-md rounded-lg border", t.searchWrap)}>
              <Search className={cn("absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2", t.searchIcon)} />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search members..."
                className={cn("w-full bg-transparent pl-10 pr-4 py-2 text-sm focus:outline-none", t.searchInput)}
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            {activeTab === "members" && canManageMembers && (
              <BatchActionsDropdown
                disabled={selectedMembers.size === 0}
                selectedIds={Array.from(selectedMembers)}
                onRemoveMembers={handleRemoveMembers}
                isDark={isDark}
              />
            )}
            {canManageMembers && (
              <div className="relative">
                <button
                  onClick={() => setShowMemberColPicker((v) => !v)}
                  className={cn("flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium shadow-sm transition-colors", isDark ? "border-[#3d4a3d]/40 bg-[#191f31] text-[#bccbb9] hover:bg-[#2e3447]" : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50")}
                >
                  <Table2 className="h-4 w-4" />
                  Columns
                </button>
                {showMemberColPicker && (
                  <>
                    <div className="fixed inset-0" onClick={() => setShowMemberColPicker(false)} />
                    <div className={cn("absolute right-0 top-full z-20 mt-1 w-48 rounded-xl border py-2 shadow-xl", t.dropdown)}>
                      <div className={cn("px-3 py-1.5 text-xs font-semibold uppercase tracking-wider", t.dropdownHeader)}>
                        Show columns
                      </div>
                      {ALL_MEMBER_COLS.map((col) => (
                        <button
                          key={col.key}
                          onClick={() => toggleMemberCol(col.key)}
                          className={cn(
                            "flex w-full items-center justify-between px-3 py-2 text-sm transition-colors",
                            enabledCols.has(col.key)
                              ? isDark ? "text-[#dce1fb] hover:bg-[#2e3447]" : "text-slate-800 hover:bg-slate-50"
                              : isDark ? "text-[#bccbb9] hover:bg-[#2e3447]" : "text-slate-400 hover:bg-slate-50"
                          )}
                        >
                          {col.label}
                          {enabledCols.has(col.key) && <Check className={cn("h-3.5 w-3.5", isDark ? "text-[#4be277]" : "text-blue-500")} />}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="py-4" />

        {isLoading ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === "members" ? (
              <MembersSkeleton isDark={isDark} rowCount={6} />
            ) : (
              <InvitesSkeleton isDark={isDark} rowCount={4} />
            )}
          </motion.div>
        ) : (
          <AnimatePresence mode="wait">
            {activeTab === "members" ? (
              <motion.div
                key="members"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
              >
                <MembersTab
                  members={visibleMembers}
                  onRemoveMember={handleRemoveMember}
                  onPatchMember={handlePatchMember}
                  onNavigate={onNavigate}
                  enabledCols={effectiveEnabledCols}
                  selected={selectedMembers}
                  setSelected={setSelectedMembers}
                  search={search}
                  sortCol={sortCol}
                  sortDir={sortDir}
                  onSort={handleSort}
                  colOrder={colOrder}
                  draggedCol={draggedCol}
                  onDragStart={handleDragStart}
                  onDragOver={handleDragOver}
                  onDrop={handleDrop}
                  onDragEnd={handleDragEnd}
                  canManage={canManageMembers}
                  getRowAllowedEntries={rowAllowedEntriesFor}
                  isDark={isDark}
                  currentUserMemberId={currentMemberRecord?.id}
                />
              </motion.div>
            ) : (
              <motion.div
                key="invites"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
              >
                <InvitesTab
                  invites={visibleInvites}
                  search={search}
                  selected={selectedMembers}
                  setSelected={setSelectedMembers}
                  onPatchInvite={handlePatchInvite}
                  onRemoveInvite={handleRemoveInvite}
                  onNavigate={onNavigate}
                  sortCol={inviteSortCol}
                  sortDir={inviteSortDir}
                  onSort={handleInviteSort}
                  colOrder={inviteColOrder}
                  draggedCol={draggedInviteCol}
                  onDragStart={handleInviteDragStart}
                  onDragOver={handleInviteDragOver}
                  onDrop={handleInviteDrop}
                  onDragEnd={handleInviteDragEnd}
                  isDark={isDark}
                />
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </div>

      <AnimatePresence>
        {showAdd && (
          <AddMembersModal
            onClose={() => setShowAdd(false)}
            onAdd={handleAddMembers}
          />
        )}
        {showOnboarding && <OnboardingModal onClose={() => setShowOnboarding(false)} />}
        {showFilters && <MemberFiltersPanel onClose={() => setShowFilters(false)} />}
      </AnimatePresence>
    </div>
  )
}
