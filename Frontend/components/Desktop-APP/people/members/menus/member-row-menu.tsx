"use client"

import { useState } from "react"
import { MoreHorizontal } from "lucide-react"
import { cn } from "@/lib/utils"
import { MEMBER_ENTRY_ITEMS } from "../config/entry-menu-items"
import type { Member, MemberEntryAction, MemberPatchBody } from "@/types/people/members"
import { MemberManageModal } from "../modals/member-manage"
import { memberEntryToTab } from "@/lib/members"
import {
  TABLE_ROW_MENU_ITEM_BASE,
  tableRowMenuContentClass,
  tableRowMenuItemClass,
} from "@/components/Desktop-APP/shared/table-row-menu-styles"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/Desktop-APP/ui/dropdown-menu"

export function MemberRowMenu({
  member,
  onPatchMember,
  onSaveProfile,
  onRemoveMember,
  onNavigate,
  allowedEntries,
  contextRequest, // Unused but kept for API compatibility if needed
  isDark = false,
}: {
  member: Member
  onPatchMember: (id: string, body: MemberPatchBody) => Promise<Member | undefined>
  onSaveProfile?: (id: string, payload: import("@/lib/api/members").MemberProfilePayload) => Promise<Member>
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
          <DropdownMenuContent align="end" className={tableRowMenuContentClass(isDark, "w-60")}>
            {visibleEntries.map((item) => (
              <DropdownMenuItem
                key={item.id}
                onClick={(e) => {
                  e.stopPropagation()
                  setMenuOpen(false)
                  setOpenEntry(item.id)
                  setManageOpen(true)
                }}
                className={cn(TABLE_ROW_MENU_ITEM_BASE, tableRowMenuItemClass(item.danger, isDark))}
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
        onSaveProfile={onSaveProfile}
        onRemoveMember={onRemoveMember}
        onNavigate={onNavigate}
        allowedTabs={allowedTabs}
        canSave={canOpen}
      />
    </div>
  )
}
