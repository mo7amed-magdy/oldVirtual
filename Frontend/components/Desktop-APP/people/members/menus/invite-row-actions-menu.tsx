"use client"

import { useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { ChevronDown } from "lucide-react"
import { cn } from "@/lib/utils"
import { PORTAL_DROPDOWN_BACKDROP_Z, PORTAL_DROPDOWN_MENU_Z } from "@/constants/people/members"
import { INVITE_ENTRY_ITEMS } from "../shared/entry-menu-items"
import type { Invite, MemberEntryAction, InvitePatchBody } from "@/types/people/members"
import { InviteManageModal } from "../modals/invite-manage-modal"

export function InviteRowActionsMenu({
  invite,
  onPatchInvite,
  onRemoveInvite,
  onNavigate,
  isDark = false,
}: {
  invite: Invite
  onPatchInvite: (id: string, body: InvitePatchBody) => Promise<void>
  onRemoveInvite: (id: string) => void | Promise<void>
  onNavigate?: (id: string) => void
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

  return (
    <div className="relative">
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
        className={cn("inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-xs font-medium shadow-sm transition-colors", isDark ? "border-[#3d4a3d]/40 bg-[#191f31] text-[#bccbb9] hover:bg-[#2e3447]" : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50")}
      >
        Actions
        <ChevronDown className={cn("h-3.5 w-3.5", isDark ? "text-[#bccbb9]" : "text-slate-500")} />
      </button>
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
              {INVITE_ENTRY_ITEMS.map((item) => (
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

      <InviteManageModal
        open={manageOpen}
        openEntry={openEntry}
        invite={invite}
        onClose={() => setManageOpen(false)}
        onPatchInvite={onPatchInvite}
        onRemoveInvite={onRemoveInvite}
        onNavigate={onNavigate}
      />
    </div>
  )
}
