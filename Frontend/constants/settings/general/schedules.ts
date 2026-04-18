export const SUBNAV = [
  { k: "calendartype" as const, l: "Calendar type"  },
  { k: "shiftalerts"  as const, l: "Shift alerts"   },
  { k: "graceperiod"  as const, l: "Grace period"   },
]

export const ALERT_OPTIONS = ["Both", "Management", "User", "No one"] as const
export type AlertOption = typeof ALERT_OPTIONS[number]

export const GRACE_OPTIONS = ["5 min", "10 min", "15 min", "20 min", "30 min"] as const
export type GraceOption = typeof GRACE_OPTIONS[number]

export type ScheduleKey = "calendartype" | "shiftalerts" | "graceperiod"
