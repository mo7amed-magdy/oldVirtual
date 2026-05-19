"use client"

import { useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { Check, ChevronDown } from "lucide-react"
import { cn } from "@/lib/utils"
import type { Member } from "@/types/people/members"
import { FieldLabel } from "../../shared/primitives"
import { MemberAvatar } from "../components/member-avatar"

const MEMBER_ROW_HEIGHT_PX = 52
const VISIBLE_MEMBER_ROWS = 4

export function ClientMemberSelector({
  selected,
  onChange,
  members,
}: {
  selected: string
  onChange: (memberId: string) => void
  members: Member[]
}) {
  const [open, setOpen] = useState(false)
  const selectedMember = members.find((m) => m.id === selected)

  return (
    <div className="space-y-2">
      <FieldLabel>Client member</FieldLabel>
      <div className="relative">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className={cn(
            "flex w-full items-center gap-2 rounded-lg border bg-white px-3 py-2 text-left text-sm transition-colors hover:bg-slate-50",
            open ? "border-blue-400 ring-1 ring-blue-400" : "border-slate-200",
          )}
        >
          <span className="h-5 w-0.5 shrink-0 rounded-full bg-blue-400" />
          {selectedMember ? (
            <div className="flex min-w-0 flex-1 items-center gap-2">
              <MemberAvatar member={selectedMember} size="sm" />
              <span className="truncate text-slate-700">{selectedMember.name}</span>
            </div>
          ) : (
            <span className="flex-1 truncate text-slate-500">Select a member</span>
          )}
          <ChevronDown className={cn("h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform", open && "rotate-180")} />
        </button>
        <AnimatePresence>
          {open && (
            <>
              <div className="fixed inset-0 z-35 bg-transparent" onClick={() => setOpen(false)} />
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: -4 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: -4 }}
                transition={{ duration: 0.12 }}
                className="absolute left-0 top-full z-45 mt-1 w-full overflow-hidden rounded-xl border border-slate-100 bg-white py-1 shadow-lg"
              >
                <div
                  className="overflow-y-auto scrollbar-hide [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
                  style={{ maxHeight: MEMBER_ROW_HEIGHT_PX * VISIBLE_MEMBER_ROWS }}
                >
                  {members.map((member) => (
                    <button
                      key={member.id}
                      type="button"
                      onClick={() => {
                        onChange(member.id)
                        setOpen(false)
                      }}
                      className={cn(
                        "flex w-full shrink-0 items-center gap-3 px-3 text-sm transition-colors hover:bg-slate-50",
                        selected === member.id && "bg-blue-500/5",
                      )}
                      style={{ height: MEMBER_ROW_HEIGHT_PX }}
                    >
                      <MemberAvatar member={member} size="sm" />
                      <div className="min-w-0 flex-1 text-left">
                        <div className="truncate text-slate-700">{member.name}</div>
                        <div className="truncate text-xs text-slate-400">{member.email}</div>
                      </div>
                      {selected === member.id && <Check className="h-3.5 w-3.5 shrink-0 text-blue-500" />}
                    </button>
                  ))}
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
