export type ScheduleKey = "calendartype" | "shiftalerts" | "graceperiod"

export const SCHEDULE_SUBNAV: { k: ScheduleKey; l: string }[] = [
  { k: "calendartype", l: "Calendar type"  },
  { k: "shiftalerts",  l: "Shift alerts"   },
  { k: "graceperiod",  l: "Grace period"   },
] as const
