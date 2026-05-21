"use client"

import { useMemo, useRef, type Dispatch, type SetStateAction } from "react"
import { motion } from "framer-motion"
import { ChevronUp, ChevronDown, Mail } from "lucide-react"
import { cn } from "@/lib/utils"
import type { Invite, InvitePatchBody } from "@/types/people/members"
import { PEOPLE_TABLE_ROWS_PER_PAGE } from "../../shared/constants"
import { usePaginatedTable } from "../../shared/hooks"
import {
  PaginatedTableShell,
  PeopleTableScroll,
  TablePagination,
  peopleTableCellClass,
  peopleTableRowStyle,
} from "../../shared/ui"
import { InviteRowActionsMenu } from "../menus/invite-row-actions-menu"
import { Checkbox } from "../primitives"

export function InvitesTab({
  invites,
  search,
  selected,
  setSelected,
  onPatchInvite,
  onRemoveInvite,
  onNavigate,
  sortCol,
  sortDir,
  onSort,
  colOrder,
  draggedCol,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
  isDark = false,
  rowsPerPage = PEOPLE_TABLE_ROWS_PER_PAGE,
}: {
  invites: Invite[]
  search: string
  selected: Set<string>
  setSelected: Dispatch<SetStateAction<Set<string>>>
  onPatchInvite: (id: string, body: InvitePatchBody) => Promise<void>
  onRemoveInvite: (id: string) => void | Promise<void>
  onNavigate?: (id: string) => void
  sortCol: string | null
  sortDir: "asc" | "desc"
  onSort: (col: string) => void
  colOrder: string[]
  draggedCol: string | null
  onDragStart: (col: string) => void
  onDragOver: (e: React.DragEvent, col: string) => void
  onDrop: (col: string) => void
  onDragEnd: () => void
  isDark?: boolean
  rowsPerPage?: number
}) {
  const filtered = useMemo(() => {
    const q = (search || "").toLowerCase()
    let result = invites.filter((i) => (i?.email || "").toLowerCase().includes(q))
    if (sortCol) {
      result.sort((a, b) => {
        let aVal: string | number
        let bVal: string | number
        switch (sortCol) {
          case "email":
            aVal = a.email
            bVal = b.email
            break
          case "role":
            aVal = a.role
            bVal = b.role
            break
          case "teams":
            aVal = a.teams
            bVal = b.teams
            break
          case "projects":
            aVal = a.projects
            bVal = b.projects
            break
          case "payment":
            aVal = a.payment
            bVal = b.payment
            break
          case "weeklyLimit":
            aVal = a.weeklyLimit
            bVal = b.weeklyLimit
            break
          case "status":
            aVal = a.status
            bVal = b.status
            break
          default:
            return 0
        }
        const left = String(aVal ?? "")
        const right = String(bVal ?? "")
        if (left < right) return sortDir === "asc" ? -1 : 1
        if (left > right) return sortDir === "asc" ? 1 : -1
        return 0
      })
    }
    return result
  }, [invites, search, sortCol, sortDir])

  const colConfig = [
    { key: "email", label: "Member" },
    { key: "role", label: "Role" },
    { key: "teams", label: "Teams" },
    { key: "projects", label: "Projects" },
    { key: "payment", label: "Payment" },
    { key: "weeklyLimit", label: "Weekly limit" },
    { key: "status", label: "Status" },
  ]

  const containerRef = useRef<HTMLDivElement>(null)
  const { currentPage, setCurrentPage, totalPages, visibleRows, fillsRemaining } = usePaginatedTable(
    filtered,
    rowsPerPage,
    containerRef
  )

  const allSelected = visibleRows.length > 0 && visibleRows.every((i) => selected.has(i.id))

  function toggleAll() {
    if (allSelected) setSelected(new Set())
    else setSelected(new Set(visibleRows.map((i) => i.id)))
  }

  function toggleOne(id: string) {
    setSelected((prev) => {
      const s = new Set(prev)
      s.has(id) ? s.delete(id) : s.add(id)
      return s
    })
  }

  return (
    <div ref={containerRef} className="flex h-full min-h-0 w-full flex-1 flex-col">
      <PaginatedTableShell
        isDark={isDark}
        fillsRemaining={fillsRemaining}
        isEmpty={filtered.length === 0}
        emptyContent="No invites found"
        footer={
          filtered.length > 0 ? (
            <TablePagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={filtered.length}
              rowsPerPage={rowsPerPage}
              onPageChange={setCurrentPage}
              isDark={isDark}
            />
          ) : undefined
        }
      >
        {filtered.length > 0 ? (
          <PeopleTableScroll fillsRemaining={fillsRemaining} visibleRowCount={visibleRows.length}>
            {(rowH) => (
          <table className="w-full">
            <thead>
              <tr className={cn("border-b", isDark ? "border-[#3d4a3d]/40" : "border-slate-100")}>
                <th className="px-5 py-3 w-10">
                  <Checkbox checked={allSelected} onChange={toggleAll} isDark={isDark} />
                </th>
                {colOrder.map((key) => {
                  const config = colConfig.find((c) => c.key === key)
                  if (!config) return null
                  return (
                    <th
                      key={key}
                      className="px-4 py-3 text-left"
                      draggable
                      onDragStart={(e) => {
                        if (e.target instanceof HTMLButtonElement) {
                          e.preventDefault()
                        } else {
                          onDragStart(key)
                        }
                      }}
                      onDragOver={(e) => onDragOver(e, key)}
                      onDrop={() => onDrop(key)}
                      onDragEnd={onDragEnd}
                      style={{ cursor: draggedCol ? "grabbing" : "grab", opacity: draggedCol === key ? 0.5 : 1 }}
                    >
                      <button onClick={() => onSort(key)} className={cn("flex items-center gap-1 text-sm font-semibold transition-colors", isDark ? "text-[#dce1fb] hover:text-[#4be277]" : "text-slate-700 hover:text-blue-500")}>
                        {config.label}
                        {sortCol === key && (sortDir === "asc" ? <ChevronUp className={cn("h-3.5 w-3.5", isDark ? "text-[#4be277]" : "text-blue-500")} /> : <ChevronDown className={cn("h-3.5 w-3.5", isDark ? "text-[#4be277]" : "text-blue-500")} />)}
                      </button>
                    </th>
                  )
                })}
                <th className="w-10 px-4" />
              </tr>
            </thead>
            <tbody className={cn("divide-y", isDark ? "divide-[#3d4a3d]/40" : "divide-slate-50")}>
              {visibleRows.map((invite, i) => (
                  <motion.tr
                    key={invite.id}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.03 }}
                    style={peopleTableRowStyle(rowH)}
                    className={cn("group transition-colors", isDark ? "hover:bg-[#191f31]/60" : "hover:bg-slate-50/80", selected.has(invite.id) && (isDark ? "bg-[#4be277]/10" : "bg-blue-50/40"))}
                  >
                    <td className={peopleTableCellClass("px-5 w-10", rowH)}>
                      <Checkbox checked={selected.has(invite.id)} onChange={() => toggleOne(invite.id)} isDark={isDark} />
                    </td>
                    {colOrder.map((key) => {
                      if (key === "email") {
                        return (
                          <td key="email" className={peopleTableCellClass("px-4", rowH)}>
                            <div className="flex items-center gap-3">
                              <div className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-full", isDark ? "bg-blue-500/20" : "bg-blue-100")}>
                                <Mail className={cn("h-4 w-4", isDark ? "text-blue-400" : "text-blue-400")} />
                              </div>
                              <div>
                                <p className={cn("text-sm font-semibold", isDark ? "text-[#dce1fb]" : "text-slate-700")}>{invite.email}</p>
                                <p className={cn("text-xs", isDark ? "text-[#bccbb9]" : "text-slate-400")}>
                                  {invite.listKind === "pending_account" ? "Pending account" : "Invite"}
                                </p>
                              </div>
                            </div>
                          </td>
                        )
                      }
                      if (key === "role") {
                        const displayRole = invite.role === "User" ? "Viewer" : invite.role
                        return <td key="role" className={peopleTableCellClass(cn("px-4 text-sm", isDark ? "text-[#bccbb9]" : "text-slate-600"), rowH)}>{displayRole}</td>
                      }
                      if (key === "teams") return <td key="teams" className={peopleTableCellClass(cn("px-4 text-sm", isDark ? "text-[#bccbb9]" : "text-slate-600"), rowH)}>{invite.teams}</td>
                      if (key === "projects") return <td key="projects" className={peopleTableCellClass(cn("px-4 text-sm", isDark ? "text-[#bccbb9]" : "text-slate-600"), rowH)}>{invite.projects}</td>
                      if (key === "payment") return <td key="payment" className={peopleTableCellClass(cn("px-4 text-sm", isDark ? "text-[#bccbb9]" : "text-slate-600"), rowH)}>{invite.payment}</td>
                      if (key === "weeklyLimit") return <td key="weeklyLimit" className={peopleTableCellClass(cn("px-4 text-sm", isDark ? "text-[#bccbb9]" : "text-slate-600"), rowH)}>{invite.weeklyLimit}</td>
                      if (key === "status") {
                        return (
                          <td key="status" className={peopleTableCellClass("px-4", rowH)}>
                            <span
                              className={cn(
                                "rounded-full px-2.5 py-0.5 text-xs font-semibold",
                                invite.status === "Pending" && "bg-emerald-500 text-white",
                                invite.status === "Pending sign-in" && "bg-amber-500 text-white",
                                invite.status === "Awaiting signup" && "bg-sky-500 text-white",
                                invite.status !== "Pending" &&
                                  invite.status !== "Pending sign-in" &&
                                  invite.status !== "Awaiting signup" &&
                                  "bg-slate-200 text-slate-600",
                              )}
                            >
                              {invite.status}
                            </span>
                          </td>
                        )
                      }
                      return null
                    })}
                    <td className={peopleTableCellClass("px-4", rowH)}>
                      <InviteRowActionsMenu
                        invite={invite}
                        onPatchInvite={onPatchInvite}
                        onRemoveInvite={onRemoveInvite}
                        onNavigate={onNavigate}
                        isDark={isDark}
                      />
                    </td>
                  </motion.tr>
              ))}
            </tbody>
          </table>
            )}
          </PeopleTableScroll>
        ) : null}
      </PaginatedTableShell>
    </div>
  )
}
