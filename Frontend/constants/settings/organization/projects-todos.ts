export const MEMBERS = [
  { id: 1, name: "Bella Jeffery",  initials: "BJ", color: "bg-sky-400" },
  { id: 2, name: "Joe Abraham",    initials: "JA", color: "bg-violet-500" },
  { id: 3, name: "Mahmoud Emad",   initials: "ME", color: "bg-sky-400" },
  { id: 4, name: "Mazen Salah",    initials: "MS", color: "bg-sky-400" },
]

export const PROJECTS = [
  "Amina with Amplified", "Bana Properties", "Bella Jeffrey with Phil Special Campaign",
  "Dina with TRACI", "Haneen & Amina with Amplified", "Production Project / Josh",
  "Production with Malak", "Rowan With Andreas", "Sarah with Brandon",
  "Sarah with Jerrod", "Thoraya with Yesenia",
]

export const ROLE_OPTS = ["None", "Viewer", "User", "Manager"]
export type RoleOption = "None" | "Viewer" | "User" | "Manager"

export const BINARY_OPTS = ["Everyone", "Management Only"]
export type BinaryOption = "Everyone" | "Management Only"

export const SUBNAV = [
  { k: "role" as const,     l: "Default project role"  },
  { k: "complete" as const, l: "Complete to-dos"        },
  { k: "manage" as const,   l: "Manage to-dos"          },
]

export type ProjectsTodosTabKey = "role" | "complete" | "manage"

export const PAGE_SIZE = 5
