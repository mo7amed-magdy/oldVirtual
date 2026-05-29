"use client"

import { MembersPage, MemberTreePage, TeamsPage } from "@/components/people"
import type { PageChunkProps } from "../types"

export default function PeopleChunk({ pageId, onNavigate }: PageChunkProps) {
  switch (pageId) {
    case "people-members":
      return <MembersPage onNavigate={onNavigate} />
    case "people-members-tree":
      return <MemberTreePage />
    case "people-teams":
      return <TeamsPage />
    default:
      return <MembersPage onNavigate={onNavigate} />
  }
}
