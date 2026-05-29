"use client"

import { ProfilePage } from "@/components/profile/profile-page"
import type { PageChunkProps } from "../types"

export default function ProfileChunk({ onNavigate }: PageChunkProps) {
  return <ProfilePage onNavigate={onNavigate} />
}
