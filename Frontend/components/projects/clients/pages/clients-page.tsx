"use client"

import { useMemo, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { Search, Upload, Plus, Users, Building2, Table2, Check } from "lucide-react"
import { cn } from "@/lib/utils"
import { useTheme } from "@/components/providers/theme-context"
import { usePageSearch } from "@/components/layout/page-search-context"
import { dark, light } from "@/constants/ui/people"
import {
  ALL_CLIENT_COLS,
  DEFAULT_CLIENT_COL_ORDER,
  DEFAULT_ENABLED_CLIENT_COLS,
} from "@/constants/projects/clients-table"
import {
  createClientWithDetails,
  deleteClient,
  fetchClientForEdit,
  getClients,
  getProjects,
  updateClient,
  updateClientWithDetails,
} from "@/lib/api"
import type { Project } from "@/lib/api/projects"
import { getMembers } from "@/lib/api/members"
import type { Member } from "@/types/people/members"
import { PEOPLE_TABLE_ROWS_PER_PAGE } from "@/components/people/shared/constants"
import { useCachedMultiList } from "@/components/people/shared/hooks"
import { readCache } from "@/components/people/shared/hooks/list-cache-registry"
import type { Client, ClientFormData, ClientStatus } from "../types"
import type { Client as ApiClient } from "@/lib/api/clients"
import { exportClientsToExcel } from "../utils"
import { ClientModal, type ClientSaveMeta } from "../modals/client-modal"
import { UnlinkedClientMembersModal } from "../modals/unlinked-client-members-modal"
import { PendingClientMembersBanner } from "../components/pending-client-members-banner"
import { getUnlinkedClientMembers } from "../lib/unlinked-client-members"
import { bannerEnterExit } from "../lib/motion"
import { ClientsSkeleton } from "../skeletons/clients-skeleton"
import { ClientsTab } from "../tables/clients-tab"

async function fetchClientsForCache(): Promise<Client[]> {
  return (await getClients()) as unknown as Client[]
}

export function ClientsPage() {
  const { isDark } = useTheme()
  const t = isDark ? dark : light
  const [tab, setTab] = useState<ClientStatus>("active")
  const { query: search, setQuery: setSearch } = usePageSearch()
  const [showModal, setShowModal] = useState(false)
  const [modalInitialMemberId, setModalInitialMemberId] = useState<string | undefined>()
  const [editingClientId, setEditingClientId] = useState<string | null>(null)
  const [editInitial, setEditInitial] = useState<ApiClient | null>(null)
  const [pageError, setPageError] = useState<string | null>(null)
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null)
  const [actionBusy, setActionBusy] = useState(false)
  const [showUnlinkedModal, setShowUnlinkedModal] = useState(false)
  const [enabledCols, setEnabledCols] = useState<Set<string>>(() => new Set(DEFAULT_ENABLED_CLIENT_COLS))
  const [colOrder, setColOrder] = useState<string[]>([...DEFAULT_CLIENT_COL_ORDER])
  const [sortCol, setSortCol] = useState<string | null>(null)
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc")
  const [draggedCol, setDraggedCol] = useState<string | null>(null)
  const [showColPicker, setShowColPicker] = useState(false)

  const {
    data: { clients, members, projects },
    setData: setClientsListData,
    isLoading,
  } = useCachedMultiList({
    namespace: "pm-clients",
    lists: {
      clients: { fetch: fetchClientsForCache },
      members: { fetch: getMembers },
      projects: { fetch: getProjects },
    },
    loadingKey: "clients",
    staleMs: 60_000,
    refetchIntervalMs: 50_000,
    refetchOnVisibility: true,
    backgroundRefetchKeys: ["clients"],
    initialData: {
      members: readCache<Member[]>("people-members:members") ?? [],
      projects: [] as Project[],
      clients: [] as Client[],
    },
    onError: (err) => {
      console.error("Failed to fetch clients data:", err)
      setPageError(err instanceof Error ? err.message : "Failed to load clients")
    },
  })

  const setClients = (value: Client[] | ((prev: Client[]) => Client[])): void => {
    setClientsListData("clients", value)
  }

  const projectNames = useMemo(
    () => Object.fromEntries(projects.map((p) => [p.id, p.name])),
    [projects],
  )

  const counts = useMemo(
    () => ({
      active: clients.filter((c) => c.status === "active").length,
      archived: clients.filter((c) => c.status === "archived").length,
    }),
    [clients],
  )

  const tabClients = useMemo(() => clients.filter((c) => c.status === tab), [clients, tab])

  const exportRows = useMemo(() => {
    const q = search.toLowerCase()
    return tabClients.filter((c) => {
      const name = c.name.toLowerCase()
      const projectText = c.projects.map((id) => projectNames[id] ?? id).join(" ").toLowerCase()
      return name.includes(q) || projectText.includes(q)
    })
  }, [tabClients, search, projectNames])

  const unlinkedClientMembers = useMemo(
    () => getUnlinkedClientMembers(members, clients),
    [members, clients],
  )

  const modalMembers = useMemo(() => {
    const isClientRole = (role: string) => role.toLowerCase().replace(/\s+/g, "") === "client"
    const linkedMemberIds = new Set(
      clients.map((client) => client.clientMember).filter((memberId) => memberId.trim().length > 0),
    )
    return members.filter((member) => {
      if (!isClientRole(member.role)) return false
      if (editingClientId && editInitial?.clientMember === member.id) return true
      return !linkedMemberIds.has(member.id)
    })
  }, [members, clients, editingClientId, editInitial?.clientMember])

  function toggleCol(key: string) {
    setEnabledCols((prev) => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }

  function handleSort(col: string) {
    if (sortCol === col) setSortDir(sortDir === "asc" ? "desc" : "asc")
    else {
      setSortCol(col)
      setSortDir("asc")
    }
  }

  function handleDragStart(col: string) {
    setDraggedCol(col)
  }

  function handleDragOver(e: React.DragEvent, _col: string) {
    e.preventDefault()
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

  function openAddClientModal(memberId?: string) {
    setEditingClientId(null)
    setEditInitial(null)
    setModalInitialMemberId(memberId)
    setShowUnlinkedModal(false)
    setShowModal(true)
  }

  function closeClientModal() {
    setShowModal(false)
    setModalInitialMemberId(undefined)
    setEditingClientId(null)
    setEditInitial(null)
  }

  function openEditClient(id: string) {
    setPageError(null)
    const cached = clients.find((c) => c.id === id)
    if (!cached) {
      void (async () => {
        try {
          const loaded = await fetchClientForEdit(id)
          setEditingClientId(id)
          setEditInitial(loaded)
          setModalInitialMemberId(undefined)
          setShowModal(true)
        } catch (error) {
          setPageError(error instanceof Error ? error.message : "Failed to load client for edit")
        }
      })()
      return
    }
    setEditingClientId(id)
    setEditInitial(cached as unknown as ApiClient)
    setModalInitialMemberId(undefined)
    setShowModal(true)
    void fetchClientForEdit(id)
      .then((loaded) => setEditInitial(loaded))
      .catch(() => {
        /* Keep cached row data if refresh fails */
      })
  }

  async function saveClient(data: ClientFormData, meta: ClientSaveMeta) {
    setPageError(null)
    if (meta.mode === "edit" && meta.clientId) {
      const updated = await updateClientWithDetails(meta.clientId, data, {
        budgetId: meta.budgetId,
        invoicingId: meta.invoicingId,
      })
      setClients((prev) => prev.map((client) => (client.id === updated.id ? (updated as unknown as Client) : client)))
      return
    }
    const created = await createClientWithDetails(data)
    setClients((prev) => [...prev, created as unknown as Client])
  }

  async function archiveClient(id: string) {
    setPageError(null)
    setActionBusy(true)
    try {
      const current = clients.find((c) => c.id === id)
      const nextStatus = current?.status === "active" ? "archived" : "active"
      await updateClient(id, { status: nextStatus })
      setClients((prev) => prev.map((c) => (c.id === id ? { ...c, status: nextStatus } : c)))
    } catch (error) {
      setPageError(error instanceof Error ? error.message : "Failed to update client status")
    } finally {
      setActionBusy(false)
    }
  }

  async function deleteClientRow(id: string) {
    setPageError(null)
    setActionBusy(true)
    try {
      await deleteClient(id)
      setClients((prev) => prev.filter((c) => c.id !== id))
      setDeleteConfirmId(null)
    } catch (error) {
      setPageError(error instanceof Error ? error.message : "Failed to delete client")
    } finally {
      setActionBusy(false)
    }
  }

  async function handleExportClients() {
    await exportClientsToExcel(exportRows, tab, search)
  }

  const emptyContent = (
    <>
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.06, duration: 0.2 }}
        className={cn(
          "mb-2 flex h-10 w-10 items-center justify-center rounded-full",
          isDark ? "bg-[#191f31]" : "bg-slate-100",
        )}
      >
        <Building2 className={cn("h-5 w-5", isDark ? "text-[#3d4a3d]" : "text-slate-300")} />
      </motion.div>
      <p className={cn("text-sm", isDark ? "text-[#bccbb9]" : "text-slate-500")}>
        {search ? `No ${tab} clients matching "${search}"` : `No ${tab} clients yet`}
      </p>
      {!search && tab === "active" && (
        <button
          type="button"
          onClick={() => openAddClientModal()}
          className={cn("mt-2 text-sm font-medium hover:underline", isDark ? "text-[#4be277]" : "text-blue-500")}
        >
          + Add client
        </button>
      )}
    </>
  )

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden">
      <AnimatePresence>
        {!isLoading && unlinkedClientMembers.length > 0 && (
          <motion.div key="pending-banner" {...bannerEnterExit} className="mx-4 mb-2 mt-1 shrink-0 overflow-hidden">
            <PendingClientMembersBanner
              count={unlinkedClientMembers.length}
              onClick={() => setShowUnlinkedModal(true)}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        className="flex min-h-0 flex-1 flex-col px-4 pb-4 pt-2"
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, delay: 0.05 }}
      >
        {pageError ? (
          <div
            className={cn(
              "mb-3 shrink-0 rounded-lg border px-3 py-2 text-sm",
              isDark ? "border-red-500/40 bg-red-500/10 text-red-200" : "border-red-200 bg-red-50 text-red-800",
            )}
          >
            {pageError}
          </div>
        ) : null}
        <div className="mb-3 flex shrink-0 items-center justify-between gap-4">
          <div className="flex flex-1 items-center gap-3">
            {(["active", "archived"] as const).map((statusTab) => (
              <button
                key={statusTab}
                type="button"
                onClick={() => {
                  setTab(statusTab)
                  setSearch("")
                }}
                className={cn(
                  "flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors",
                  tab === statusTab ? t.tabActive : t.tabInactive,
                )}
              >
                <Users className="h-4 w-4 shrink-0" />
                <span className="hidden sm:inline">{statusTab.charAt(0).toUpperCase() + statusTab.slice(1)}</span>
                <span className={cn("ml-1 rounded-full px-2 py-0.5 text-xs", t.tabBadge)}>{counts[statusTab]}</span>
              </button>
            ))}
            <div className={cn("relative max-w-md flex-1 rounded-lg border", t.searchWrap)}>
              <Search className={cn("absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2", t.searchIcon)} />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search clients..."
                className={cn("w-full bg-transparent py-2 pl-10 pr-4 text-sm focus:outline-none", t.searchInput)}
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowColPicker((v) => !v)}
                className={cn(
                  "flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium shadow-sm transition-colors",
                  isDark
                    ? "border-[#3d4a3d]/40 bg-[#191f31] text-[#bccbb9] hover:bg-[#2e3447]"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50",
                )}
              >
                <Table2 className="h-4 w-4" />
                Columns
              </button>
              {showColPicker && (
                <>
                  <div className="fixed inset-0" onClick={() => setShowColPicker(false)} />
                  <div className={cn("absolute right-0 top-full z-20 mt-1 w-48 rounded-xl border py-2 shadow-xl", t.dropdown)}>
                    <div className={cn("px-3 py-1.5 text-xs font-semibold uppercase tracking-wider", t.dropdownHeader)}>
                      Show columns
                    </div>
                    {ALL_CLIENT_COLS.map((col) => (
                      <button
                        key={col.key}
                        type="button"
                        onClick={() => toggleCol(col.key)}
                        className={cn(
                          "flex w-full items-center justify-between px-3 py-2 text-sm transition-colors",
                          enabledCols.has(col.key)
                            ? isDark
                              ? "text-[#dce1fb] hover:bg-[#2e3447]"
                              : "text-slate-800 hover:bg-slate-50"
                            : isDark
                              ? "text-[#bccbb9] hover:bg-[#2e3447]"
                              : "text-slate-400 hover:bg-slate-50",
                        )}
                      >
                        {col.label}
                        {enabledCols.has(col.key) && (
                          <Check className={cn("h-3.5 w-3.5", isDark ? "text-[#4be277]" : "text-blue-500")} />
                        )}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
            <button
              type="button"
              onClick={() => void handleExportClients()}
              className={cn("flex items-center gap-2 px-3 py-2 text-sm font-medium transition-colors", t.btnSecondary)}
            >
              <Upload className="h-4 w-4" />
              Export clients
            </button>
            <button
              type="button"
              onClick={() => openAddClientModal()}
              className={cn("flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors", t.btnPrimary)}
            >
              <Plus className="h-4 w-4" />
              Add client
            </button>
          </div>
        </div>

        <div className="flex min-h-0 flex-1 flex-col">
          {isLoading ? (
            <ClientsSkeleton isDark={isDark} rowCount={PEOPLE_TABLE_ROWS_PER_PAGE} fillHeight />
          ) : (
            <ClientsTab
              clients={tabClients}
              projectNames={projectNames}
              search={search}
              enabledCols={enabledCols}
              sortCol={sortCol}
              sortDir={sortDir}
              onSort={handleSort}
              colOrder={colOrder}
              draggedCol={draggedCol}
              onDragStart={handleDragStart}
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              onDragEnd={handleDragEnd}
              onEdit={(id) => void openEditClient(id)}
              onArchive={(id) => void archiveClient(id)}
              onDelete={(id) => setDeleteConfirmId(id)}
              isDark={isDark}
              emptyContent={emptyContent}
            />
          )}
        </div>
      </motion.div>

      <AnimatePresence>
        {showUnlinkedModal && (
          <UnlinkedClientMembersModal
            members={unlinkedClientMembers}
            onClose={() => setShowUnlinkedModal(false)}
            onAddMember={(memberId) => openAddClientModal(memberId)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showModal && (
          <ClientModal
            key={editingClientId ?? modalInitialMemberId ?? "new"}
            mode={editingClientId ? "edit" : "create"}
            editClientId={editingClientId ?? undefined}
            initialData={editInitial ?? undefined}
            initialMemberId={modalInitialMemberId}
            onClose={closeClientModal}
            onSave={saveClient}
            members={modalMembers}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {deleteConfirmId && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
            onClick={() => !actionBusy && setDeleteConfirmId(null)}
          >
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              className={cn(
                "w-full max-w-md rounded-2xl border p-5 shadow-xl",
                isDark ? "border-[#3d4a3d]/40 bg-[#151b2d]" : "border-slate-200 bg-white",
              )}
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className={cn("text-base font-semibold", isDark ? "text-[#dce1fb]" : "text-slate-900")}>
                Delete client?
              </h3>
              <p className={cn("mt-2 text-sm", isDark ? "text-[#bccbb9]" : "text-slate-600")}>
                This removes the client and related budget, invoicing, and project links.
              </p>
              <div className="mt-4 flex justify-end gap-2">
                <button
                  type="button"
                  disabled={actionBusy}
                  onClick={() => setDeleteConfirmId(null)}
                  className={cn("rounded-lg px-4 py-2 text-sm font-medium", t.btnSecondary)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={actionBusy}
                  onClick={() => void deleteClientRow(deleteConfirmId)}
                  className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
                >
                  {actionBusy ? "Deleting…" : "Delete"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  )
}
