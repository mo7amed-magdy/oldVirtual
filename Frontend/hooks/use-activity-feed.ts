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

  const reload = useCallback(async () => {
    if (!isLoggedIn) return
    setLoading(true)
    setError(null)
    try {
      const result = await fetchActivityFeed<T>(type, memberId === "all" ? undefined : memberId)
      if (!result) {
        setData(null)
        setMembers([])
        return
      }
      setData(result.data)
      setMembers(result.members)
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
    const onPing = () => void reload()
    window.addEventListener("vt-presence-ping", onPing)
    window.addEventListener("vt-activity-ping", onPing)
    return () => {
      window.removeEventListener("vt-presence-ping", onPing)
      window.removeEventListener("vt-activity-ping", onPing)
    }
  }, [reload])

  return { data, members, loading, error, reload }
}
