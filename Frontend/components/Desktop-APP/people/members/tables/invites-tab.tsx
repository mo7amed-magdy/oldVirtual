"use client"

import { useMemo, type Dispatch, type SetStateAction } from "react"
import { motion } from "framer-motion"
import { ChevronUp, ChevronDown, Mail } from "lucide-react"
import { cn } from "@/lib/utils"
import type { Invite, InvitePatchBody } from "@/types/people/members"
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
  const allSelected = filtered.length > 0 && filtered.every((i) => selected.has(i.id))

  function toggleAll() {
    if (allSelected) setSelected(new Set())
    else setSelected(new Set(filtered.map((i) => i.id)))
  }
  function toggleOne(id: string) {
    setSelected((prev) => {
      const s = new Set(prev)
      s.has(id) ? s.delete(id) : s.add(id)
      return s
    })
  }

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto scrollbar-hide" style={{ msOverflowStyle: "none", scrollbarWidth: "none" }}>
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="px-5 py-3 w-10">
                  <Checkbox checked={allSelected} onChange={toggleAll} />
                </th>
                {colOrder.map(key => {
                  const config = colConfig.find(c => c.key === key)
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
                      <button onClick={() => onSort(key)} className="flex items-center gap-1 text-sm font-semibold text-slate-700 hover:text-blue-500 transition-colors">
                        {config.label}
                        {sortCol === key && (sortDir === "asc" ? <ChevronUp className="h-3.5 w-3.5 text-blue-500" /> : <ChevronDown className="h-3.5 w-3.5 text-blue-500" />)}
                      </button>
                    </th>
                  )
                })}
                <th className="w-10 px-4" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-5 py-12 text-center text-sm text-slate-400">
                    No invites found
                  </td>
                </tr>
              ) : (
                filtered.map((invite, i) => (
                  <motion.tr
                    key={invite.id}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.03 }}
                    className={cn("group transition-colors hover:bg-slate-50/80", selected.has(invite.id) && "bg-blue-50/40")}
                  >
                    <td className="px-5 py-3.5">
                      <Checkbox checked={selected.has(invite.id)} onChange={() => toggleOne(invite.id)} />
                    </td>
                    {colOrder.map(key => {
                      if (key === "email") return (
                        <td key="email" className="px-4 py-3.5">
                          <div className="flex items-center gap-3">
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-100">
                              <Mail className="h-4 w-4 text-blue-400" />
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-slate-700">{invite.email}</p>
                              <p className="text-xs text-slate-400">
                                {invite.listKind === "pending_account" ? "Pending account" : "Invite"}
                              </p>
                            </div>
                          </div>
                        </td>
                      )
                      if (key === "role") return <td key="role" className="px-4 py-3.5 text-sm text-slate-600">{invite.role}</td>
                      if (key === "teams") return <td key="teams" className="px-4 py-3.5 text-sm text-slate-600">{invite.teams}</td>
                      if (key === "projects") return <td key="projects" className="px-4 py-3.5 text-sm text-slate-600">{invite.projects}</td>
                      if (key === "payment") return <td key="payment" className="px-4 py-3.5 text-sm text-slate-600">{invite.payment}</td>
                      if (key === "weeklyLimit") return <td key="weeklyLimit" className="px-4 py-3.5 text-sm text-slate-600">{invite.weeklyLimit}</td>
                      if (key === "status") return (
                        <td key="status" className="px-4 py-3.5">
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
                      return null
                    })}
                    <td className="px-4 py-3.5">
                      <InviteRowActionsMenu
                        invite={invite}
                        onPatchInvite={onPatchInvite}
                        onRemoveInvite={onRemoveInvite}
                        onNavigate={onNavigate}
                      />
                    </td>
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
