export const PROJECTS_LIST = [
  "Frontend Architecture", "API Development", "UI/UX Design System", 
  "Mobile App", "Backend Services", "Data Pipeline"
] as const

export const ROLES = ["Admin", "Manager", "User", "Viewer"] as const
export type MemberRole = typeof ROLES[number]
