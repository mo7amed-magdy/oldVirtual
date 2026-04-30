"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Check, Download, Search, SlidersHorizontal, Table2, Upload, UserPlus, Users, X } from "lucide-react"
import { cn } from "@/lib/utils"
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
} from "@/lib/api"
import { ALL_MEMBER_COLS, INVITES_SESSION_KEY, MEMBERS_SESSION_KEY } from "@/constants/people/members"
import type { AddMembersSubmission, Invite, InvitePatchBody, Member, MemberEntryAction, MemberPatchBody } from "@/types/people/members"
import { mergeInviteLists, mergeMemberLists, readSessionJsonArray, writeSessionJson } from "@/lib/members"
import { AddMembersModal } from "../modals/add-members"
import { OnboardingModal } from "../modals/onboarding-modal"
import { BatchActionsDropdown } from "../menus/batch-actions-dropdown"
import { MembersTab } from "../tables/members-tab"
import { InvitesTab } from "../tables/invites-tab"
import { MemberFiltersPanel } from "../filters/member-filters-panel"

const MEMBERS_BANNER_DISMISSED_KEY = "vt-members-banner-dismissed-v1"

export function MembersPage({ onNavigate }: { onNavigate?: (id: string) => void } = {}) {
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState<"members" | "invites">("members")
  const [showBanner, setShowBanner] = useState(true)
  const [showAdd, setShowAdd] = useState(false)
  const [showFilters, setShowFilters] = useState(false)
  const [showOnboarding, setShowOnboarding] = useState(false)
  const [invites, setInvites] = useState<Invite[]>(() => readSessionJsonArray<Invite>(INVITES_SESSION_KEY))
  const [members, setMembers] = useState<Member[]>(() => readSessionJsonArray<Member>(MEMBERS_SESSION_KEY))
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
  const isAdminOrOwner = normalizedRole === "admin" || normalizedRole === "owner"
  const isManagerScopedRole = normalizedRole === "manager" || normalizedRole === "supermanger" || normalizedRole === "supermanager"
  const canManageMembers = isAdminOrOwner || isManagerScopedRole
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

    if (isAdminOrOwner) return deduped

    const self =
      deduped.find((m) => (m.firebaseUid || "").trim() === currentUid) ??
      deduped.find((m) => (m.email || "").trim().toLowerCase() === currentEmail)
    if (!self) return []
    const all = deduped
    const includedIds = new Set<string>([self.id])
    const knownActorKeys = new Set<string>(
      [self.id, self.memberUid, self.firebaseUid].filter((v): v is string => typeof v === "string" && v.length > 0),
    )

    let changed = true
    while (changed) {
      changed = false
      for (const m of all) {
        const actorKeys = [m.createdByUid, m.createdBy].filter((v): v is string => typeof v === "string" && v.length > 0)
        const match = actorKeys.some((k) => knownActorKeys.has(k))
        if (!match) continue
        if (!includedIds.has(m.id)) {
          includedIds.add(m.id)
          changed = true
        }
        const memberKeys = [m.id, m.memberUid, m.firebaseUid].filter((v): v is string => typeof v === "string" && v.length > 0)
        for (const key of memberKeys) knownActorKeys.add(key)
      }
    }

    return all.filter((m) => includedIds.has(m.id))
  }, [members, isAdminOrOwner, currentEmail, currentUid])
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

  function rowAllowedEntriesFor(member: Member): MemberEntryAction[] {
    if (canManageMembers) return ["edit-info", "edit-role", "edit-payment", "edit-limits", "disable-tracking", "reset-password", "remove-member"]
    const isOwnRow = (member.email || "").trim().toLowerCase() === currentEmail
    return isOwnRow ? ["edit-info"] : []
  }

  useEffect(() => {
    const ac = new AbortController()
    getMembers({ signal: ac.signal })
      .then((next) => {
        setMembers((prev) => {
          const merged = mergeMemberLists(prev, next as Member[])
          writeSessionJson(MEMBERS_SESSION_KEY, merged)
          return merged
        })
      })
      .catch(() => {})
    getInvites({ signal: ac.signal })
      .then((next) => {
        setInvites((prev) => {
          const merged = mergeInviteLists(prev, next as Invite[])
          writeSessionJson(INVITES_SESSION_KEY, merged)
          return merged
        })
      })
      .catch(() => {})
    return () => ac.abort()
  }, [])

  useEffect(() => {
    function refetch() {
      getMembers()
        .then((next) => {
          setMembers((prev) => {
            const merged = mergeMemberLists(prev, next as Member[])
            writeSessionJson(MEMBERS_SESSION_KEY, merged)
            return merged
          })
        })
        .catch(() => {})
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
        setInvites((prev) => {
          const next = [...created, ...prev]
          writeSessionJson(INVITES_SESSION_KEY, next)
          return next
        })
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
      setInvites((prev) => {
        const merged = mergeInviteLists(prev, nextInvites)
        writeSessionJson(INVITES_SESSION_KEY, merged)
        return merged
      })
    }
  }

  async function handlePatchMember(id: string, body: MemberPatchBody) {
    const updated = (await updateMember(id, body as any, "desktop-members")) as Member
    setMembers((prev) => {
      const next = prev.map((m) => (m.id === id ? { ...m, ...updated } : m))
      writeSessionJson(MEMBERS_SESSION_KEY, next)
      return next
    })
    return updated
  }

  async function handleRemoveMember(id: string) {
    await deleteMember(id)
    setMembers((prev) => {
      const next = prev.filter((m) => m.id !== id)
      writeSessionJson(MEMBERS_SESSION_KEY, next)
      return next
    })
  }

  async function handlePatchInvite(id: string, body: InvitePatchBody) {
    const updated = (await updateInvite(id, body as any, "desktop-members")) as Invite
    setInvites((prev) => {
      const next = prev.map((i) => (i.id === id ? { ...i, ...updated } : i))
      writeSessionJson(INVITES_SESSION_KEY, next)
      return next
    })
  }

  async function handleRemoveInvite(id: string) {
    await deleteInvite(id)
    setInvites((prev) => {
      const next = prev.filter((i) => i.id !== id)
      writeSessionJson(INVITES_SESSION_KEY, next)
      return next
    })
  }

  async function handleRemoveMembers(ids: string[]) {
    await Promise.all(ids.map((id) => handleRemoveMember(id)))
    setSelectedMembers(new Set())
  }

  return (
    <div className="relative bg-white">
      {showBanner && canManageMembers && (
        <div className="w-full mx-4 my-2 rounded-xl border border-slate-100 bg-gradient-to-r from-blue-50 to-white">
          <div className="px-4 py-3">
            <div className="flex items-center justify-between gap-4">
              <p className="text-sm text-slate-700">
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
                  className="text-sm font-medium text-blue-600 hover:text-blue-700"
                >
                  Don't show again
                </button>
                <button
                  onClick={() => {}}
                  className="px-3 py-1.5 text-sm font-semibold text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors"
                >
                  Try out it now
                </button>
                <button onClick={() => setShowBanner(false)} className="p-1.5 text-slate-400 hover:text-slate-600">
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
                  activeTab === "members" ? "bg-blue-500 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                )}
              >
                <Users className="h-4 w-4" />
                Members
                <span className="ml-1 rounded-full bg-white/20 px-2 py-0.5 text-xs">{visibleMembers.length}</span>
              </button>
              <button
                onClick={() => setActiveTab("invites")}
                className={cn(
                  "flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg transition-colors",
                  activeTab === "invites" ? "bg-blue-500 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                )}
              >
                <UserPlus className="h-4 w-4" />
                Invites
                <span className="ml-1 rounded-full bg-white/20 px-2 py-0.5 text-xs">{invites.length}</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowFilters(true)}
                className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-slate-600 hover:text-slate-800 transition-colors"
              >
                <SlidersHorizontal className="h-4 w-4" />
                Filters
              </button>
              <button
                onClick={() => setShowOnboarding(true)}
                className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-slate-600 hover:text-slate-800 transition-colors"
              >
                <Check className="h-4 w-4" />
                Onboarding
              </button>
              <div className="h-4 w-px bg-slate-200" />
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
                className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-slate-600 hover:text-slate-800 transition-colors"
              >
                <Upload className="h-4 w-4" />
                Import
              </button>
              <button
                onClick={() => {}}
                className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-slate-600 hover:text-slate-800 transition-colors"
              >
                <Download className="h-4 w-4" />
                Export
              </button>
              <button
                onClick={() => setShowAdd(true)}
                className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-blue-500 rounded-lg hover:bg-blue-600 transition-colors"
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
                className="flex items-center gap-2 rounded-lg bg-blue-500 px-4 py-2 text-sm font-semibold text-white"
              >
                <Users className="h-4 w-4" />
                Members
                <span className="ml-1 rounded-full bg-white/20 px-2 py-0.5 text-xs">{visibleMembers.length}</span>
              </button>
            )}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search members..."
                className="w-full rounded-lg border border-slate-200 bg-white pl-10 pr-4 py-2 text-sm text-slate-700 placeholder:text-slate-400 focus:border-blue-400 focus:outline-none focus:ring-1 focus:ring-blue-400"
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            {activeTab === "members" && canManageMembers && (
              <BatchActionsDropdown
                disabled={selectedMembers.size === 0}
                selectedIds={Array.from(selectedMembers)}
                onRemoveMembers={handleRemoveMembers}
              />
            )}
            {canManageMembers && (
              <div className="relative">
                <button
                  onClick={() => setShowMemberColPicker((v) => !v)}
                  className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-sm transition-colors hover:bg-slate-50"
                >
                  <Table2 className="h-4 w-4" />
                  Columns
                </button>
                {showMemberColPicker && (
                  <>
                    <div className="fixed inset-0" onClick={() => setShowMemberColPicker(false)} />
                    <div className="absolute right-0 top-full z-20 mt-1 w-48 rounded-xl border border-slate-100 bg-white py-2 shadow-xl">
                      <div className="px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                        Show columns
                      </div>
                      {ALL_MEMBER_COLS.map((col) => (
                        <button
                          key={col.key}
                          onClick={() => toggleMemberCol(col.key)}
                          className={cn(
                            "flex w-full items-center justify-between px-3 py-2 text-sm transition-colors hover:bg-slate-50",
                            enabledCols.has(col.key) ? "text-slate-800" : "text-slate-400"
                          )}
                        >
                          {col.label}
                          {enabledCols.has(col.key) && <Check className="h-3.5 w-3.5 text-blue-500" />}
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
                invites={invites}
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
              />
            </motion.div>
          )}
        </AnimatePresence>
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
