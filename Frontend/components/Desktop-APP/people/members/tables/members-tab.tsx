"use client"

import { useMemo, useState, useEffect, type Dispatch, type SetStateAction } from "react"
import { motion } from "framer-motion"
import { ChevronUp, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"
import type { Member, MemberPatchBody, MemberEntryAction } from "@/types/people/members"
import { Avatar, StatusDot, Checkbox } from "../primitives"
import { MemberRowMenu } from "../menus/member-row-menu"

export function MembersTab({
  members,
  onRemoveMember,
  onPatchMember,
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
}: {
  members: Member[]
  onRemoveMember: (id: string) => void | Promise<void>
  onPatchMember: (id: string, body: MemberPatchBody) => Promise<Member | undefined>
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
            aVal = (a.teams || []).join(", ")
            bVal = (b.teams || []).join(", ")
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

  const colConfig = [
    { key: "status", label: "Status" },
    { key: "role", label: "Role" },
    { key: "projects", label: "Projects" },
    { key: "payment", label: "Payment" },
    { key: "limits", label: "Limits" },
    { key: "date_added", label: "Date added" },
    { key: "teams", label: "Teams" },
    { key: "email", label: "Email" },
  ]

  const [currentPage, setCurrentPage] = useState(1)
  const rowsPerPage = 5
  const totalPages = Math.ceil(filtered.length / rowsPerPage)

  useEffect(() => {
    setCurrentPage(1)
  }, [search])

  const visibleRows = useMemo(() => {
    const start = (currentPage - 1) * rowsPerPage
    return filtered.slice(start, start + rowsPerPage)
  }, [filtered, currentPage, rowsPerPage])

  const allSelected = canManage && visibleRows.length > 0 && visibleRows.every(m => selected.has(m.id))

  function toggleAll() {
    if (allSelected) setSelected(new Set())
    else setSelected(new Set(visibleRows.map(m => m.id)))
  }
  function toggleOne(id: string) { setSelected(prev => { const s = new Set(prev); s.has(id) ? s.delete(id) : s.add(id); return s }) }

  return (
    <div className="space-y-4">
      {/* Table */}
      <div className={cn("rounded-xl border shadow-sm overflow-hidden", isDark ? "bg-[#151b2d] border-[#3d4a3d]/40" : "bg-white border-slate-100")}>
        <div className="overflow-x-auto scrollbar-hide" style={{ msOverflowStyle: "none", scrollbarWidth: "none" }}>
          <table className="w-full">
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
                {colOrder.filter(key => enabledCols.has(key)).map(key => {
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
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={canManage ? 11 : 9} className={cn("px-5 py-12 text-center text-sm", isDark ? "text-[#bccbb9]" : "text-slate-400")}>
                    No members found
                  </td>
                </tr>
              ) : (
                visibleRows.map((member, i) => (
                  <motion.tr key={member.id} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
                    className={cn("group transition-colors", isDark ? "hover:bg-[#191f31]/60" : "hover:bg-slate-50/80", selected.has(member.id) && (isDark ? "bg-[#4be277]/10" : "bg-blue-50/40"))}>
                    {canManage && (
                      <td className="px-5 py-3.5">
                        <Checkbox checked={selected.has(member.id)} onChange={() => toggleOne(member.id)} isDark={isDark} />
                      </td>
                    )}
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <Avatar initials={member.avatar} color={member.avatarColor} isDark={isDark} />
                        <div>
                          <p className={cn("text-sm font-semibold", isDark ? "text-[#dce1fb]" : "text-slate-700")}>{member.name}</p>
                          <p className={cn("text-xs", isDark ? "text-[#bccbb9]" : "text-slate-400")}>{member.email}</p>
                        </div>
                      </div>
                    </td>
                    {colOrder.filter(key => enabledCols.has(key)).map(key => {
                      if (key === "status") return <td key="status" className="px-4 py-3.5"><StatusDot status={member.trackingStatus} isDark={isDark} /></td>
                      if (key === "role") {
                        const displayRole = member.role === "User" ? "Viewer" : member.role
                        return <td key="role" className={cn("px-4 py-3.5 text-sm", isDark ? "text-[#bccbb9]" : "text-slate-600")}>{displayRole}</td>
                      }
                      if (key === "projects") return <td key="projects" className={cn("px-4 py-3.5 text-sm", isDark ? "text-[#bccbb9]" : "text-slate-600")}>{member.projects}</td>
                      if (key === "payment") return <td key="payment" className={cn("px-4 py-3.5 text-sm", isDark ? "text-[#bccbb9]" : "text-slate-600")}>{member.payment}</td>
                      if (key === "limits") return <td key="limits" className={cn("px-4 py-3.5 text-sm", isDark ? "text-[#bccbb9]" : "text-slate-600")}>{member.limits}</td>
                      if (key === "date_added") return <td key="date_added" className={cn("px-4 py-3.5 text-sm whitespace-nowrap", isDark ? "text-[#bccbb9]" : "text-slate-600")}>{member.dateAdded}</td>
                      if (key === "teams") return <td key="teams" className={cn("px-4 py-3.5 text-sm", isDark ? "text-[#bccbb9]" : "text-slate-600")}>{(member.teams || []).join(", ")}</td>
                      if (key === "email") return <td key="email" className={cn("px-4 py-3.5 text-sm", isDark ? "text-[#bccbb9]" : "text-slate-600")}>{member.email}</td>
                      return null
                    })}
                    {showActionsColumn && (
                      <td className="px-4 py-3.5">
                        <MemberRowMenu
                          member={member}
                          onPatchMember={onPatchMember}
                          onRemoveMember={onRemoveMember}
                          onNavigate={onNavigate}
                          allowedEntries={getRowAllowedEntries?.(member)}
                          isDark={isDark}
                        />
                      </td>
                    )}
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        
        {/* Pagination */}
        {totalPages > 1 && (
          <div className={cn("flex items-center justify-between px-5 py-3 border-t", isDark ? "border-[#3d4a3d]/40" : "border-slate-100")}>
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
    </div>
  )
}
