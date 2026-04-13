"use client"

import { useMemo, useState } from "react"
import { motion } from "framer-motion"
import { Users } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/Dashboard-App/ui/dialog"
import { widgetItemMotion } from "../_shared/motion"
import { UserStatusCard, type UserStatus } from "../user-status-card"

type RecentActivityItem = {
  id: string
  summary: string
  meta: string
  time: string
}

type OnlineMember = {
  id: string
  name: string
  status: UserStatus
  lastActive: string
  project: string
  time: string
  recentActivity: RecentActivityItem[]
}

const membersMe: OnlineMember[] = [
  {
    id: "me",
    name: "You",
    status: "Working",
    lastActive: "Now",
    project: "Frontend Architecture",
    time: "2h 15m",
    recentActivity: [
      {
        id: "a1",
        summary: "Focused on dashboard widgets",
        meta: "Frontend Architecture",
        time: "Today · 10:42 AM",
      },
      {
        id: "a2",
        summary: "Reviewed PR: sparkline layout",
        meta: "GitHub",
        time: "Today · 9:15 AM",
      },
      {
        id: "a3",
        summary: "Stand-up notes",
        meta: "Team · 15 min",
        time: "Today · 9:00 AM",
      },
    ],
  },
]

const membersAll: OnlineMember[] = [
  {
    id: "alex-m",
    name: "Alex M.",
    status: "Working",
    lastActive: "Now",
    project: "API Development",
    time: "3h 45m",
    recentActivity: [
      {
        id: "a1",
        summary: "Deployed staging API",
        meta: "API Development",
        time: "Today · 11:02 AM",
      },
      {
        id: "a2",
        summary: "Fixed auth token refresh",
        meta: "Backend · PR #412",
        time: "Today · 9:48 AM",
      },
    ],
  },
  {
    id: "sarah-k",
    name: "Sarah K.",
    status: "Idle",
    lastActive: "5m ago",
    project: "UI/UX Design",
    time: "1h 30m",
    recentActivity: [
      {
        id: "a1",
        summary: "Design review — onboarding",
        meta: "UI/UX Design",
        time: "Today · 8:30 AM",
      },
      {
        id: "a2",
        summary: "Exported Figma handoff",
        meta: "Mobile App",
        time: "Yesterday · 4:12 PM",
      },
    ],
  },
  {
    id: "john-d",
    name: "John D.",
    status: "Offline",
    lastActive: "2h ago",
    project: "Backend",
    time: "",
    recentActivity: [
      {
        id: "a1",
        summary: "Merged database migration",
        meta: "Backend",
        time: "Yesterday · 3:00 PM",
      },
    ],
  },
  {
    id: "emily-r",
    name: "Emily R.",
    status: "Working",
    lastActive: "Now",
    project: "Mobile App",
    time: "4h 12m",
    recentActivity: [
      {
        id: "a1",
        summary: "Push notifications QA",
        meta: "Mobile App",
        time: "Today · 10:20 AM",
      },
      {
        id: "a2",
        summary: "Build #88 succeeded",
        meta: "CI",
        time: "Today · 9:55 AM",
      },
    ],
  },
  {
    id: "mike-w",
    name: "Mike W.",
    status: "Working",
    lastActive: "Now",
    project: "Testing",
    time: "2h 05m",
    recentActivity: [
      {
        id: "a1",
        summary: "Regression suite — billing",
        meta: "Testing",
        time: "Today · 10:05 AM",
      },
    ],
  },
]

function memberInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
}

export function WhosOnlineWidget({ view }: { view: "me" | "all" }) {
  const members = view === "me" ? membersMe : membersAll
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const selectedMember = useMemo(
    () => members.find((m) => m.id === selectedId) ?? null,
    [members, selectedId],
  )

  const onlineCount = members.filter((m) => m.status === "Working").length
  const idleCount = members.filter((m) => m.status === "Idle").length

  const statusColor: Record<UserStatus, string> = {
    Working: "bg-emerald-500",
    Idle: "bg-amber-500",
    Offline: "bg-slate-400",
  }

  return (
    <>
      <motion.div
        variants={widgetItemMotion}
        className="bg-white rounded-xl p-6 shadow-[0_8px_24px_-4px_rgba(0,0,0,0.18),0_4px_8px_-2px_rgba(0,0,0,0.12)] border border-slate-100 col-span-2 flex flex-col"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-cyan-500 flex items-center justify-center">
              <Users className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-800">{"Who's Online"}</h3>
              <p className="text-xs text-slate-500">
                {onlineCount} working, {idleCount} idle
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              Working
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              Idle
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-slate-400" />
              Offline
            </span>
          </div>
        </div>
        <div className="flex-1 flex flex-col items-center justify-center">
          <div className="w-full space-y-1">
            {members.map((member) => (
              <UserStatusCard
                key={member.id}
                id={member.id}
                name={member.name}
                status={member.status}
                lastActive={member.lastActive}
                project={member.project}
                time={member.time}
                onSelect={(id) => setSelectedId(id)}
              />
            ))}
          </div>
        </div>
      </motion.div>

      <Dialog
        open={selectedId !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedId(null)
        }}
      >
        <DialogContent className="max-h-[min(90vh,32rem)] overflow-y-auto sm:max-w-md">
          {selectedMember ? (
            <>
              <DialogHeader>
                <div className="flex items-center gap-3 pr-8">
                  <div className="relative shrink-0">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-linear-to-br from-slate-200 to-slate-300 text-sm font-semibold text-slate-600">
                      {memberInitials(selectedMember.name)}
                    </div>
                    <span
                      className={`absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-white ${statusColor[selectedMember.status]}`}
                    />
                  </div>
                  <div className="min-w-0 text-left">
                    <DialogTitle className="text-left">
                      {selectedMember.name}
                    </DialogTitle>
                    <DialogDescription className="text-left">
                      {selectedMember.status} · {selectedMember.lastActive}
                      {selectedMember.project
                        ? ` · ${selectedMember.project}`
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
                  {selectedMember.recentActivity.map((item) => (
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
    </>
  )
}
