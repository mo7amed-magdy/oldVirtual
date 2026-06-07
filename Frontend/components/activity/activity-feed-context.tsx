"use client"

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react"
import { useAuth } from "@/components/providers/auth-context"
import {
  fetchActivityFeed,
  fetchActivityScope,
  type ActivityFeedQuery,
  type ActivityFeedScope,
} from "@/lib/api/activity"
import { ACTIVITY_FEED_PING_DEBOUNCE_MS, ACTIVITY_FEED_POLL_MS } from "@/lib/config/firestore-throttle"

export interface ActivityMemberOption {
  id: string
  name: string
  initials: string
}

type FeedCacheEntry = {
  data: unknown
  members: ActivityMemberOption[]
  disabledReason: string | null
  fetchedAt: number
}

interface ActivityFeedContextValue {
  scope: ActivityFeedScope | null
  canFilterByProject: boolean
  selectedMemberId: string
  setSelectedMemberId: (id: string) => void
  projectScopeOnly: boolean
  setProjectScopeOnly: (value: boolean) => void
  scopeLoading: boolean
  refreshScope: () => Promise<void>
  getCacheKey: (query: ActivityFeedQuery) => string
  readCache: (key: string) => FeedCacheEntry | undefined
  writeCache: (key: string, entry: FeedCacheEntry) => void
  deleteCache: (key: string) => void
  clearAllCache: () => void
  isActivityPageActive: boolean
  setActivityPageActive: (active: boolean) => void
  buildQuery: (type: ActivityFeedQuery["type"]) => ActivityFeedQuery
}

const ActivityFeedContext = createContext<ActivityFeedContextValue | undefined>(undefined)

const POLL_MS = ACTIVITY_FEED_POLL_MS
const PING_DEBOUNCE_MS = ACTIVITY_FEED_PING_DEBOUNCE_MS

function buildCacheKey(viewerId: string, query: ActivityFeedQuery): string {
  const day = query.day ?? "all"
  return `${viewerId}:${query.type}:${query.memberId}:${query.projectScopeOnly ? "projects" : "all"}:${day}`
}

export function useActivityFeedContext() {
  const ctx = useContext(ActivityFeedContext)
  if (!ctx) throw new Error("useActivityFeedContext must be used within ActivityFeedProvider")
  return ctx
}

export function ActivityFeedProvider({ children }: { children: ReactNode }) {
  const { isLoggedIn, memberId: viewerMemberId } = useAuth()
  const [scope, setScope] = useState<ActivityFeedScope | null>(null)
  const [canFilterByProject, setCanFilterByProject] = useState(false)
  const [scopeLoading, setScopeLoading] = useState(true)
  const [selectedMemberId, setSelectedMemberId] = useState("all")
  const [projectScopeOnly, setProjectScopeOnly] = useState(false)
  const [isActivityPageActive, setActivityPageActive] = useState(false)
  const cacheRef = useRef<Map<string, FeedCacheEntry>>(new Map())
  const pingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const refreshScope = useCallback(async () => {
    if (!isLoggedIn || !viewerMemberId) {
      setScope(null)
      setCanFilterByProject(false)
      setScopeLoading(false)
      return
    }
    setScopeLoading(true)
    const next = await fetchActivityScope(projectScopeOnly)
    if (next) {
      setScope(next)
      setCanFilterByProject(next.canFilterByProject)
      setSelectedMemberId((prev) => {
        if (prev === "all" && !next.canSeeAllMembers) return next.defaultMemberId
        if (prev !== "all" && !next.members.some((m) => m.id === prev)) return next.defaultMemberId
        return prev
      })
    }
    setScopeLoading(false)
  }, [isLoggedIn, viewerMemberId, projectScopeOnly])

  useEffect(() => {
    cacheRef.current.clear()
    void refreshScope()
  }, [refreshScope, viewerMemberId])

  useEffect(() => {
    if (!isLoggedIn) {
      cacheRef.current.clear()
      setScope(null)
      setCanFilterByProject(false)
      setSelectedMemberId("all")
      setProjectScopeOnly(false)
    }
  }, [isLoggedIn])

  const clearAllCache = useCallback(() => {
    cacheRef.current.clear()
  }, [])

  useEffect(() => {
    const onPing = () => {
      if (!isActivityPageActive) return
      if (pingTimerRef.current) clearTimeout(pingTimerRef.current)
      pingTimerRef.current = setTimeout(() => {
        cacheRef.current.clear()
        window.dispatchEvent(new Event("vt-activity-feed-invalidate"))
      }, PING_DEBOUNCE_MS)
    }
    window.addEventListener("vt-activity-ping", onPing)
    return () => {
      window.removeEventListener("vt-activity-ping", onPing)
      if (pingTimerRef.current) clearTimeout(pingTimerRef.current)
    }
  }, [isActivityPageActive])

  useEffect(() => {
    if (!isActivityPageActive || !isLoggedIn) return
    const poll = setInterval(() => {
      cacheRef.current.clear()
      window.dispatchEvent(new Event("vt-activity-feed-invalidate"))
    }, POLL_MS)
    return () => clearInterval(poll)
  }, [isActivityPageActive, isLoggedIn])

  const buildQuery = useCallback(
    (type: ActivityFeedQuery["type"]): ActivityFeedQuery => ({
      type,
      memberId: selectedMemberId,
      projectScopeOnly,
    }),
    [selectedMemberId, projectScopeOnly],
  )

  const getCacheKey = useCallback(
    (query: ActivityFeedQuery) => {
      if (!viewerMemberId) return `${query.type}:anonymous`
      return buildCacheKey(viewerMemberId, query)
    },
    [viewerMemberId],
  )

  const readCache = useCallback((key: string) => cacheRef.current.get(key), [])
  const writeCache = useCallback((key: string, entry: FeedCacheEntry) => {
    cacheRef.current.set(key, entry)
  }, [])
  const deleteCache = useCallback((key: string) => {
    cacheRef.current.delete(key)
  }, [])

  const setProjectScopeOnlyWrapped = useCallback((value: boolean) => {
    setProjectScopeOnly((prev) => {
      if (prev === value) return prev
      cacheRef.current.clear()
      return value
    })
  }, [])

  const value = useMemo<ActivityFeedContextValue>(
    () => ({
      scope,
      canFilterByProject,
      selectedMemberId,
      setSelectedMemberId,
      projectScopeOnly,
      setProjectScopeOnly: setProjectScopeOnlyWrapped,
      scopeLoading,
      refreshScope,
      getCacheKey,
      readCache,
      writeCache,
      deleteCache,
      clearAllCache,
      isActivityPageActive,
      setActivityPageActive,
      buildQuery,
    }),
    [
      scope,
      canFilterByProject,
      selectedMemberId,
      projectScopeOnly,
      scopeLoading,
      refreshScope,
      getCacheKey,
      readCache,
      writeCache,
      deleteCache,
      clearAllCache,
      isActivityPageActive,
      buildQuery,
      setProjectScopeOnlyWrapped,
    ],
  )

  return <ActivityFeedContext.Provider value={value}>{children}</ActivityFeedContext.Provider>
}
