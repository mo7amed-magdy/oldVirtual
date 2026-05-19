"use client"

import type { ReactNode } from "react"
import { Ban, Clock, CreditCard, KeyRound, Pencil, Trash2, Users } from "lucide-react"
import type { MemberEntryAction } from "@/types/people/members"

export const MEMBER_ENTRY_ITEMS: {
  id: MemberEntryAction
  label: string
  danger?: boolean
  icon: ReactNode
}[] = [
  { id: "edit-info", label: "Edit info", icon: <Pencil className="h-3.5 w-3.5" /> },
  { id: "edit-role", label: "Edit role and memberships", icon: <Users className="h-3.5 w-3.5" /> },
  { id: "edit-payment", label: "Edit payment details", icon: <CreditCard className="h-3.5 w-3.5" /> },
  { id: "edit-limits", label: "Edit limits", icon: <Clock className="h-3.5 w-3.5" /> },
  { id: "disable-tracking", label: "Disable tracking", icon: <Ban className="h-3.5 w-3.5" /> },
  { id: "reset-password", label: "Reset password", icon: <KeyRound className="h-3.5 w-3.5" /> },
  { id: "remove-member", label: "Remove member", icon: <Trash2 className="h-3.5 w-3.5" />, danger: true },
]

export const INVITE_ENTRY_ITEMS: {
  id: MemberEntryAction
  label: string
  danger?: boolean
  icon: ReactNode
}[] = [
  { id: "edit-info", label: "Edit info", icon: <Pencil className="h-3.5 w-3.5" /> },
  { id: "edit-role", label: "Edit role and memberships", icon: <Users className="h-3.5 w-3.5" /> },
  { id: "edit-payment", label: "Edit payment details", icon: <CreditCard className="h-3.5 w-3.5" /> },
  { id: "edit-limits", label: "Edit limits", icon: <Clock className="h-3.5 w-3.5" /> },
  { id: "disable-tracking", label: "Disable tracking", icon: <Ban className="h-3.5 w-3.5" /> },
  { id: "reset-password", label: "Reset password", icon: <KeyRound className="h-3.5 w-3.5" /> },
  { id: "remove-member", label: "Remove invite", icon: <Trash2 className="h-3.5 w-3.5" />, danger: true },
]
