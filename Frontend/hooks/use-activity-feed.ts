"use client"

import { useCallback, useEffect, useState } from "react"
import { fetchActivityFeed } from "@/lib/api/activity"
import { useAuth } from "@/components/Desktop-APP/auth-context"

export interface ActivityMemberOption {
  id: string
  name: string
  initials: string
}

export function useActivityFeed<T>(type: "screenshots" | "apps" | "urls", memberId = "all") {
  const { isLoggedIn } = useAuth()
  const [data, setData] = useState<T | null>(null)
  const [members, setMembers] = useState<ActivityMemberOption[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [disabledReason, setDisabledReason] = useState<string | null>(null)

  const reload = useCallback(async () => {
    if (!isLoggedIn) return
    setLoading(true)
    setError(null)
    try {
      const result = await fetchActivityFeed<T>(type, memberId === "all" ? undefined : memberId)
      if (!result) {
        setData(null)
        setMembers([])
        setDisabledReason(null)
        return
      }
      setData(result.data)
      setMembers(result.members)
      setDisabledReason(result.disabledReason ?? null)
    } catch {
      setError("Failed to load activity data")
    } finally {
      setLoading(false)
    }
  }, [isLoggedIn, type, memberId])

  useEffect(() => {
    void reload()
  }, [reload])

  useEffect(() => {
    const onActivityPing = () => void reload()
    window.addEventListener("vt-activity-ping", onActivityPing)
    return () => {
      window.removeEventListener("vt-activity-ping", onActivityPing)
    }
  }, [reload])

  return { data, members, loading, error, disabledReason, reload }
}
