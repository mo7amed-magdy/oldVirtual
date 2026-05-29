import type { Member } from "@/types/people/members"
import type { Client } from "../types"

/** Member access role is Client (set on Members page). */
export function isClientRoleMember(member: Member): boolean {
  const role = (member.role ?? "").toLowerCase().replace(/\s+/g, "")
  return role === "client"
}

/** Client-role members who do not yet have a row in the clients table. */
export function getUnlinkedClientMembers(members: Member[], clients: Client[]): Member[] {
  const linkedMemberIds = new Set(
    clients.map((c) => c.clientMember).filter((id): id is string => Boolean(id)),
  )
  return members.filter((m) => isClientRoleMember(m) && !linkedMemberIds.has(m.id))
}
