"use client"

import { useState } from "react"
import { MoreHorizontal } from "lucide-react"
import { cn } from "@/lib/utils"
import { MEMBER_ENTRY_ITEMS } from "../config/entry-menu-items"
import type { Member, MemberEntryAction, MemberPatchBody } from "@/types/people/members"
import { MemberManageModal } from "../modals/member-manage"
import { memberEntryToTab } from "@/lib/members"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/Desktop-APP/ui/dropdown-menu"

export function MemberRowMenu({
  member,
  onPatchMember,
  onRemoveMember,
  onNavigate,
  allowedEntries,
  contextRequest, // Unused but kept for API compatibility if needed
  isDark = false,
}: {
  member: Member
  onPatchMember: (id: string, body: MemberPatchBody) => Promise<Member | undefined>
  onRemoveMember: (id: string) => void | Promise<void>
  onNavigate?: (id: string) => void
  allowedEntries?: MemberEntryAction[]
  contextRequest?: { x: number; y: number; nonce: number } | null
  isDark?: boolean
}) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [manageOpen, setManageOpen] = useState(false)
  const [openEntry, setOpenEntry] = useState<MemberEntryAction>("edit-info")

  const entrySet = new Set(allowedEntries && allowedEntries.length > 0 ? allowedEntries : MEMBER_ENTRY_ITEMS.map((i) => i.id))
  const visibleEntries = MEMBER_ENTRY_ITEMS.filter((i) => entrySet.has(i.id))
  const allowedTabs = [...new Set(visibleEntries.map((i) => memberEntryToTab(i.id)))]
  const canOpen = visibleEntries.length > 0

  return (
    <div className="relative">
      {canOpen ? (
        <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
              }}
              className={cn("inline-flex h-7 w-7 items-center justify-center rounded-md transition-colors data-[state=open]:opacity-100", isDark ? "text-[#bccbb9] hover:text-[#dce1fb] hover:bg-[#2e3447]" : "text-slate-500 hover:text-slate-700 hover:bg-slate-100")}
              title="Row actions"
            >
              <MoreHorizontal className="h-4 w-4" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className={cn("w-60 rounded-xl border py-1 shadow-lg", isDark ? "border-[#3d4a3d]/40 bg-[#191f31]" : "border-slate-100 bg-white")}
          >
            {visibleEntries.map((item) => (
              <DropdownMenuItem
                key={item.id}
                onClick={(e) => {
                  e.stopPropagation()
                  setMenuOpen(false)
                  setOpenEntry(item.id)
                  setManageOpen(true)
                }}
                className={cn(
                  "flex items-center gap-2.5 px-3 py-2 text-xs transition-colors cursor-pointer rounded-none",
                  item.danger
                    ? isDark ? "text-red-400 focus:bg-red-400/10 focus:text-red-400" : "text-red-500 focus:bg-red-50 focus:text-red-500"
                    : isDark ? "text-[#dce1fb] focus:bg-[#2e3447] focus:text-[#dce1fb]" : "text-slate-600 focus:bg-slate-50 focus:text-slate-600"
                )}
              >
                {item.icon}
                {item.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      ) : (
        <span className="inline-flex h-7 w-7" />
      )}

      <MemberManageModal
        open={manageOpen}
        openEntry={openEntry}
        member={member}
        onClose={() => setManageOpen(false)}
        onPatchMember={onPatchMember}
        onRemoveMember={onRemoveMember}
        onNavigate={onNavigate}
        allowedTabs={allowedTabs}
        canSave={canOpen}
      />
    </div>
  )
}
