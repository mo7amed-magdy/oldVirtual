import { NAV_SECTIONS } from "@/components/layout/nav-sections"

/** Mirrors Backend `ROLE_PRIVILEGE_RANK` in relation-sync.js */
const ROLE_PRIVILEGE_RANK: Record<string, number> = {
  owner: 100,
  superadmin: 90,
  admin: 80,
  supermanager: 70,
  manager: 60,
  employeel2: 50,
  employeel1: 40,
  employeel0: 30,
  employee: 30, // Legacy fallback: bare "Employee" treated as Employee L0
  client: 20,
  viewer: 10,
}

/** Normalize role string for comparisons (lowercase, no spaces). */
export function normalizeMemberRole(role: string): string {
  return role.trim().toLowerCase().replace(/\s+/g, "")
}

/** Pick the highest-privilege role label (same logic as Backend enrichMembersWithRoleNames). */
export function pickHighestPrivilegeRoleName(candidates: string[]): string {
  let bestName = ""
  let bestRank = -1
  for (const candidate of candidates) {
    const trimmed = candidate.trim()
    if (!trimmed) continue
    const key = normalizeMemberRole(trimmed)
    const rank = ROLE_PRIVILEGE_RANK[key] ?? 35
    if (rank > bestRank) {
      bestRank = rank
      bestName = trimmed
    }
  }
  // Normalize legacy bare "Employee" to "Employee L0"
  if (bestName && normalizeMemberRole(bestName) === "employee") {
    bestName = "Employee L0"
  }
  return bestName || "Viewer"
}

/** Resolve primary role from API member payload (`role`, `role_name`, `member_roles`, etc.). */
export function extractRoleFromRecord(input: Record<string, unknown>): string {
  const candidates: string[] = []
  const push = (value: unknown) => {
    if (typeof value === "string" && value.trim()) candidates.push(value.trim())
  }
  push(input.role_name)
  push(input.roleName)
  push(input.role)
  push(input.primary_role)
  push(input.primaryRole)
  if (Array.isArray(input.roles)) {
    for (const row of input.roles) {
      if (typeof row === "string") push(row)
      else if (row && typeof row === "object") {
        const o = row as Record<string, unknown>
        push(o.name)
        push(o.role_name)
        push(o.roleName)
      }
    }
  }
  return pickHighestPrivilegeRoleName(candidates)
}

export function getMemberRoleLabel(
  member: { role?: string; role_name?: string } | null | undefined,
  fallback = "Viewer",
): string {
  if (!member) return fallback
  const fromFields = pickHighestPrivilegeRoleName([
    typeof member.role_name === "string" ? member.role_name : "",
    typeof member.role === "string" ? member.role : "",
  ])
  return fromFields || fallback
}

/** Roles that see the full sidebar (not just Dashboard / People / Activity / Settings). */
export function canAccessAllSidebarTabs(role: string): boolean {
  const rank = ROLE_PRIVILEGE_RANK[normalizeMemberRole(role)] ?? -1
  return rank >= ROLE_PRIVILEGE_RANK.manager
}

/** Default landing page for privileged vs standard users. */
export function isPrivilegedDashboardRole(role: string): boolean {
  const r = normalizeMemberRole(role)
  return canAccessAllSidebarTabs(role) || r === "client"
}

export function defaultNavItemForRole(role: string): "command-center" | "general" {
  return isPrivilegedDashboardRole(role) ? "command-center" : "general"
}

const RESTRICTED_SECTION_IDS = new Set(["dashboard", "people", "activity", "settings"])

function collectPageIdsForSections(sectionIds: Set<string>, restrictDashboardToGeneral: boolean): Set<string> {
  const ids = new Set<string>()
  for (const section of NAV_SECTIONS) {
    if (!sectionIds.has(section.id)) continue
    for (const page of section.pages ?? []) {
      if (restrictDashboardToGeneral && section.id === "dashboard" && page.id !== "general") continue
      ids.add(page.id)
    }
    for (const sub of section.subsections ?? []) {
      for (const item of sub.items) ids.add(item.id)
    }
  }
  return ids
}

let restrictedPageIdsCache: Set<string> | null = null

function getRestrictedPageIds(role: string): Set<string> {
  if (!restrictedPageIdsCache) {
    restrictedPageIdsCache = collectPageIdsForSections(RESTRICTED_SECTION_IDS, true)
    restrictedPageIdsCache.add("profile")
  }
  const ids = new Set(restrictedPageIdsCache)
  const rank = ROLE_PRIVILEGE_RANK[normalizeMemberRole(role)] ?? -1
  if (rank >= ROLE_PRIVILEGE_RANK.employeel0) {
    ids.add("pm-tasks")
  }
  return ids
}

/** Whether the signed-in role may open this nav page id (matches sidebar visibility). */
export function isPageAllowedForRole(pageId: string, role: string): boolean {
  if (canAccessAllSidebarTabs(role)) return true
  return getRestrictedPageIds(role).has(pageId)
}

/** Redirect disallowed deep links to the role default landing page. */
export function coerceNavItemForRole(pageId: string, role: string): string {
  if (isPageAllowedForRole(pageId, role)) return pageId
  return defaultNavItemForRole(role)
}
