"use client"

import { useMemo, useState, useRef } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { Search, Upload, Plus, Users, Building2, DollarSign, FileText } from "lucide-react"
import { cn } from "@/lib/utils"
import { useTheme } from "@/components/Desktop-APP/theme-context"
import { dark, light } from "@/constants/ui/people"
import { createClientWithDetails, deleteClient, getClients, getProjects, updateClient } from "@/lib/api"
import type { Project } from "@/lib/api/projects"
import { getMembers } from "@/lib/api/members"
import type { Member } from "@/types/people/members"
import { PEOPLE_TABLE_ROWS_PER_PAGE } from "@/components/Desktop-APP/people/shared/constants"
import { useCachedMultiList, usePaginatedTable } from "@/components/Desktop-APP/people/shared/hooks"
import { readCache } from "@/components/Desktop-APP/people/shared/hooks/list-cache-registry"
import { PeopleTableScroll, TablePagination, peopleTableCellClass, peopleTableRowStyle } from "@/components/Desktop-APP/people/shared/ui"
import type { Client, ClientFormData, ClientStatus } from "../types"
import { exportClientsToExcel } from "../utils"
import { AutoInvoicingBadge } from "../components/auto-invoicing-badge"
import { BudgetDisplay } from "../components/budget-display"
import { ClientRowMenu } from "../menus/client-row-menu"
import { ClientModal } from "../modals/client-modal"
import { UnlinkedClientMembersModal } from "../modals/unlinked-client-members-modal"
import { PendingClientMembersBanner } from "../components/pending-client-members-banner"
import { getUnlinkedClientMembers } from "../lib/unlinked-client-members"
import { bannerEnterExit, rowTransition, slideUp } from "../lib/motion"
import { ClientsSkeleton } from "../skeletons/clients-skeleton"

async function fetchClientsForCache(): Promise<Client[]> {
  return (await getClients()) as unknown as Client[]
}

