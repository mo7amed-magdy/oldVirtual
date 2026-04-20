"use client"

import { useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { ChevronDown } from "lucide-react"
import { cn } from "@/lib/utils"
import { PORTAL_DROPDOWN_BACKDROP_Z, PORTAL_DROPDOWN_MENU_Z } from "@/constants/people/members"
import { MEMBER_ENTRY_ITEMS } from "../shared/entry-menu-items"
import type { Member, MemberEntryAction, MemberPatchBody } from "@/types/people/members"
import { MemberManageModal } from "../modals/member-manage"

export function MemberRowMenu({
  member,
  onPatchMember,
  onRemoveMember,
  onNavigate,
}: {
  member: Member
  onPatchMember: (id: string, body: MemberPatchBody) => Promise<Member | undefined>
  onRemoveMember: (id: string) => void | Promise<void>
  onNavigate?: (id: string) => void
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
        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-600 shadow-sm transition-colors hover:bg-slate-50 group-hover:border-slate-300"
      >
        Actions
        <ChevronDown className="h-3.5 w-3.5 text-slate-500" />
      </button>
      {menuOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <>
            <div className={cn("fixed inset-0", PORTAL_DROPDOWN_BACKDROP_Z)} aria-hidden onClick={() => setMenuOpen(false)} />
            <div
              role="menu"
              className={cn("fixed rounded-xl border border-slate-100 bg-white py-1 shadow-lg", PORTAL_DROPDOWN_MENU_Z)}
              style={{ top: menuPos.top, left: menuPos.left, width: menuPos.width }}
            >
              {MEMBER_ENTRY_ITEMS.map((item) => (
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
                    "flex w-full items-center gap-2.5 px-3 py-2 text-left text-xs transition-colors hover:bg-slate-50",
                    item.danger ? "text-red-500 hover:bg-red-50" : "text-slate-600",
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
      />
    </div>
  )
}
