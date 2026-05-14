"use client"

import { Users } from "lucide-react"
import { cn } from "@/lib/utils"
import { AvatarStack } from "../primitives"
import { TeamRowMenu } from "../menus"
import type { TeamWithRelations } from "../types"

interface TeamsTableProps {
  teams: TeamWithRelations[]
  search: string
  onDelete: (id: string) => void
  onAdd: () => void
  isDark?: boolean
}

export function TeamsTable({ teams, search, onDelete, onAdd, isDark = false }: TeamsTableProps) {
  if (teams.length === 0) {
    return (
      <tr>
        <td colSpan={4} className="px-4 py-8 text-center">
          <div className="flex flex-col items-center gap-2">
            <div className={cn("w-10 h-10 rounded-full flex items-center justify-center", isDark ? "bg-[#191f31]" : "bg-slate-100")}>
              <Users className={cn("w-5 h-5", isDark ? "text-[#3d4a3d]" : "text-slate-300")} />
            </div>
            <p className={cn("text-sm", isDark ? "text-[#bccbb9]" : "text-slate-500")}>
              {search ? `No teams matching "${search}"` : "No teams yet. Create your first team."}
            </p>
            {!search && (
              <button onClick={onAdd} className={cn("text-sm font-medium hover:underline", isDark ? "text-[#4be277]" : "text-blue-500")}>
                + Add team
              </button>
            )}
          </div>
        </td>
      </tr>
    )
  }

  return (
    <>
      {teams.map((team) => (
        <tr
          key={team.id}
          className={cn("transition-colors", isDark ? "hover:bg-[#191f31]/60" : "hover:bg-slate-50")}
        >
          <td className="px-4 py-3">
            <div className="flex items-center gap-3">
              <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center shrink-0", isDark ? "bg-purple-500/20" : "bg-purple-100")}>
                <Users className={cn("w-4 h-4", isDark ? "text-purple-400" : "text-purple-500")} />
              </div>
              <div>
                <p className={cn("text-sm font-medium", isDark ? "text-[#dce1fb]" : "text-slate-700")}>{team.name}</p>
                {team.leads.length > 0 && (
                  <p className={cn("text-xs", isDark ? "text-[#bccbb9]" : "text-slate-400")}>Lead: {team.leads.join(", ")}</p>
                )}
              </div>
            </div>
          </td>
          <td className="px-4 py-3">
            <div className="flex items-center gap-2">
              <AvatarStack members={team.members} isDark={isDark} />
              <span className={cn("text-sm", isDark ? "text-[#bccbb9]" : "text-slate-500")}>
                {team.members.length}
              </span>
            </div>
          </td>
          <td className="px-4 py-3">
            {team.projects.length === 0 ? (
              <span className={cn("text-sm", isDark ? "text-[#3d4a3d]" : "text-slate-400")}>-</span>
            ) : (
              <div className="flex flex-wrap gap-1">
                {team.projects.slice(0, 2).map((p) => (
                  <span
                    key={p.id}
                    className={cn("px-2 py-0.5 rounded text-xs", isDark ? "bg-[#2e3447] text-[#dce1fb]" : "bg-slate-100 text-slate-600")}
                  >
                    {p.name}
                  </span>
                ))}
                {team.projects.length > 2 && (
                  <span className={cn("px-2 py-0.5 rounded text-xs", isDark ? "bg-[#2e3447] text-[#bccbb9]" : "bg-slate-100 text-slate-500")}>
                    +{team.projects.length - 2}
                  </span>
                )}
              </div>
            )}
          </td>
          <td className="px-2 py-3">
            <TeamRowMenu onEdit={() => {}} onDelete={() => onDelete(team.id)} isDark={isDark} />
          </td>
        </tr>
      ))}
    </>
  )
}
