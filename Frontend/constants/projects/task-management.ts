export const MEMBERS = [
  { id: "m1", name: "Sarah Johnson", avatar: "SJ", color: "#6366f1" },
  { id: "m2", name: "Mike Chen", avatar: "MC", color: "#22c55e" },
  { id: "m3", name: "Emily Davis", avatar: "ED", color: "#f59e0b" },
  { id: "m4", name: "James Wilson", avatar: "JW", color: "#ec4899" },
  { id: "m5", name: "Lisa Wang", avatar: "LW", color: "#14b8a6" },
] as const

export const PRIORITY_LABELS = {
  low: { label: "Low", color: "text-slate-500", dot: "bg-slate-400" },
  medium: { label: "Medium", color: "text-amber-500", dot: "bg-amber-400" },
  high: { label: "High", color: "text-orange-500", dot: "bg-orange-400" },
  urgent: { label: "Urgent", color: "text-red-500", dot: "bg-red-400" },
} as const

export const BOARD_COLUMNS = ["todo", "in_progress", "review", "blocked", "done"] as const
export type TaskStatus = typeof BOARD_COLUMNS[number]
