"use client"

import { useMemo, type Dispatch, type SetStateAction } from "react"
import { motion } from "framer-motion"
import { ChevronUp } from "lucide-react"
import { cn } from "@/lib/utils"
import type { Member, MemberPatchBody } from "./types"
import { Avatar, MemberStatusBadge, StatusDot } from "./ui-primitives"
import { MemberRowMenu } from "./member-row-menu"


export function MembersTab({
  members,
  onRemoveMember,
  onPatchMember,
  onNavigate,
  enabledCols,
  selected,
  setSelected,
  search,
}: {
  members: Member[]
  onRemoveMember: (id: string) => void | Promise<void>
  onPatchMember: (id: string, body: MemberPatchBody) => Promise<Member | undefined>
  onNavigate?: (id: string) => void
  enabledCols: Set<string>
  selected: Set<string>
  setSelected: Dispatch<SetStateAction<Set<string>>>
  search: string
}) {
  const filtered = useMemo(() => members.filter(m => m.name.toLowerCase().includes(search.toLowerCase()) || m.email.toLowerCase().includes(search.toLowerCase())), [members, search])
  const allSelected = filtered.length > 0 && filtered.every(m => selected.has(m.id))

  function toggleAll() {
    if (allSelected) setSelected(new Set())
    else setSelected(new Set(filtered.map(m => m.id)))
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
                <th className="px-5 py-3 w-10">
                  <input type="checkbox" checked={allSelected} onChange={toggleAll} className="w-4 h-4 rounded border-slate-300 accent-blue-500 cursor-pointer" />
                </th>
                <th className="text-left px-4 py-3">
                  <div className="flex items-center gap-1 text-sm font-semibold text-slate-700">Member <ChevronUp className="w-3.5 h-3.5 text-slate-400" /></div>
                </th>
                {enabledCols.has("status") && <th className="text-left px-4 py-3 text-sm font-semibold text-slate-700">Status</th>}
                {enabledCols.has("role") && <th className="text-left px-4 py-3 text-sm font-semibold text-slate-700">Role</th>}
                {enabledCols.has("projects") && <th className="text-left px-4 py-3 text-sm font-semibold text-slate-700">Projects</th>}
                {enabledCols.has("payment") && <th className="text-left px-4 py-3 text-sm font-semibold text-slate-700">Payment</th>}
                {enabledCols.has("limits") && <th className="text-left px-4 py-3 text-sm font-semibold text-slate-700">Limits</th>}
                {enabledCols.has("tracking_status") && <th className="text-left px-4 py-3 text-sm font-semibold text-slate-700 whitespace-nowrap">Time tracking status</th>}
                {enabledCols.has("date_added") && <th className="text-left px-4 py-3 text-sm font-semibold text-slate-700 whitespace-nowrap">Date added</th>}
                <th className="w-10 px-4" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filtered.map((member, i) => (
                <motion.tr key={member.id} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
                  className={cn("group hover:bg-slate-50/80 transition-colors", selected.has(member.id) && "bg-blue-50/40")}>
                  <td className="px-5 py-3.5">
                    <input type="checkbox" checked={selected.has(member.id)} onChange={() => toggleOne(member.id)} className="w-4 h-4 rounded border-slate-300 accent-blue-500 cursor-pointer" />
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-3">
                      <Avatar initials={member.avatar} color={member.avatarColor} />
                      <div>
                        <p className="text-sm font-semibold text-slate-700">{member.name}</p>
                        <p className="text-xs text-slate-400">{member.email}</p>
                      </div>
                    </div>
                  </td>
                  {enabledCols.has("status") && <td className="px-4 py-3.5"><MemberStatusBadge status={member.status} /></td>}
                  {enabledCols.has("role") && <td className="px-4 py-3.5 text-sm text-slate-600">{member.role}</td>}
                  {enabledCols.has("projects") && <td className="px-4 py-3.5 text-sm text-slate-600">{member.projects}</td>}
                  {enabledCols.has("payment") && <td className="px-4 py-3.5 text-sm text-slate-600">{member.payment}</td>}
                  {enabledCols.has("limits") && <td className="px-4 py-3.5 text-sm text-slate-600">{member.limits}</td>}
                  {enabledCols.has("tracking_status") && <td className="px-4 py-3.5"><StatusDot status={member.trackingStatus} /></td>}
                  {enabledCols.has("date_added") && <td className="px-4 py-3.5 text-sm text-slate-600 whitespace-nowrap">{member.dateAdded}</td>}
                  <td className="px-4 py-3.5">
                    <MemberRowMenu
                      member={member}
                      onPatchMember={onPatchMember}
                      onRemoveMember={onRemoveMember}
                      onNavigate={onNavigate}
                    />
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}