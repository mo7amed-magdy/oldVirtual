export const recentActivity = [
  { name: "Sarah Johnson", project: "Frontend Architecture", time: "2h 45m", status: "active" },
  { name: "Mike Chen", project: "API Development", time: "3h 12m", status: "active" },
  { name: "Emily Davis", project: "UI/UX Design", time: "1h 30m", status: "idle" },
  { name: "Alex Thompson", project: "Backend Services", time: "4h 05m", status: "active" },
  { name: "Lisa Wang", project: "Mobile App", time: "2h 15m", status: "offline" },
]

export const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      duration: 0.5,
      staggerChildren: 0.1,
    },
  },
}

export const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
}
