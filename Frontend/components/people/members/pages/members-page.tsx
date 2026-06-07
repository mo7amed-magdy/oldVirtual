"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Check, Download, Network, Search, SlidersHorizontal, Table2, Upload, UserPlus, Users } from "lucide-react"
import { cn } from "@/lib/utils"
import { useTheme } from "@/components/providers/theme-context"
import { dark, light } from "@/constants/ui/people"
import { useAuth } from "@/components/providers/auth-context"
import { usePageSearch } from "@/components/layout"
import { getInvites, getMembers } from "@/lib/api"
import { LIST_REFETCH_INTERVAL_MS } from "@/lib/config/firestore-throttle"
import { ALL_MEMBER_COLS } from "@/constants/people/members"
import type { AddMembersSubmission, Invite, Member, MemberEntryAction } from "@/types/people/members"
import { AddMembersModal, OnboardingModal } from "../modals"
import { BatchActionsDropdown } from "../menus"
import { MembersTab, InvitesTab } from "../tables"
import { MemberFiltersPanel } from "../filters/member-filters-panel"
import { MembersSkeleton, InvitesSkeleton } from "../skeletons"
import { MEMBERS_TABLE_ROWS_PER_PAGE } from "../../shared/constants"
import { useCachedMultiList } from "../../shared/hooks"

// Custom hooks for extracted logic
import { useMemberColumns } from "../hooks/use-member-columns"
import { useInviteColumns } from "../hooks/use-invite-columns"
import { useMembersHierarchy } from "../hooks/use-members-hierarchy"
import { useMemberMutations } from "../hooks/use-member-mutations"

export function MembersPage({ onNavigate }: { onNavigate?: (id: string) => void } = {}) {
  const { isDark } = useTheme()
  const t = isDark ? dark : light
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState<"members" | "invites">("members")
  const [showAdd, setShowAdd] = useState(false)
  const [showFilters, setShowFilters] = useState(false)
  const [showOnboarding, setShowOnboarding] = useState(false)

  const {
    data: { members, invites },
    setData: setMembersListData,
    isLoading,
  } = useCachedMultiList({
    namespace: "people-members",
    lists: {
      members: { fetch: getMembers },
      invites: { fetch: getInvites },
    },
    loadingKey: "members",
    staleMs: 60_000,
    refetchIntervalMs: LIST_REFETCH_INTERVAL_MS,
    refetchOnVisibility: true,
    presencePingEvent: "vt-activity-ping",
    backgroundRefetchKeys: ["members"],
  })

  const setMembers = (value: Member[] | ((prev: Member[]) => Member[])): void => {
    setMembersListData("members", value)
  }
  const setInvites = (value: Invite[] | ((prev: Invite[]) => Invite[])): void => {
    setMembersListData("invites", value)
  }

  const [selectedMembers, setSelectedMembers] = useState<Set<string>>(new Set())
  const [selectedInvites, setSelectedInvites] = useState<Set<string>>(new Set())
  const { query: search, setQuery: setSearch } = usePageSearch()

  const memberImportInputRef = useRef<HTMLInputElement>(null)
  const [showMemberColPicker, setShowMemberColPicker] = useState(false)

  // Custom Columns Hook
  const {
    enabledCols,
    colOrder,
    draggedCol,
    sortCol,
    sortDir,
    toggleMemberCol,
    handleSort,
    handleDragStart,
    handleDragOver,
    handleDrop,
    handleDragEnd,
  } = useMemberColumns()

  // Custom Invites Columns Hook
  const {
    inviteSortCol,
    inviteSortDir,
    inviteColOrder,
    draggedInviteCol,
    handleInviteSort,
    handleInviteDragStart,
    handleInviteDragOver,
    handleInviteDrop,
    handleInviteDragEnd,
  } = useInviteColumns()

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
  const isViewer = normalizedRole === "viewer" || normalizedRole === "client" || normalizedRole === "user" || normalizedRole.startsWith("employee")

  // Management permissions:
  const canManageAllMembers = isAdminOrOwner
  const canManageTreeMembers = isManagerScopedRole
  const canManageMembers = canManageAllMembers || canManageTreeMembers
  const canViewMembersTree = isSuperAdmin || isOwner
  const canSeeAllMembers = isAdminOrOwner

  // Custom Hierarchy Hook
  const treeMemberIds = useMembersHierarchy({
    canSeeAllMembers,
    currentMemberId: currentMemberRecord?.id,
    isViewer,
  })

  // Custom Mutations Hook
  const {
    handleAddMembers,
    handlePatchMember,
    handleSaveProfile,
    handleRemoveMember,
    handlePatchInvite,
    handleRemoveInvite,
    handleRemoveMembers: baseRemoveMembers,
  } = useMemberMutations({
    user,
    setMembers,
    setInvites,
    canManageAllMembers,
    canManageTreeMembers,
    treeMemberIds,
    members,
  })

  async function handleRemoveMembers(ids: string[]) {
    await baseRemoveMembers(ids)
    setSelectedMembers(new Set())
  }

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

  return (
    <motion.div className="flex h-full min-h-0 flex-col overflow-hidden">
      <motion.div className="flex min-h-0 flex-1 flex-col px-4 pb-4 pt-2">
        {canManageMembers && (
          <div className="mb-4 flex shrink-0 items-center justify-between gap-4">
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
                <span className={cn("ml-1 rounded-full px-2 py-0.5 text-xs", t.tabBadge)}>{visibleInvites.length}</span>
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

        <motion.div className="mb-3 flex shrink-0 items-center justify-between gap-4">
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
                placeholder={activeTab === "invites" ? "Search invites..." : "Search members..."}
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
        </motion.div>

        <motion.div className="flex min-h-0 flex-1 flex-col">
          {isLoading ? (
            <motion.div
              className="flex min-h-0 flex-1 flex-col"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.2 }}
            >
              {activeTab === "members" ? (
                <MembersSkeleton isDark={isDark} rowCount={MEMBERS_TABLE_ROWS_PER_PAGE} fillHeight />
              ) : (
                <InvitesSkeleton isDark={isDark} rowCount={MEMBERS_TABLE_ROWS_PER_PAGE} fillHeight />
              )}
            </motion.div>
          ) : (
            <AnimatePresence mode="wait">
              {activeTab === "members" ? (
                <motion.div
                  key="members"
                  className="flex h-full min-h-0 flex-1 flex-col"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15 }}
                >
                  <MembersTab
                    members={visibleMembers}
                    onRemoveMember={handleRemoveMember}
                    onPatchMember={handlePatchMember}
                    onSaveProfile={handleSaveProfile}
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
                    rowsPerPage={MEMBERS_TABLE_ROWS_PER_PAGE}
                  />
                </motion.div>
              ) : (
                <motion.div
                  key="invites"
                  className="flex h-full min-h-0 flex-1 flex-col"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15 }}
                >
                  <InvitesTab
                    invites={visibleInvites}
                    search={search}
                    selected={selectedInvites}
                    setSelected={setSelectedInvites}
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
                    rowsPerPage={MEMBERS_TABLE_ROWS_PER_PAGE}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          )}
        </motion.div>
      </motion.div>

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
    </motion.div>
  )
}
