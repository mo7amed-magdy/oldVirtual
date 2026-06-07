"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { useActivityFeedContext, type ActivityMemberOption } from "@/components/activity/activity-feed-context"
import { fetchActivityFeed, type ActivityFeedQuery } from "@/lib/api/activity"
import { useAuth } from "@/components/providers/auth-context"
import { ACTIVITY_FEED_DASHBOARD_CACHE_MS } from "@/lib/config/firestore-throttle"

export type { ActivityMemberOption }

/** Role-scoped activity feed with shared cache (screenshots / apps / urls). */
export function useActivityFeed<T>(type: "screenshots" | "apps" | "urls", options?: { day?: string }) {
  const feedDay = options?.day
  const { isLoggedIn, memberId: viewerMemberId } = useAuth()
  const {
    buildQuery,
    getCacheKey,
    readCache,
    writeCache,
    deleteCache,
    scopeLoading,
    selectedMemberId,
    projectScopeOnly,
    isActivityPageActive,
  } = useActivityFeedContext()

  const resolveQuery = useCallback((): ActivityFeedQuery => {
    const base = buildQuery(type)
    if (!isActivityPageActive && viewerMemberId) {
      return { ...base, memberId: viewerMemberId, day: feedDay }
    }
    return { ...base, day: feedDay }
  }, [buildQuery, feedDay, isActivityPageActive, type, viewerMemberId])

  const effectiveMemberId =
    !isActivityPageActive && viewerMemberId ? viewerMemberId : selectedMemberId
  const queryKey = `${type}:${effectiveMemberId}:${projectScopeOnly ? "1" : "0"}:${feedDay ?? "all"}:${isActivityPageActive ? "activity" : "dash"}`
  const cacheKey = getCacheKey(resolveQuery())

  const [data, setData] = useState<T | null>(null)
  const [members, setMembers] = useState<ActivityMemberOption[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [disabledReason, setDisabledReason] = useState<string | null>(null)
  const hasLoadedRef = useRef(false)
  const fetchGenRef = useRef(0)

  const reload = useCallback(
    async (options?: { silent?: boolean }) => {
      if (!isLoggedIn || scopeLoading) return
      const silent = options?.silent === true
      const query = resolveQuery()
      const key = getCacheKey(query)
      const cached = readCache(key)
      const cacheFresh =
        cached &&
        Date.now() - cached.fetchedAt < ACTIVITY_FEED_DASHBOARD_CACHE_MS
      if (cached && (silent || (!isActivityPageActive && cacheFresh))) {
        setData(cached.data as T)
        setMembers(cached.members)
        setDisabledReason(cached.disabledReason)
        hasLoadedRef.current = true
        setLoading(false)
        return
      }
      if (!silent || !hasLoadedRef.current) setLoading(true)
      setError(null)
      const gen = ++fetchGenRef.current
      try {
        const result = await fetchActivityFeed<T>(query)
        if (gen !== fetchGenRef.current) return
        if (!result) {
          setData(null)
          setMembers([])
          setDisabledReason(null)
          setError("Could not load activity data. Check that the backend is running on port 5712.")
          return
        }
        writeCache(key, {
          data: result.data,
          members: result.members,
          disabledReason: result.disabledReason ?? null,
          fetchedAt: Date.now(),
        })
        setData(result.data)
        setMembers(result.members)
        setDisabledReason(result.disabledReason ?? null)
        hasLoadedRef.current = true
      } catch {
        if (gen !== fetchGenRef.current) return
        setError("Failed to load activity data")
      } finally {
        if (gen === fetchGenRef.current) setLoading(false)
      }
    },
    [
      getCacheKey,
      isActivityPageActive,
      isLoggedIn,
      readCache,
      resolveQuery,
      scopeLoading,
      writeCache,
    ],
  )

  useEffect(() => {
    if (scopeLoading) return
    hasLoadedRef.current = false
    fetchGenRef.current += 1
    void reload()
  }, [queryKey, scopeLoading, reload])

  useEffect(() => {
    const onInvalidate = () => {
      deleteCache(cacheKey)
      void reload({ silent: false })
    }
    window.addEventListener("vt-activity-feed-invalidate", onInvalidate)
    return () => window.removeEventListener("vt-activity-feed-invalidate", onInvalidate)
  }, [cacheKey, deleteCache, reload])

  return { data, members, loading: loading || scopeLoading, error, disabledReason, reload }
}
