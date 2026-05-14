"use client"

import { useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { MoreHorizontal } from "lucide-react"
import { cn } from "@/lib/utils"
import { PORTAL_DROPDOWN_BACKDROP_Z, PORTAL_DROPDOWN_MENU_Z } from "@/constants/people/members"
import { MEMBER_ENTRY_ITEMS } from "../shared/entry-menu-items"
import type { Member, MemberEntryAction, MemberPatchBody } from "@/types/people/members"
import { MemberManageModal } from "../modals/member-manage"
import { memberEntryToTab } from "@/lib/members"

export function MemberRowMenu({
  member,
  onPatchMember,
  onRemoveMember,
  onNavigate,
  allowedEntries,
  contextRequest,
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
  const triggerRef = useRef<HTMLButtonElement | null>(null)
  const [menuPos, setMenuPos] = useState({ top: 0, left: 0, width: 240 })

  function computeMenuPosition(): void {
    const el = triggerRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const w = 240
    setMenuPos({
      top: rect.bottom + 4,
      left: Math.min(Math.max(8, rect.right - w), window.innerWidth - w - 8),
      width: w,
    })
  }

  useEffect(() => {
    if (!menuOpen) return
    const updatePosition = () => computeMenuPosition()
    updatePosition()
    window.addEventListener("resize", updatePosition)
    window.addEventListener("scroll", updatePosition, true)
    return () => {
      window.removeEventListener("resize", updatePosition)
      window.removeEventListener("scroll", updatePosition, true)
    }
  }, [menuOpen])

  const entrySet = new Set(allowedEntries && allowedEntries.length > 0 ? allowedEntries : MEMBER_ENTRY_ITEMS.map((i) => i.id))
  const visibleEntries = MEMBER_ENTRY_ITEMS.filter((i) => entrySet.has(i.id))
  const allowedTabs = [...new Set(visibleEntries.map((i) => memberEntryToTab(i.id)))]
  const canOpen = visibleEntries.length > 0

  useEffect(() => {
    if (!contextRequest || !canOpen) return
    const w = 240
    const safeLeft = Math.min(Math.max(8, contextRequest.x), window.innerWidth - w - 8)
    const safeTop = Math.min(Math.max(8, contextRequest.y), window.innerHeight - 8)
    setMenuPos({ top: safeTop, left: safeLeft, width: w })
    setMenuOpen(true)
  }, [contextRequest, canOpen])

  return (
    <div className="relative">
      {canOpen ? (
        <button
          ref={triggerRef}
          type="button"
          aria-haspopup="menu"
          aria-expanded={menuOpen}
          onClick={(e) => {
            e.stopPropagation()
            if (menuOpen) {
              setMenuOpen(false)
              return
            }
            computeMenuPosition()
            setMenuOpen(true)
          }}
          className={cn("inline-flex h-7 w-7 items-center justify-center rounded-md transition-colors", isDark ? "text-[#bccbb9] hover:text-[#dce1fb]" : "text-slate-500 hover:text-slate-700")}
          title="Row actions"
        >
          <MoreHorizontal className="h-4 w-4" />
        </button>
      ) : (
        <span className="inline-flex h-7 w-7" />
      )}
      {menuOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <>
            <div className={cn("fixed inset-0", PORTAL_DROPDOWN_BACKDROP_Z)} aria-hidden onClick={() => setMenuOpen(false)} />
            <div
              role="menu"
              className={cn("fixed rounded-xl border py-1 shadow-lg", isDark ? "border-[#3d4a3d]/40 bg-[#191f31]" : "border-slate-100 bg-white", PORTAL_DROPDOWN_MENU_Z)}
              style={{ top: menuPos.top, left: menuPos.left, width: menuPos.width }}
            >
              {visibleEntries.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="menuitem"
                  onClick={(e) => {
                    e.stopPropagation()
                    setMenuOpen(false)
                    setOpenEntry(item.id)
                    setManageOpen(true)
                  }}
                  className={cn(
                    "flex w-full items-center gap-2.5 px-3 py-2 text-left text-xs transition-colors",
                    item.danger
                      ? isDark ? "text-red-400 hover:bg-red-400/10" : "text-red-500 hover:bg-red-50"
                      : isDark ? "text-[#dce1fb] hover:bg-[#2e3447]" : "text-slate-600 hover:bg-slate-50",
                  )}
                >
                  {item.icon}
                  {item.label}
                </button>
              ))}
            </div>
          </>,
          document.body,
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
