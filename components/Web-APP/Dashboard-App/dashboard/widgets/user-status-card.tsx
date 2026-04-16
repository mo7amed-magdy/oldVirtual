//components/dashboard/user-status-card.tsx
"use client"

import { useRouter } from "next/navigation"
import { motion } from "framer-motion"

export type UserStatus = "Working" | "Idle" | "Offline"

interface UserStatusCardProps {
  id: string
  name: string
  status: UserStatus
  lastActive: string
  project?: string
  time?: string
  avatarUrl?: string
  /** When set, called instead of navigating to the member profile */
  onSelect?: (id: string) => void
}

export function UserStatusCard({
  id,
  name,
  status,
  lastActive,
  project,
  time,
  onSelect,
}: UserStatusCardProps) {
  const router = useRouter()

  const statusColor = {
    Working: "bg-emerald-500",
    Idle: "bg-amber-500",
    Offline: "bg-slate-400",
  }

  const statusDotColor = statusColor[status]

  const handleClick = () => {
    if (onSelect) {
      onSelect(id)
      return
    }
    router.push(`/people/members/${id}`)
  }

  const showChevron = !onSelect

  const initials = name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()

  return (
    <motion.button
      onClick={handleClick}
      className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-slate-50 transition-colors text-left group"
      whileHover={{ x: 4 }}
      whileTap={{ scale: 0.98 }}
    >
      <div className="relative flex-shrink-0">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-slate-200 to-slate-300 flex items-center justify-center text-sm font-medium text-slate-600 group-hover:from-slate-300 group-hover:to-slate-400 transition-colors">
          {initials}
        </div>
        <motion.div
          className={`absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-2 border-white ${statusDotColor}`}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 500, damping: 25 }}
        />
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-slate-800 truncate group-hover:text-emerald-600 transition-colors">
          {name}
        </p>
        <p className="text-xs text-slate-500 truncate">
          {status === "Working" ? (project || "Working") : lastActive}
        </p>
      </div>

      {time && status === "Working" && (
        <span className="text-xs font-mono text-slate-500 flex-shrink-0">
          {time}
        </span>
      )}

      {showChevron ? (
        <svg
          className="w-4 h-4 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
        >
          <polyline points="9 18 15 12 9 6" />
        </svg>
      ) : null}
    </motion.button>
  )
}


