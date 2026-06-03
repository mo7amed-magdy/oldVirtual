"use client"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { type OnlineMember, type UserStatus, memberInitials } from "./data"

interface MemberDialogProps {
  member: OnlineMember | null
  onClose: () => void
}

const statusColor: Record<UserStatus, string> = {
  Working: "bg-emerald-500",
  Idle: "bg-amber-500",
  Offline: "bg-slate-400",
}

export function MemberDialog({ member, onClose }: MemberDialogProps) {
  return (
    <Dialog
      open={member !== null}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <DialogContent className="max-h-[min(90vh,32rem)] overflow-y-auto sm:max-w-md">
        {member ? (
          <>
            <DialogHeader>
              <div className="flex items-center gap-3 pr-8">
                <div className="relative shrink-0">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-slate-200 to-slate-300 text-sm font-semibold text-slate-600">
                    {memberInitials(member.name)}
                  </div>
                  <span
                    className={`absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-white ${statusColor[member.status]}`}
                  />
                </div>
                <div className="min-w-0 text-left">
                  <DialogTitle className="text-left">
                    {member.name}
                  </DialogTitle>
                  <DialogDescription className="text-left">
                    {member.status} · {member.lastActive}
                    {member.project
                      ? ` · ${member.project}`
                      : ""}
                  </DialogDescription>
                </div>
              </div>
            </DialogHeader>

            <div className="border-t border-slate-100 pt-4">
              <h4 className="text-sm font-semibold text-slate-800">
                Recent Activity
              </h4>
              <ul className="mt-3 space-y-2">
                {member.recentActivity.map((item) => (
                  <li
                    key={item.id}
                    className="rounded-lg border border-slate-100 bg-slate-50/90 px-3 py-2.5"
                  >
                    <p className="text-sm font-medium text-slate-800">
                      {item.summary}
                    </p>
                    <p className="text-xs text-slate-500">{item.meta}</p>
                    <p className="mt-1 text-xs text-slate-400">{item.time}</p>
                  </li>
                ))}
              </ul>
            </div>
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  )
}
