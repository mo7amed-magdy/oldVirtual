"use client"

import { useEffect, useRef, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Check, Download, Search, SlidersHorizontal, Table2, Upload, UserPlus, Users, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { getApiBaseUrl } from "@/lib/api/url"
import { ALL_MEMBER_COLS, INVITES_SESSION_KEY, MEMBERS_SESSION_KEY } from "@/constants/people/members"
import type { AddMembersSubmission, Invite, InvitePatchBody, Member, MemberPatchBody } from "@/types/people/members"
import { mergeInviteLists, mergeMemberLists, readSessionJsonArray, writeSessionJson } from "@/lib/members"
import { AddMembersModal } from "../modals/add-members"
import { OnboardingModal } from "../modals/onboarding-modal"
import { BatchActionsDropdown } from "../menus/batch-actions-dropdown"
import { MembersTab } from "../tables/members-tab"
import { InvitesTab } from "../tables/invites-tab"
import { MemberFiltersPanel } from "../filters/member-filters-panel"

export function MembersPage({ onNavigate }: { onNavigate?: (id: string) => void } = {}) {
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

  useEffect(() => {
    const ac = new AbortController()
    const base = getApiBaseUrl()
    fetch(`${base}/api/members`, { signal: ac.signal, credentials: "include" })
      .then(async (r) => {
        if (!r.ok) throw new Error(`Fetch members failed: ${r.status}`)
        const data = (await r.json()) as { members?: Member[] }
        const next = data.members ?? []
        setMembers((prev) => {
          const merged = mergeMemberLists(prev, next)
          writeSessionJson(MEMBERS_SESSION_KEY, merged)
          return merged
        })
      })
      .catch(() => {})
    fetch(`${base}/api/invites`, { signal: ac.signal, credentials: "include" })
      .then(async (r) => {
        if (!r.ok) throw new Error(`Fetch invites failed: ${r.status}`)
        const data = (await r.json()) as { invites?: Invite[] }
        const next = data.invites ?? []
        setInvites((prev) => {
          const merged = mergeInviteLists(prev, next)
          writeSessionJson(INVITES_SESSION_KEY, merged)
          return merged
        })
      })
      .catch(() => {})
    return () => ac.abort()
  }, [])

  async function handleAddMembers(payload: AddMembersSubmission) {
    const base = getApiBaseUrl()
    if (payload.mode === "invites") {
      const res = await fetch(`${base}/api/invites/bulk`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ rows: payload.rows, role: payload.role, projects: payload.projects }),
      })
      if (!res.ok) throw new Error("Failed to send invites")
      const data = (await res.json()) as { invites?: Invite[] }
      if (data.invites?.length) {
        setInvites((prev) => {
          const next = [...data.invites!, ...prev]
          writeSessionJson(INVITES_SESSION_KEY, next)
          return next
        })
      }
    } else {
      const res = await fetch(`${base}/api/members`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          rows: payload.rows,
          role: payload.role,
          projects: payload.projects,
          sendWelcomeEmail: payload.sendWelcomeEmail,
        }),
      })
      if (!res.ok) throw new Error("Failed to create members")
      const data = (await res.json()) as { members?: Member[] }
      if (data.members?.length) {
        setMembers((prev) => {
          const next = [...data.members!, ...prev]
          writeSessionJson(MEMBERS_SESSION_KEY, next)
          return next
        })
      }
    }
  }

  async function handlePatchMember(id: string, body: MemberPatchBody) {
    const base = getApiBaseUrl()
    const res = await fetch(`${base}/api/members/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(body),
    })
    if (!res.ok) throw new Error("Update failed")
    const updated = (await res.json()) as Member
    setMembers((prev) => {
      const next = prev.map((m) => (m.id === id ? { ...m, ...updated } : m))
      writeSessionJson(MEMBERS_SESSION_KEY, next)
      return next
    })
    return updated
  }

  async function handleRemoveMember(id: string) {
    const base = getApiBaseUrl()
    await fetch(`${base}/api/members/${id}`, { method: "DELETE", credentials: "include" })
    setMembers((prev) => {
      const next = prev.filter((m) => m.id !== id)
      writeSessionJson(MEMBERS_SESSION_KEY, next)
      return next
    })
  }

  async function handlePatchInvite(id: string, body: InvitePatchBody) {
    const base = getApiBaseUrl()
    const res = await fetch(`${base}/api/invites/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(body),
    })
    if (!res.ok) throw new Error("Update failed")
    const updated = (await res.json()) as Invite
    setInvites((prev) => {
      const next = prev.map((i) => (i.id === id ? { ...i, ...updated } : i))
      writeSessionJson(INVITES_SESSION_KEY, next)
      return next
    })
  }

  async function handleRemoveInvite(id: string) {
    const base = getApiBaseUrl()
    await fetch(`${base}/api/invites/${id}`, { method: "DELETE", credentials: "include" })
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
    <div className="relative min-h-screen bg-white">
      {showBanner && (
        <div className="w-full mx-4 my-2 rounded-xl border border-slate-100 bg-gradient-to-r from-blue-50 to-white">
          <div className="px-4 py-3">
            <div className="flex items-center justify-between gap-4">
              <p className="text-sm text-slate-700">
                Create teams to auto assign members to projects and delegate tasks to team leads
              </p>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowBanner(false)}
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
              <span className="ml-1 rounded-full bg-white/20 px-2 py-0.5 text-xs">{members.length}</span>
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

        <div className="py-4" />

        <div className="mb-4 flex items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search members..."
              className="w-full rounded-lg border border-slate-200 bg-white pl-10 pr-4 py-2 text-sm text-slate-700 placeholder:text-slate-400 focus:border-blue-400 focus:outline-none focus:ring-1 focus:ring-blue-400"
            />
          </div>

          <div className="flex items-center gap-2">
            {activeTab === "members" && (
              <BatchActionsDropdown
                disabled={selectedMembers.size === 0}
                selectedIds={Array.from(selectedMembers)}
                onRemoveMembers={handleRemoveMembers}
              />
            )}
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
                members={members}
                onRemoveMember={handleRemoveMember}
                onPatchMember={handlePatchMember}
                onNavigate={onNavigate}
                enabledCols={enabledCols}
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
