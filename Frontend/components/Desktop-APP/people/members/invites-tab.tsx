"use client"

import { useMemo, type Dispatch, type SetStateAction } from "react"
import { motion } from "framer-motion"
import { ChevronUp, Mail } from "lucide-react"
import { cn } from "@/lib/utils"
import type { Invite, InvitePatchBody } from "./types"
import { InviteRowActionsMenu } from "./invite-row-actions-menu"


export function InvitesTab({
  invites,
  search,
  selected,
  setSelected,
  onPatchInvite,
  onRemoveInvite,
  onNavigate,
}: {
  invites: Invite[]
  search: string
  selected: Set<string>
  setSelected: Dispatch<SetStateAction<Set<string>>>
  onPatchInvite: (id: string, body: InvitePatchBody) => Promise<void>
  onRemoveInvite: (id: string) => void | Promise<void>
  onNavigate?: (id: string) => void
}) {
  const filtered = useMemo(
    () => invites.filter((i) => i.email.toLowerCase().includes(search.toLowerCase())),
    [invites, search],
  )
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
                  <input
                    type="checkbox"
                    checked={allSelected}
                    onChange={toggleAll}
                    className="h-4 w-4 cursor-pointer rounded border-slate-300 accent-blue-500"
                  />
                </th>
                <th className="px-4 py-3 text-left">
                  <div className="flex items-center gap-1 text-sm font-semibold text-slate-700">
                    Member <ChevronUp className="h-3.5 w-3.5 text-slate-400" />
                  </div>
                </th>
                {["Role", "Teams", "Projects", "Payment", "Weekly limit", "Status"].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-sm font-semibold text-slate-700">
                    {h}
                  </th>
                ))}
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
                      <input
                        type="checkbox"
                        checked={selected.has(invite.id)}
                        onChange={() => toggleOne(invite.id)}
                        className="h-4 w-4 cursor-pointer rounded border-slate-300 accent-blue-500"
                      />
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-100">
                          <Mail className="h-4 w-4 text-blue-400" />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-slate-700">{invite.email}</p>
                          <p className="text-xs text-slate-400">Invite</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-sm text-slate-600">{invite.role}</td>
                    <td className="px-4 py-3.5 text-sm text-slate-600">{invite.teams}</td>
                    <td className="px-4 py-3.5 text-sm text-slate-600">{invite.projects}</td>
                    <td className="px-4 py-3.5 text-sm text-slate-600">{invite.payment}</td>
                    <td className="px-4 py-3.5 text-sm text-slate-600">{invite.weeklyLimit}</td>
                    <td className="px-4 py-3.5">
                      <span
                        className={cn(
                          "rounded-full px-2.5 py-0.5 text-xs font-semibold",
                          invite.status === "Pending" ? "bg-emerald-500 text-white" : "bg-slate-200 text-slate-600",
                        )}
                      >
                        {invite.status}
                      </span>
                    </td>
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