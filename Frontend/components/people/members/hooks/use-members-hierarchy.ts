"use client"

import { useState, useEffect } from "react"
import { getConnectedMembers, getVisibleMembersForClient } from "@/lib/api"
import { readCache } from "@/components/people/shared/hooks/list-cache-registry"
import type { ConnectedMembers, VisibleMembersForClient } from "@/lib/api"

interface UseMembersHierarchyProps {
  canSeeAllMembers: boolean
  currentMemberId: string | undefined
  isViewer: boolean
}

export function useMembersHierarchy({
  canSeeAllMembers,
  currentMemberId,
  isViewer,
}: UseMembersHierarchyProps) {
  const [treeMemberIds, setTreeMemberIds] = useState<Set<string>>(new Set())

  useEffect(() => {
    if (canSeeAllMembers) {
      setTreeMemberIds(new Set())
      return
    }
    if (!currentMemberId) return

    let cancelled = false

    if (isViewer) {
      const cached = readCache<VisibleMembersForClient>(`hierarchy-client-${currentMemberId}`)
      if (cached) {
        setTreeMemberIds(new Set(cached.all_visible))
        return
      }

      getVisibleMembersForClient(currentMemberId)
        .then((result) => {
          if (cancelled) return
          setTreeMemberIds(new Set(result.all_visible))
        })
        .catch((err) => {
          if (cancelled) return
          console.error("[MembersPage] Failed to fetch visible members for client:", err)
          setTreeMemberIds(new Set([currentMemberId]))
        })
    } else {
      const cached = readCache<ConnectedMembers>(`hierarchy-manager-${currentMemberId}`)
      if (cached) {
        setTreeMemberIds(new Set(cached.members))
        return
      }

      getConnectedMembers(currentMemberId)
        .then((result) => {
          if (cancelled) return
          setTreeMemberIds(new Set(result.members))
        })
        .catch((err) => {
          if (cancelled) return
          console.error("[MembersPage] Failed to fetch connected members:", err)
          setTreeMemberIds(new Set([currentMemberId]))
        })
    }
    return () => {
      cancelled = true
    }
  }, [currentMemberId, canSeeAllMembers, isViewer])

  return treeMemberIds
}
