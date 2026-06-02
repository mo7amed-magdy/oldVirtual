"use client"

import { useMemo, useRef, type Dispatch, type SetStateAction } from "react"
import { motion } from "framer-motion"
import { ChevronUp, ChevronDown } from "lucide-react"
import { cn } from "@/lib/utils"
import { ALL_MEMBER_COLS } from "@/constants/people/members"
import type { Member, MemberPatchBody, MemberEntryAction } from "@/types/people/members"
import { MEMBERS_TABLE_ROWS_PER_PAGE } from "../../shared/constants"
import { usePaginatedTable, useAutoHiddenTableColumns, MEMBER_COL_AUTO_HIDE_PRIORITY, MEMBER_COL_MIN_WIDTH } from "../../shared/hooks"
import {
  PaginatedTableShell,
  PeopleTableScroll,
  TablePagination,
  peopleTableCellClass,
  peopleTableRowStyle,
} from "../../shared/ui"
import { Avatar, StatusDot, Checkbox } from "../primitives"
import { MemberRowMenu } from "../menus/member-row-menu"

export function MembersTab({
  members,
  onRemoveMember,
  onPatchMember,
  onSaveProfile,
  onNavigate,
  enabledCols,
  selected,
  setSelected,
  search,
  sortCol,
  sortDir,
  onSort,
  colOrder,
  draggedCol,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
  canManage = true,
  getRowAllowedEntries,
  isDark = false,
  currentUserMemberId,
  rowsPerPage: defaultRowsPerPage = MEMBERS_TABLE_ROWS_PER_PAGE,
}: {
  members: Member[]
  onRemoveMember: (id: string) => void | Promise<void>
  onPatchMember: (id: string, body: MemberPatchBody) => Promise<Member | undefined>
  onSaveProfile?: (id: string, payload: import("@/lib/api/members").MemberProfilePayload) => Promise<Member>
  onNavigate?: (id: string) => void
  enabledCols: Set<string>
  selected: Set<string>
  setSelected: Dispatch<SetStateAction<Set<string>>>
  search: string
  sortCol: string | null
  sortDir: "asc" | "desc"
  onSort: (col: string) => void
  colOrder: string[]
  draggedCol: string | null
  onDragStart: (col: string) => void
  onDragOver: (e: React.DragEvent, col: string) => void
  onDrop: (col: string) => void
  onDragEnd: () => void
  canManage?: boolean
  getRowAllowedEntries?: (member: Member) => MemberEntryAction[]
  isDark?: boolean
  currentUserMemberId?: string
  rowsPerPage?: number
}) {
  const showActionsColumn = canManage
  const filtered = useMemo(() => {
    const q = (search || "").toLowerCase()
    let result = members.filter((m) => {
      const name = (m?.name || "").toLowerCase()
      const email = (m?.email || "").toLowerCase()
      return name.includes(q) || email.includes(q)
    })
    if (sortCol) {
      result.sort((a, b) => {
        let aVal: string | number
        let bVal: string | number
        switch (sortCol) {
          case "name":
            aVal = a.name
            bVal = b.name
            break
          case "status":
            aVal = a.trackingStatus
            bVal = b.trackingStatus
            break
          case "role":
            aVal = a.role
            bVal = b.role
            break
          case "projects":
            aVal = a.projects
            bVal = b.projects
            break
          case "payment":
            aVal = a.payment
            bVal = b.payment
            break
          case "limits":
            aVal = a.limits
            bVal = b.limits
            break
          case "date_added":
            aVal = a.dateAdded
            bVal = b.dateAdded
            break
          case "teams":
            aVal = a.teams ?? 0
            bVal = b.teams ?? 0
            break
          case "phone":
            aVal = a.phone || ""
            bVal = b.phone || ""
            break
          case "email":
            aVal = a.email
            bVal = b.email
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
    
    if (currentUserMemberId) {
      const currentUserIndex = result.findIndex(m => m.id === currentUserMemberId)
      if (currentUserIndex > 0) {
        const [currentUser] = result.splice(currentUserIndex, 1)
        result.unshift(currentUser)
      }
    }
    
    return result
  }, [members, search, sortCol, sortDir, currentUserMemberId])

  const colConfig = ALL_MEMBER_COLS

  const tableBodyRef = useRef<HTMLDivElement>(null)
  const { currentPage, setCurrentPage, totalPages, visibleRows, fillsRemaining, rowsPerPage } = usePaginatedTable(
    filtered,
    defaultRowsPerPage,
    tableBodyRef,
  )

  const fixedTableWidth =
    (canManage ? 52 : 0) + 260 + (showActionsColumn ? 52 : 0)
  const autoHiddenCols = useAutoHiddenTableColumns(
    tableBodyRef,
    enabledCols,
    colOrder,
    MEMBER_COL_AUTO_HIDE_PRIORITY,
    MEMBER_COL_MIN_WIDTH,
    fixedTableWidth,
  )
  const visibleColKeys = useMemo(
    () => colOrder.filter((key) => enabledCols.has(key) && !autoHiddenCols.has(key)),
    [colOrder, enabledCols, autoHiddenCols],
  )

  const allSelected = canManage && visibleRows.length > 0 && visibleRows.every(m => selected.has(m.id))

  function toggleAll() {
    if (allSelected) setSelected(new Set())
    else setSelected(new Set(visibleRows.map(m => m.id)))
  }
  function toggleOne(id: string) { setSelected(prev => { const s = new Set(prev); s.has(id) ? s.delete(id) : s.add(id); return s }) }

  return (
    <div className="flex h-full min-h-0 w-full flex-1 flex-col">
      <PaginatedTableShell
        isDark={isDark}
        fillsRemaining={fillsRemaining}
        isEmpty={filtered.length === 0}
        emptyContent="No members found"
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
          <PeopleTableScroll visibleRowCount={visibleRows.length} scrollRef={tableBodyRef}>
            {(rowH) => (
          <table className="w-full h-full">
            <thead>
              <tr className={cn("border-b", isDark ? "border-[#3d4a3d]/40" : "border-slate-100")}>
                {canManage && (
                  <th className="px-5 py-3 w-10">
                    <Checkbox checked={allSelected} onChange={toggleAll} isDark={isDark} />
                  </th>
                )}
                <th className="text-left px-4 py-3">
                  <button onClick={() => onSort("name")} className={cn("flex items-center gap-1 text-sm font-semibold transition-colors", isDark ? "text-[#dce1fb] hover:text-[#4be277]" : "text-slate-700 hover:text-blue-500")}>
                    Member
                    {sortCol === "name" && (sortDir === "asc" ? <ChevronUp className={cn("w-3.5 h-3.5", isDark ? "text-[#4be277]" : "text-blue-500")} /> : <ChevronDown className={cn("w-3.5 h-3.5", isDark ? "text-[#4be277]" : "text-blue-500")} />)}
                  </button>
                </th>
                {visibleColKeys.map(key => {
                  const config = colConfig.find(c => c.key === key)
                  if (!config) return null
                  return (
                    <th
                      key={key}
                      className="text-left px-4 py-3"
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
                        {sortCol === key && (sortDir === "asc" ? <ChevronUp className={cn("w-3.5 h-3.5", isDark ? "text-[#4be277]" : "text-blue-500")} /> : <ChevronDown className={cn("w-3.5 h-3.5", isDark ? "text-[#4be277]" : "text-blue-500")} />)}
                      </button>
                    </th>
                  )
                })}
                {showActionsColumn && <th className="w-10 px-4" />}
              </tr>
            </thead>
            <tbody className={cn("divide-y", isDark ? "divide-[#3d4a3d]/40" : "divide-slate-50")}>
              {visibleRows.map((member, i) => (
                  <motion.tr key={member.id} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
                    style={peopleTableRowStyle(rowH)}
                    className={cn("group transition-colors", isDark ? "hover:bg-[#191f31]/60" : "hover:bg-slate-50/80", selected.has(member.id) && (isDark ? "bg-[#4be277]/10" : "bg-blue-50/40"))}>
                    {canManage && (
                      <td className={peopleTableCellClass("px-5 w-10", rowH)}>
                        <Checkbox checked={selected.has(member.id)} onChange={() => toggleOne(member.id)} isDark={isDark} />
                      </td>
                    )}
                    <td className={peopleTableCellClass("px-4", rowH)}>
                      <div className="flex items-center gap-3">
                        <Avatar initials={member.avatar} color={member.avatarColor} imageUrl={member.avatarUrl} alt={member.name} isDark={isDark} />
                        <div>
                          <p className={cn("text-sm font-semibold", isDark ? "text-[#dce1fb]" : "text-slate-700")}>{member.name}</p>
                          <p className={cn("text-xs", isDark ? "text-[#bccbb9]" : "text-slate-400")}>{member.email}</p>
                        </div>
                      </div>
                    </td>
                    {visibleColKeys.map(key => {
                      if (key === "status") return <td key="status" className={peopleTableCellClass("px-4", rowH)}><StatusDot status={member.trackingStatus} isDark={isDark} /></td>
                      if (key === "role") {
                        const displayRole = member.role === "User" ? "Viewer" : member.role
                        return <td key="role" className={peopleTableCellClass(cn("px-4 text-sm", isDark ? "text-[#bccbb9]" : "text-slate-600"), rowH)}>{displayRole}</td>
                      }
                      if (key === "projects") return <td key="projects" className={peopleTableCellClass(cn("px-4 text-sm", isDark ? "text-[#bccbb9]" : "text-slate-600"), rowH)}>{member.projects}</td>
                      if (key === "payment") return <td key="payment" className={peopleTableCellClass(cn("px-4 text-sm", isDark ? "text-[#bccbb9]" : "text-slate-600"), rowH)}>{member.payment}</td>
                      if (key === "limits") return <td key="limits" className={peopleTableCellClass(cn("px-4 text-sm", isDark ? "text-[#bccbb9]" : "text-slate-600"), rowH)}>{member.limits}</td>
                      if (key === "date_added") return <td key="date_added" className={peopleTableCellClass(cn("px-4 text-sm whitespace-nowrap", isDark ? "text-[#bccbb9]" : "text-slate-600"), rowH)}>{member.dateAdded}</td>
                      if (key === "teams") return <td key="teams" className={peopleTableCellClass(cn("px-4 text-sm", isDark ? "text-[#bccbb9]" : "text-slate-600"), rowH)}>{member.teams ?? 0}</td>
                      if (key === "phone") return <td key="phone" className={peopleTableCellClass(cn("px-4 text-sm whitespace-nowrap", isDark ? "text-[#bccbb9]" : "text-slate-600"), rowH)}>{member.phone?.trim() || "—"}</td>
                      if (key === "email") return <td key="email" className={peopleTableCellClass(cn("px-4 text-sm", isDark ? "text-[#bccbb9]" : "text-slate-600"), rowH)}>{member.email}</td>
                      return null
                    })}
                    {showActionsColumn && (
                      <td className={peopleTableCellClass("px-4", rowH)}>
                        <MemberRowMenu
                          member={member}
                          onPatchMember={onPatchMember}
                          onSaveProfile={onSaveProfile}
                          onRemoveMember={onRemoveMember}
                          onNavigate={onNavigate}
                          allowedEntries={getRowAllowedEntries?.(member)}
                          isDark={isDark}
                        />
                      </td>
                    )}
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

