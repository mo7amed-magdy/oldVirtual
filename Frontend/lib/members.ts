import type { Invite, Member, MemberEntryAction, MemberManageTab } from "@/types/people/members"

export function readSessionJsonArray<T>(key: string): T[] {
  if (typeof window === "undefined") return []
  try {
    const raw = sessionStorage.getItem(key)
    if (!raw) return []
    const parsed = JSON.parse(raw) as unknown
    return Array.isArray(parsed) ? (parsed as T[]) : []
  } catch {
    return []
  }
}

export function writeSessionJson(key: string, value: unknown): void {
  if (typeof window === "undefined") return
  try {
    sessionStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* quota or private mode */
  }
}

/** Server rows win; same-id rows are shallow-merged so revisits stay smooth. */
export function mergeMemberLists(previous: Member[], incoming: Member[]): Member[] {
  const prevById = new Map(previous.map((m) => [m.id, m]))
  return incoming.map((m) => {
    const prev = prevById.get(m.id)
    return prev ? { ...prev, ...m } : m
  })
}

export function mergeInviteLists(previous: Invite[], incoming: Invite[]): Invite[] {
  const prevById = new Map(previous.map((i) => [i.id, i]))
  return incoming.map((i) => {
    const prev = prevById.get(i.id)
    return prev ? { ...prev, ...i } : i
  })
}

export function weeklyLimitInputFromStored(raw: string | undefined): string {
  const v = (raw ?? "").trim()
  if (!v || /^no\s/i.test(v)) return ""
  const n = Number(v.replace(/[^\d.]/g, ""))
  return Number.isFinite(n) ? String(n) : ""
}

export function weeklyLimitPayloadFromInput(input: string): string {
  const t = input.trim()
  if (!t) return "No limit"
  const n = Number(t)
  if (Number.isFinite(n) && n >= 0) return String(n)
  return t
}

export function inviteWeeklyLimitPayloadFromInput(input: string): string {
  const t = input.trim()
  if (!t) return "No weekly limit"
  const n = Number(t)
  if (Number.isFinite(n) && n >= 0) return String(n)
  return t
}

export function splitMemberDisplayName(full: string): { firstName: string; lastName: string } {
  const t = full.trim()
  const i = t.indexOf(" ")
  if (i === -1) return { firstName: t, lastName: "" }
  return { firstName: t.slice(0, i), lastName: t.slice(i + 1).trim() }
}

export function joinMemberName(first: string, last: string): string {
  return [first.trim(), last.trim()].filter(Boolean).join(" ").trim()
}

export function parseUsdHrPayment(payment: string): string {
  const m = /^\$([\d.]+)\/hr$/.exec(payment.trim())
  return m?.[1] ?? ""
}

export function memberEntryToTab(entry: MemberEntryAction): MemberManageTab {
  if (entry === "edit-info") return "info"
  if (entry === "edit-role") return "roles"
  if (entry === "edit-payment") return "payBill"
  if (entry === "edit-limits") return "workLimits"
  return "settings"
}
