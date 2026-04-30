"use client"

import { useMemo, type Dispatch, type SetStateAction } from "react"
import { motion } from "framer-motion"
import { ChevronUp, ChevronDown } from "lucide-react"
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
    return result
  }, [members, search, sortCol, sortDir])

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
  const visibleRows = filtered.slice(0, 5)
  const allSelected = canManage && visibleRows.length > 0 && visibleRows.every(m => selected.has(m.id))

  function toggleAll() {
    if (allSelected) setSelected(new Set())
    else setSelected(new Set(visibleRows.map(m => m.id)))
  }
  function toggleOne(id: string) { setSelected(prev => { const s = new Set(prev); s.has(id) ? s.delete(id) : s.add(id); return s }) }

  return (
    <div className="space-y-4">
      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto scrollbar-hide" style={{ msOverflowStyle: "none", scrollbarWidth: "none" }}>
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-100">
                {canManage && (
                  <th className="px-5 py-3 w-10">
                    <Checkbox checked={allSelected} onChange={toggleAll} />
                  </th>
                )}
                <th className="text-left px-4 py-3">
                  <button onClick={() => onSort("name")} className="flex items-center gap-1 text-sm font-semibold text-slate-700 hover:text-blue-500 transition-colors">
                    Member
                    {sortCol === "name" && (sortDir === "asc" ? <ChevronUp className="w-3.5 h-3.5 text-blue-500" /> : <ChevronDown className="w-3.5 h-3.5 text-blue-500" />)}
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
                      <button onClick={() => onSort(key)} className="flex items-center gap-1 text-sm font-semibold text-slate-700 hover:text-blue-500 transition-colors">
                        {config.label}
                        {sortCol === key && (sortDir === "asc" ? <ChevronUp className="w-3.5 h-3.5 text-blue-500" /> : <ChevronDown className="w-3.5 h-3.5 text-blue-500" />)}
                      </button>
                    </th>
                  )
                })}
                {showActionsColumn && <th className="w-10 px-4" />}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={canManage ? 11 : 9} className="px-5 py-12 text-center text-sm text-slate-400">
                    No members found
                  </td>
                </tr>
              ) : (
                visibleRows.map((member, i) => (
                  <motion.tr key={member.id} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
                    className={cn("group hover:bg-slate-50/80 transition-colors", selected.has(member.id) && "bg-blue-50/40")}>
                    {canManage && (
                      <td className="px-5 py-3.5">
                        <Checkbox checked={selected.has(member.id)} onChange={() => toggleOne(member.id)} />
                      </td>
                    )}
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <Avatar initials={member.avatar} color={member.avatarColor} />
                        <div>
                          <p className="text-sm font-semibold text-slate-700">{member.name}</p>
                          <p className="text-xs text-slate-400">{member.email}</p>
                        </div>
                      </div>
                    </td>
                    {colOrder.filter(key => enabledCols.has(key)).map(key => {
                      if (key === "status") return <td key="status" className="px-4 py-3.5"><StatusDot status={member.trackingStatus} /></td>
                      if (key === "role") return <td key="role" className="px-4 py-3.5 text-sm text-slate-600">{member.role}</td>
                      if (key === "projects") return <td key="projects" className="px-4 py-3.5 text-sm text-slate-600">{member.projects}</td>
                      if (key === "payment") return <td key="payment" className="px-4 py-3.5 text-sm text-slate-600">{member.payment}</td>
                      if (key === "limits") return <td key="limits" className="px-4 py-3.5 text-sm text-slate-600">{member.limits}</td>
                      if (key === "date_added") return <td key="date_added" className="px-4 py-3.5 text-sm text-slate-600 whitespace-nowrap">{member.dateAdded}</td>
                      if (key === "teams") return <td key="teams" className="px-4 py-3.5 text-sm text-slate-600">{(member.teams || []).join(", ")}</td>
                      if (key === "email") return <td key="email" className="px-4 py-3.5 text-sm text-slate-600">{member.email}</td>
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
                        />
                      </td>
                    )}
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
