"use client"

import { motion } from "framer-motion"
import { Users } from "lucide-react"
import { widgetItemMotion } from "../_shared/motion"
import { UserStatusCard } from "../user-status-card"

export function WhosOnlineWidget({ view }: { view: "me" | "all" }) {
  const members = view === "me"
    ? [
        { id: "me", name: "You", status: "Working" as const, lastActive: "Now", project: "Frontend Architecture", time: "2h 15m" },
      ]
    : [
        { id: "alex-m", name: "Alex M.", status: "Working" as const, lastActive: "Now", project: "API Development", time: "3h 45m" },
        { id: "sarah-k", name: "Sarah K.", status: "Idle" as const, lastActive: "5m ago", project: "UI/UX Design", time: "1h 30m" },
        { id: "john-d", name: "John D.", status: "Offline" as const, lastActive: "2h ago", project: "Backend", time: "" },
        { id: "emily-r", name: "Emily R.", status: "Working" as const, lastActive: "Now", project: "Mobile App", time: "4h 12m" },
        { id: "mike-w", name: "Mike W.", status: "Working" as const, lastActive: "Now", project: "Testing", time: "2h 05m" },
      ]

  const onlineCount = members.filter(m => m.status === "Working").length
  const idleCount = members.filter(m => m.status === "Idle").length

  return (
    <motion.div variants={widgetItemMotion} className="bg-white rounded-xl p-6 shadow-sm border border-slate-100 col-span-2 min-h-[400px] flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-cyan-500 flex items-center justify-center">
            <Users className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-800">{"Who's Online"}</h3>
            <p className="text-xs text-slate-500">{onlineCount} working, {idleCount} idle</p>
          </div>
        </div>
        <div className="flex items-center gap-3 text-xs">
          <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-emerald-500" />Working</span>
          <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-amber-500" />Idle</span>
          <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-slate-400" />Offline</span>
        </div>
      </div>
      <div className="space-y-1 flex-1">
        {members.map(member => (
          <UserStatusCard
            key={member.id}
            id={member.id}
            name={member.name}
            status={member.status}
            lastActive={member.lastActive}
            project={member.project}
            time={member.time}
          />
        ))}
      </div>
    </motion.div>
  )
}