export function ClientsPage() {
  const { isDark } = useTheme()
  const t = isDark ? dark : light
  const [tab, setTab] = useState<ClientStatus>("active")
  const [search, setSearch] = useState("")
  const [showModal, setShowModal] = useState(false)
  const [modalInitialMemberId, setModalInitialMemberId] = useState<string | undefined>()
  const [showUnlinkedModal, setShowUnlinkedModal] = useState(false)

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

  const filtered = useMemo(
    () =>
      clients.filter(
        (c) => c.status === tab && c.name.toLowerCase().includes(search.toLowerCase()),
      ),
    [clients, tab, search],
  )

  const containerRef = useRef<HTMLDivElement>(null)
  const { currentPage, setCurrentPage, totalPages, visibleRows: paginatedClients, fillsRemaining, rowsPerPage } =
    usePaginatedTable(filtered, undefined, containerRef)

  const unlinkedClientMembers = useMemo(
    () => getUnlinkedClientMembers(members, clients),
    [members, clients],
  )

  const tableContentKey = `${tab}-${search}-${currentPage}`

  function openAddClientModal(memberId?: string) {
    setModalInitialMemberId(memberId)
    setShowUnlinkedModal(false)
    setShowModal(true)
  }

  function closeAddClientModal() {
    setShowModal(false)
    setModalInitialMemberId(undefined)
  }

  async function addClient(data: ClientFormData) {
    const created = await createClientWithDetails(data, "desktop-clients")
    setClients((prev) => [...prev, created as unknown as Client])
  }

  async function archiveClient(id: string) {
    const current = clients.find((c) => c.id === id)
    const nextStatus = current?.status === "active" ? "archived" : "active"
    await updateClient(id, { status: nextStatus } as Client, "desktop-clients")
    setClients((prev) => prev.map((c) => (c.id === id ? { ...c, status: nextStatus } : c)))
  }

  async function deleteClientRow(id: string) {
    await deleteClient(id)
    setClients((prev) => prev.filter((c) => c.id !== id))
  }

  async function handleExportClients() {
    await exportClientsToExcel(filtered, tab, search)
  }

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden">
      <AnimatePresence>
        {!isLoading && unlinkedClientMembers.length > 0 && (
          <motion.div
            key="pending-banner"
            {...bannerEnterExit}
            className="mx-4 mb-2 mt-1 shrink-0 overflow-hidden"
          >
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
        {isLoading ? (
          <motion.div
            className="flex min-h-0 flex-1 flex-col"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.2 }}
          >
            <ClientsSkeleton isDark={isDark} rowCount={PEOPLE_TABLE_ROWS_PER_PAGE} fillHeight />
          </motion.div>
        ) : (
          <>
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
                <Users className="h-4 w-4" />
                {statusTab.charAt(0).toUpperCase() + statusTab.slice(1)}
                <motion.span
                  key={`${statusTab}-${counts[statusTab]}`}
                  initial={{ scale: 0.85, opacity: 0.6 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 400, damping: 22 }}
                  className={cn("ml-1 rounded-full px-2 py-0.5 text-xs", t.tabBadge)}
                >
                  {counts[statusTab]}
                </motion.span>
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

          <motion.div className="flex items-center gap-2" layout>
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
          </motion.div>
        </div>

        <div className="flex min-h-0 flex-1 flex-col">
            <motion.div
              ref={containerRef}
              className={cn(
                "flex min-h-0 flex-col overflow-hidden rounded-lg border",
                "flex-1",
                t.tableBorder,
                t.tableBg,
              )}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.15 }}
            >
                <AnimatePresence mode="wait">
                  {filtered.length === 0 ? (
                    <motion.div
                      key={`empty-${tab}-${search}`}
                      {...slideUp}
                      className={cn("flex flex-1 flex-col items-center justify-center", fillsRemaining ? "px-4" : "px-4 py-16")}
                    >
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
                        <motion.button
                          type="button"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: 0.12 }}
                          onClick={() => openAddClientModal()}
                          className={cn("mt-2 text-sm font-medium hover:underline", isDark ? "text-[#4be277]" : "text-blue-500")}
                        >
                          + Add client
                        </motion.button>
                      )}
                    </motion.div>
                  ) : (
                    <motion.div
                      key={tableContentKey}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.15 }}
                      className={cn("flex min-h-0 flex-col", "flex-1")}
                    >
                      <PeopleTableScroll fillsRemaining={fillsRemaining} visibleRowCount={paginatedClients.length}>
                        {(rowH) => (
                          <table className="w-full">
                            <thead className={cn("border-b", t.tableBorder)}>
                              <tr className={t.tableHeader}>
                                {[
                                  { label: "Name", icon: <Building2 className="h-3.5 w-3.5" /> },
                                  { label: "Budget", icon: <DollarSign className="h-3.5 w-3.5" /> },
                                  { label: "Auto-invoicing", icon: <FileText className="h-3.5 w-3.5" /> },
                                ].map((col) => (
                                  <th
                                    key={col.label}
                                    className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider"
                                  >
                                    <motion.div
                                      className="flex items-center gap-1.5"
                                      initial={{ opacity: 0, y: -4 }}
                                      animate={{ opacity: 1, y: 0 }}
                                      transition={{ duration: 0.15 }}
                                    >
                                      <span className={isDark ? "text-[#3d4a3d]" : "text-slate-300"}>{col.icon}</span>
                                      {col.label}
                                    </motion.div>
                                  </th>
                                ))}
                                <th className="w-10 px-2" />
                              </tr>
                            </thead>
                            <tbody className={cn("divide-y", t.tableBorder)}>
                              <AnimatePresence initial={false}>
                                {paginatedClients.map((client, index) => (
                                  <motion.tr
                                    key={client.id}
                                    layout
                                    initial={{ opacity: 0, y: 8 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, x: -12 }}
                                    transition={rowTransition(index)}
                                    style={peopleTableRowStyle(rowH)}
                                    className={cn("group transition-colors", t.tableRowHover)}
                                  >
                                    <td className={peopleTableCellClass("px-4", rowH)}>
                                      <motion.div layout className="flex items-center gap-3">
                                        <motion.div
                                          className={cn(
                                            "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl",
                                            isDark ? "bg-[#191f31]" : "bg-linear-to-br from-slate-100 to-slate-200",
                                          )}
                                        >
                                          <Building2 className={cn("h-4 w-4", isDark ? "text-[#3d4a3d]" : "text-slate-400")} />
                                        </motion.div>
                                        <div className="min-w-0">
                                          <p className={cn("text-sm font-semibold", t.tableCell)}>{client.name}</p>
                                          <p className={cn("mt-0.5 truncate text-xs", t.tableCellMuted)}>
                                            {client.projects.length > 0
                                              ? client.projects
                                                  .map((id) => projectNames[id] ?? id)
                                                  .slice(0, 2)
                                                  .join(", ") +
                                                (client.projects.length > 2 ? ` +${client.projects.length - 2}` : "")
                                              : "No projects assigned"}
                                          </p>
                                        </div>
                                      </motion.div>
                                    </td>
                                    <td className={peopleTableCellClass("px-4", rowH)}>
                                      <BudgetDisplay budget={client.budget} />
                                    </td>
                                    <td className={peopleTableCellClass("px-4", rowH)}>
                                      <AutoInvoicingBadge invoicing={client.invoicing} />
                                    </td>
                                    <td className={peopleTableCellClass("px-2", rowH)}>
                                      <ClientRowMenu
                                        client={client}
                                        onArchive={() => void archiveClient(client.id)}
                                        onDelete={() => void deleteClientRow(client.id)}
                                      />
                                    </td>
                                  </motion.tr>
                                ))}
                              </AnimatePresence>
                            </tbody>
                          </table>
                        )}
                      </PeopleTableScroll>
                    </motion.div>
                  )}
                </AnimatePresence>

                <AnimatePresence>
                  {filtered.length > 0 && (
                    <motion.div
                      key="pagination"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 4 }}
                      transition={{ duration: 0.18 }}
                    >
                      <TablePagination
                        currentPage={currentPage}
                        totalPages={totalPages}
                        totalItems={filtered.length}
                        rowsPerPage={rowsPerPage}
                        onPageChange={setCurrentPage}
                        isDark={isDark}
                        borderClassName={t.tableBorder}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
            </motion.div>
        </div>
          </>
        )}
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
            key={modalInitialMemberId ?? "new"}
            initialMemberId={modalInitialMemberId}
            onClose={closeAddClientModal}
            onSave={(c) => void addClient(c)}
            members={members}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
