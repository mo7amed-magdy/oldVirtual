"use client"

import { useEffect, useRef, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  Check,
  Download,
  Search,
  SlidersHorizontal,
  Table2,
  Upload,
  UserPlus,
  Users,
  X,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { getApiBaseUrl } from "@/lib/api/url"
import { AddMembersModal } from "./add-members-modal"
import { ALL_MEMBER_COLS, INVITES_SESSION_KEY, MEMBERS_SESSION_KEY } from "./constants"
import { InvitesTab } from "./invites-tab"
import { MemberFiltersPanel } from "./member-filters-panel"
import { MembersTab } from "./members-tab"
import { OnboardingModal } from "./onboarding-modal"
import { BatchActionsDropdown } from "./batch-actions-dropdown"
import type { AddMembersSubmission, Invite, InvitePatchBody, Member, MemberPatchBody } from "./types"
import { mergeInviteLists, mergeMemberLists, readSessionJsonArray, writeSessionJson } from "./utils"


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
    new Set(["status", "role", "projects", "payment", "limits", "tracking_status", "date_added"])
  )

  function toggleMemberCol(key: string) {
    setEnabledCols((prev) => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }

  const [memberRowSelected, setMemberRowSelected] = useState<Set<string>>(new Set())
  const [memberSearch, setMemberSearch] = useState("")
  const [inviteRowSelected, setInviteRowSelected] = useState<Set<string>>(new Set())
  const [inviteSearch, setInviteSearch] = useState("")
  const [membersApiError, setMembersApiError] = useState<string | null>(null)

  useEffect(() => {
    writeSessionJson(MEMBERS_SESSION_KEY, members)
  }, [members])

  useEffect(() => {
    writeSessionJson(INVITES_SESSION_KEY, invites)
  }, [invites])

  useEffect(() => {
    if (activeTab !== "members") {
      setMemberRowSelected(new Set())
      setMemberSearch("")
    }
    if (activeTab !== "invites") {
      setInviteRowSelected(new Set())
      setInviteSearch("")
    }
  }, [activeTab])

  useEffect(() => {
    const base = getApiBaseUrl()
    let cancelled = false

    void (async () => {
      try {
        const res = await fetch(`${base}/api/members`)
        const body = (await res.json().catch(() => ({}))) as { members?: Member[]; error?: string; details?: string }
        if (cancelled) return
        if (!res.ok) {
          const hint =
            res.status === 503
              ? "Backend cannot reach Firebase. Add Firebase Admin credentials to Backend/.env (see Backend/.env.example)."
              : (typeof body.error === "string" ? body.error : `Request failed (${res.status})`)
          setMembersApiError(typeof body.details === "string" ? `${hint} ${body.details}` : hint)
          return
        }
        if (Array.isArray(body.members)) {
          setMembers((prev) => mergeMemberLists(prev, body.members as Member[]))
          setMembersApiError(null)
        }
      } catch {
        if (!cancelled) {
          setMembersApiError(
            "Cannot reach the API. Start the Backend (`cd Backend && npm run dev`) and set NEXT_PUBLIC_API_URL if it is not on port 3001.",
          )
        }
      }
    })()

    const source = new EventSource(`${base}/api/members/events`)

    source.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data) as { members?: Member[] }
        if (Array.isArray(payload.members)) {
          setMembers((prev) => mergeMemberLists(prev, payload.members as Member[]))
          setMembersApiError(null)
        }
      } catch {
        /* ignore malformed SSE payloads */
      }
    }

    return () => {
      cancelled = true
      source.close()
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    const base = getApiBaseUrl()

    void (async () => {
      try {
        const res = await fetch(`${base}/api/member-invites`)
        if (!res.ok) return
        const body = (await res.json()) as { invites?: Invite[] }
        if (cancelled || !Array.isArray(body.invites)) return
        setInvites((prev) => mergeInviteLists(prev, body.invites as Invite[]))
      } catch {
        /* keep empty list on failure */
      }
    })()

    return () => {
      cancelled = true
    }
  }, [])

  async function handleAddMember(payload: AddMembersSubmission): Promise<void> {
    const base = getApiBaseUrl()
    const res = await fetch(`${base}/api/members`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })

    if (!res.ok) {
      const text = await res.text()
      throw new Error(text || `Failed to add members (${res.status})`)
    }

    if (payload.mode === "invites") {
      const body = (await res.json()) as { invites?: Invite[] }
      const created = body.invites
      if (Array.isArray(created)) {
        setInvites((prev) => [...created, ...prev])
      }
      return
    }

    await res.json()
  }

  const memberCount = members.length
  const inviteCount = invites.length

  async function handleRemoveMember(id: string): Promise<void> {
    const base = getApiBaseUrl()
    const res = await fetch(`${base}/api/members/${encodeURIComponent(id)}`, {
      method: "DELETE",
    })
    if (!res.ok) {
      const text = await res.text()
      throw new Error(text || `Failed to remove member (${res.status})`)
    }
  }

  async function handlePatchMember(id: string, body: MemberPatchBody): Promise<Member | undefined> {
    const base = getApiBaseUrl()
    const res = await fetch(`${base}/api/members/${encodeURIComponent(id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    })
    if (!res.ok) {
      const text = await res.text()
      throw new Error(text || `Failed to update member (${res.status})`)
    }
    const data = (await res.json()) as { member?: Member }
    if (data.member) {
      setMembers((prev) => prev.map((m) => (m.id === id ? data.member! : m)))
      return data.member
    }
    return undefined
  }

  async function handleRemoveMembersBatch(ids: string[]): Promise<void> {
    if (ids.length === 0) return
    const base = getApiBaseUrl()
    const res = await fetch(`${base}/api/members/batch-delete`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids }),
    })
    if (!res.ok) {
      const text = await res.text()
      throw new Error(text || `Failed to remove members (${res.status})`)
    }
    const idSet = new Set(ids)
    setMembers((prev) => prev.filter((m) => !idSet.has(m.id)))
    setMemberRowSelected(new Set())
  }

  async function handleRemoveInvite(id: string): Promise<void> {
    const base = getApiBaseUrl()
    const res = await fetch(`${base}/api/member-invites/${encodeURIComponent(id)}`, {
      method: "DELETE",
    })
    if (!res.ok) {
      const text = await res.text()
      throw new Error(text || `Failed to remove invite (${res.status})`)
    }
    setInvites((prev) => prev.filter((i) => i.id !== id))
    setInviteRowSelected((prev) => {
      const next = new Set(prev)
      next.delete(id)
      return next
    })
  }

  async function handlePatchInvite(id: string, body: InvitePatchBody): Promise<void> {
    const base = getApiBaseUrl()
    const res = await fetch(`${base}/api/member-invites/${encodeURIComponent(id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    })
    if (!res.ok) {
      const text = await res.text()
      throw new Error(text || `Failed to update invite (${res.status})`)
    }
    const data = (await res.json()) as { invite?: Invite }
    if (data.invite) {
      setInvites((prev) => prev.map((i) => (i.id === id ? data.invite! : i)))
    }
  }

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden bg-slate-50/40 -mx-8 min-w-0">
      <div className="flex min-h-0 w-full min-w-0 flex-1 flex-col space-y-5 overflow-y-auto overflow-x-hidden px-2 py-6 sm:px-4 scrollbar-hide" style={{ msOverflowStyle: "none", scrollbarWidth: "none" }}>

        {/* Banner */}
        <AnimatePresence>
          {showBanner && (
            <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
              className="flex items-center justify-between px-5 py-3.5 bg-purple-50 border border-purple-200 rounded-xl">
              <p className="text-sm text-slate-700">Create teams to auto assign members to projects and delegate tasks to team leads</p>
              <div className="flex items-center gap-3 shrink-0">
                <button onClick={() => setShowBanner(false)} className="text-sm text-purple-600 font-medium hover:text-purple-700 transition-colors">Don't show again</button>
                <button className="px-4 py-1.5 bg-purple-600 text-white text-sm font-semibold rounded-lg hover:bg-purple-700 transition-colors">Try out it now</button>
                <button onClick={() => setShowBanner(false)} className="p-1 hover:bg-purple-100 rounded transition-colors"><X className="w-4 h-4 text-purple-400" /></button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {membersApiError && (
          <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm text-amber-950" role="alert">
            {membersApiError}
          </div>
        )}

        <input ref={memberImportInputRef} type="file" accept=".csv,.xlsx,.xls" className="hidden" aria-hidden />

        {/* Tabs + batch row (border below) */}
        <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2 border-b border-slate-200 pb-3">
          <div className="flex gap-6 shrink-0">
            {[
              { key: "members" as const, label: `MEMBERS (${memberCount})` },
              { key: "invites" as const, label: `INVITES (${inviteCount})` },
            ].map((tab) => (
              <button key={tab.key} type="button" onClick={() => setActiveTab(tab.key)}
                className={cn("pb-3 text-sm font-semibold border-b-2 transition-colors", activeTab === tab.key ? "border-blue-500 text-blue-500" : "border-transparent text-slate-500 hover:text-slate-700")}>
                {tab.label}
              </button>
            ))}
          </div>
          <div className="flex shrink-0 items-center gap-3 pb-0.5">
            <button type="button" onClick={() => setShowOnboarding(true)} className="flex items-center gap-1.5 text-sm text-blue-500 font-medium hover:text-blue-600 transition-colors">
              <Users className="w-4 h-4" />Onboarding status
            </button>
            {activeTab === "members" && (
              <BatchActionsDropdown
                disabled={memberRowSelected.size === 0}
                selectedIds={[...memberRowSelected]}
                onRemoveMembers={handleRemoveMembersBatch}
              />
            )}
          </div>
        </div>

        {/* Toolbar under the divider */}
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 pt-3">
          {activeTab === "members" ? (
            <>
              <div className="relative min-w-0 max-w-xs flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input value={memberSearch} onChange={(e) => setMemberSearch(e.target.value)} placeholder="Search members"
                  className="w-full rounded-full border border-slate-200 bg-white py-2 pl-10 pr-4 text-sm transition-colors focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-400/20" />
              </div>
              <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
              <button type="button" onClick={() => setShowFilters(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-800 shadow-sm hover:bg-slate-50 transition-colors">
                <SlidersHorizontal className="w-4 h-4 text-slate-600" />
                Filters
              </button>
              <div className="relative">
                <div className="inline-flex rounded-lg border border-slate-200 bg-white shadow-sm overflow-hidden divide-x divide-slate-200">
                  <button type="button" onClick={() => setShowAdd(true)}
                    className="inline-flex items-center gap-1.5 bg-white px-3.5 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 transition-colors">
                    <UserPlus className="w-4 h-4 text-slate-600" />
                    Add
                  </button>
                  <button type="button" onClick={() => memberImportInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 bg-white px-3.5 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 transition-colors">
                    <Upload className="w-4 h-4 text-slate-600" />
                    Import
                  </button>
                  <button type="button"
                    className="inline-flex items-center gap-1.5 bg-white px-3.5 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 transition-colors">
                    <Download className="w-4 h-4 text-slate-600" />
                    Export
                  </button>
                  <button type="button" onClick={() => setShowMemberColPicker((v) => !v)}
                    className="inline-flex items-center gap-1.5 bg-white px-3.5 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 transition-colors">
                    <Table2 className="w-4 h-4 text-slate-600" />
                    Columns
                  </button>
                </div>
                <AnimatePresence>
                  {showMemberColPicker && (
                    <>
                      <div className="fixed inset-0 z-10" onClick={() => setShowMemberColPicker(false)} />
                      <motion.div initial={{ opacity: 0, scale: 0.95, y: -4 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: -4 }} transition={{ duration: 0.12 }}
                        className="absolute right-0 top-full z-20 mt-1 w-56 rounded-xl border border-slate-100 bg-white py-1 shadow-xl">
                        {ALL_MEMBER_COLS.map((col) => (
                          <button key={col.key} type="button" onClick={() => toggleMemberCol(col.key)}
                            className="flex w-full items-center justify-between px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors">
                            {col.label}
                            {enabledCols.has(col.key) && <Check className="h-4 w-4 text-slate-500" />}
                          </button>
                        ))}
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>
              </div>
              </div>
            </>
          ) : (
            <>
              <div className="relative min-w-0 max-w-xs flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  value={inviteSearch}
                  onChange={(e) => setInviteSearch(e.target.value)}
                  placeholder="Search invites"
                  className="w-full rounded-full border border-slate-200 bg-white py-2 pl-10 pr-4 text-sm transition-colors focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-400/20"
                />
              </div>
              <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
              <button type="button" onClick={() => setShowFilters(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-800 shadow-sm hover:bg-slate-50 transition-colors">
                <SlidersHorizontal className="w-4 h-4 text-slate-600" />
                Filters
              </button>
              <button type="button" onClick={() => setShowAdd(true)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-500 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-600 transition-colors">
                <UserPlus className="w-4 h-4" />
                Invite member
              </button>
              </div>
            </>
          )}
        </div>

        {/* Tab content */}
        {activeTab === "members" ? (
          <MembersTab
            members={members}
            enabledCols={enabledCols}
            selected={memberRowSelected}
            setSelected={setMemberRowSelected}
            search={memberSearch}
            onNavigate={onNavigate}
            onPatchMember={handlePatchMember}
            onRemoveMember={async (id: string) => {
              await handleRemoveMember(id)
              setMembers((prev) => prev.filter((m) => m.id !== id))
              setMemberRowSelected((prev) => {
                const next = new Set(prev)
                next.delete(id)
                return next
              })
            }}
          />
        ) : (
          <InvitesTab
            invites={invites}
            search={inviteSearch}
            selected={inviteRowSelected}
            setSelected={setInviteRowSelected}
            onNavigate={onNavigate}
            onPatchInvite={handlePatchInvite}
            onRemoveInvite={(id: string) => void handleRemoveInvite(id)}
          />
        )}
      </div>

      {/* Modals & panels */}
      <AnimatePresence>
        {showAdd && <AddMembersModal onClose={() => setShowAdd(false)} onAdd={handleAddMember} />}
        {showOnboarding && <OnboardingModal onClose={() => setShowOnboarding(false)} />}
        {showFilters && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 0.3 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black z-40" onClick={() => setShowFilters(false)} />
            <MemberFiltersPanel onClose={() => setShowFilters(false)} />
          </>
        )}
      </AnimatePresence>
    </div>
  )
}