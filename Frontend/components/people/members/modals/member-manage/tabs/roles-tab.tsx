"use client"

import { Info } from "lucide-react"
import { ALL_MEMBER_ROLES } from "@/constants/people/members"
import { SimpleSelect } from "../../../primitives"
import type { Member, MemberRole } from "@/types/people/members"
import type { TabProps } from "../types"

export function RolesTab({ member, state, setState }: TabProps) {
  return (
    <div className="space-y-6">
      <div>
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Role <span className="text-red-500">*</span>
          </label>
          <button type="button" className="text-xs font-medium text-blue-600 hover:underline">
            Learn more
          </button>
        </div>
        <SimpleSelect
          value={state.role}
          onChange={(v) => setState(s => ({ ...s, role: v as MemberRole }))}
          options={ALL_MEMBER_ROLES.filter(r => r !== "User")}
          portalToBody
        />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div>
          <div className="mb-2 flex items-center gap-1 text-sm font-semibold text-slate-800">
            Projects
            <Info className="h-3.5 w-3.5 text-slate-400" />
          </div>
          <p className="mb-1 text-xs text-slate-500">Able to track time on these projects</p>
          <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-600">
            {member.projects === 0 ? "No projects assigned" : `${member.projects} project(s)`}
          </div>
        </div>
        <div>
          <div className="mb-2 flex items-center gap-1 text-sm font-semibold text-slate-800">
            Teams
            <Info className="h-3.5 w-3.5 text-slate-400" />
          </div>
          <p className="mb-1 text-xs text-slate-500">Member in these teams</p>
          <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-600">
            {(member.teamNames?.length ?? 0) === 0 ? "None" : member.teamNames!.join(", ")}
          </div>
        </div>
      </div>
    </div>
  )
}
