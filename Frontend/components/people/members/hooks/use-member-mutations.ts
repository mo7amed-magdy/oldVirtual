"use client"

import type { AddMembersSubmission, Invite, InvitePatchBody, Member, MemberPatchBody } from "@/types/people/members"
import {
  createInvitesBulk,
  deleteInvite,
  deleteMember,
  getInvites,
  preprovisionMember,
  updateInvite,
  updateMember,
  updateMemberProfile,
  type MemberProfilePayload,
} from "@/lib/api"

interface UseMemberMutationsProps {
  user: any
  setMembers: (value: Member[] | ((prev: Member[]) => Member[])) => void
  setInvites: (value: Invite[] | ((prev: Invite[]) => Invite[])) => void
  canManageAllMembers: boolean
  canManageTreeMembers: boolean
  treeMemberIds: Set<string>
  members: Member[]
}

export function useMemberMutations({
  user,
  setMembers,
  setInvites,
  canManageAllMembers,
  canManageTreeMembers,
  treeMemberIds,
  members,
}: UseMemberMutationsProps) {

  async function handleAddMembers(payload: AddMembersSubmission) {
    if (payload.mode === "invites") {
      const created = await createInvitesBulk(
        payload.rows.map((row) => ({ email: row.email, payRate: Number(row.payRate || 0) || undefined })),
        payload.role as any,
        payload.projects,
        { appOrigin: typeof window !== "undefined" ? window.location.origin : undefined, createdByUid: user?.uid },
      )
      if (created.length) {
        setInvites((prev) => [...created, ...prev])
      }
    } else {
      const row = payload.rows[0]
      if (!row?.name || !row?.email) return
      const result = await preprovisionMember({
        name: row.name,
        email: row.email,
        role: payload.role,
        projects: payload.projects,
        payRate: Number(row.payRate || 0) || undefined,
        sendWelcomeEmail: payload.sendWelcomeEmail,
        createdByUid: user?.uid,
      })
      if (typeof window !== "undefined" && result.tempPassword) {
        window.alert(
          `Pre-provisioned sign-in (copy for the user until email is configured):\n\nEmail: ${row.email}\nPassword: ${result.tempPassword}\n\nThey will choose a new password after first sign-in.`,
        )
      }
      const nextInvites = await getInvites()
      setInvites(nextInvites)
    }
  }

  async function handlePatchMember(id: string, body: MemberPatchBody) {
    const canPatch = canManageAllMembers || (canManageTreeMembers && treeMemberIds.has(id))
    if (!canPatch) {
      console.error("[MembersPage] Permission denied: cannot edit member outside your tree")
      return Promise.reject(new Error("Permission denied"))
    }

    const updated = (await updateMember(id, body as any, "desktop-members")) as Member
    setMembers((prev) => prev.map((m) => (m.id === id ? { ...m, ...updated } : m)))
    return updated
  }

  async function handleSaveProfile(id: string, payload: MemberProfilePayload) {
    const canPatch = canManageAllMembers || (canManageTreeMembers && treeMemberIds.has(id))
    if (!canPatch) {
      console.error("[MembersPage] Permission denied: cannot edit member outside your tree")
      return Promise.reject(new Error("Permission denied"))
    }

    const { member: updated } = await updateMemberProfile(id, payload, "desktop-members")
    setMembers((prev) => prev.map((m) => (m.id === id ? { ...m, ...updated } : m)))
    return updated
  }

  async function handleRemoveMember(id: string) {
    const member = members.find((m) => m.id === id)
    if (!member) return

    const canRemove = canManageAllMembers || (canManageTreeMembers && treeMemberIds.has(id))
    if (!canRemove) {
      console.error("[MembersPage] Permission denied: cannot remove member outside your tree")
      return
    }

    await deleteMember(id)
    setMembers((prev) => prev.filter((m) => m.id !== id))
  }

  async function handlePatchInvite(id: string, body: InvitePatchBody) {
    const updated = (await updateInvite(id, body as any, "desktop-members")) as Invite
    setInvites((prev) => prev.map((i) => (i.id === id ? { ...i, ...updated } : i)))
  }

  async function handleRemoveInvite(id: string) {
    await deleteInvite(id)
    setInvites((prev) => prev.filter((i) => i.id !== id))
  }

  async function handleRemoveMembers(ids: string[]) {
    const allowedIds = ids.filter((id) =>
      canManageAllMembers || (canManageTreeMembers && treeMemberIds.has(id))
    )

    if (allowedIds.length === 0) {
      console.error("[MembersPage] Permission denied: cannot remove any selected members outside your tree")
      return
    }

    if (allowedIds.length < ids.length) {
      console.warn(`[MembersPage] Removed ${ids.length - allowedIds.length} members from batch (permission denied)`)
    }

    await Promise.all(allowedIds.map((id) => deleteMember(id)))
    setMembers((prev) => prev.filter((m) => !allowedIds.includes(m.id)))
  }

  return {
    handleAddMembers,
    handlePatchMember,
    handleSaveProfile,
    handleRemoveMember,
    handlePatchInvite,
    handleRemoveInvite,
    handleRemoveMembers,
  }
}
