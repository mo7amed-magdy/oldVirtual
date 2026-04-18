import { ROLE_TYPES } from "./index"

export const ROLE_COLS = ROLE_TYPES

export const TEAM_PERMS: { label: string; checked: boolean; notifyToggle: boolean; sub?: { label: string; toggle: boolean } }[] = [
  { label: "Approve timesheets",                          checked: true,  notifyToggle: false },
  { label: "Approve time off requests",                   checked: true,  notifyToggle: false },
  { label: "Approve & deny manual time requests",         checked: true,  notifyToggle: true  },
  { label: "Add & edit time off requests",                checked: true,  notifyToggle: false },
  { label: "View & edit schedules",                       checked: true,  notifyToggle: false },
  { label: "View screenshots & activity levels",          checked: true,  notifyToggle: false },
  { label: "View & edit payments",                         checked: false, notifyToggle: false },
  { label: "Manage financials",                           checked: false, notifyToggle: false },
]

export const PAGE_SIZE = 5

export const SUBNAV = [
  { k: "role" as const, l: "Role permissions" },
  { k: "team" as const, l: "Team permissions" },
]

export type PermissionsTabKey = "role" | "team"
