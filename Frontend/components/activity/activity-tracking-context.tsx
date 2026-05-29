"use client"

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react"
import { useAuth } from "@/components/providers/auth-context"
import { postMemberPresence } from "@/lib/auth/presence"
import {
  fetchActivitySession,
  postActivitySession,
} from "@/lib/api/activity"
import { setManualPresenceMode } from "@/lib/activity/presence-mode"

export type TrackingPhase = "online" | "active" | "idle"

interface ActivityTrackingContextValue {
  phase: TrackingPhase
  activeSeconds: number
  idleSeconds: number
  isTimerRunning: boolean
  sessionId: string | null
  startTracking: () => Promise<void>
  setIdle: () => Promise<void>
  resumeTracking: () => Promise<void>
  toggleTimer: () => Promise<void>
}

const ActivityTrackingContext = createContext<ActivityTrackingContextValue | undefined>(undefined)

const SYNC_MS = 30_000
const STORAGE_KEY = "vt-activity-session"

export function useActivityTracking() {
  const ctx = useContext(ActivityTrackingContext)
  if (!ctx) throw new Error("useActivityTracking must be used within ActivityTrackingProvider")
  return ctx
}

/** Timer + presence only. Desktop capture runs in Desktop-Agent while session is active. */
export function ActivityTrackingProvider({ children }: { children: ReactNode }) {
  const { isLoggedIn, user, profile } = useAuth()
  const [phase, setPhase] = useState<TrackingPhase>("online")
  const [activeSeconds, setActiveSeconds] = useState(0)
  const [idleSeconds, setIdleSeconds] = useState(0)
  const [sessionId, setSessionId] = useState<string | null>(null)
  const phaseRef = useRef<TrackingPhase>("online")
  const activeRef = useRef(0)
  const idleRef = useRef(0)
  const sessionRef = useRef<string | null>(null)
  const tickTimerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const syncTimerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const applyPresence = useCallback((p: TrackingPhase) => {
    phaseRef.current = p
    setPhase(p)
    if (p === "active") {
      setManualPresenceMode("active")
      void postMemberPresence("active").catch(() => {})
    } else if (p === "idle") {
      setManualPresenceMode("idle")
      void postMemberPresence("idle").catch(() => {})
    } else {
      setManualPresenceMode("online")
      void postMemberPresence("online").catch(() => {})
    }
  }, [])

  const syncSession = useCallback(async () => {
    if (!sessionRef.current) return
    await postActivitySession("sync", {
      activeSeconds: activeRef.current,
      idleSeconds: idleRef.current,
    })
  }, [])

  const restoreSession = useCallback(async () => {
    let session: Awaited<ReturnType<typeof fetchActivitySession>> = null
    try {
      session = await fetchActivitySession()
    } catch {
      applyPresence("online")
      return
    }
    if (!session) {
      applyPresence("online")
      return
    }
    sessionRef.current = session.id
    setSessionId(session.id)
    activeRef.current = session.activeSeconds
    idleRef.current = session.idleSeconds
    setActiveSeconds(session.activeSeconds)
    setIdleSeconds(session.idleSeconds)
    try {
      sessionStorage.setItem(STORAGE_KEY, session.id)
    } catch {
      /* ignore */
    }
    if (session.status === "active") applyPresence("active")
    else if (session.status === "idle") applyPresence("idle")
    else applyPresence("online")
  }, [applyPresence])

  useEffect(() => {
    if (!isLoggedIn || !user || profile?.mustChangePassword) return
    applyPresence("online")
    void restoreSession()

    tickTimerRef.current = setInterval(() => {
      if (phaseRef.current === "active") {
        activeRef.current += 1
        setActiveSeconds(activeRef.current)
      } else if (phaseRef.current === "idle") {
        idleRef.current += 1
        setIdleSeconds(idleRef.current)
      }
    }, 1000)

    syncTimerRef.current = setInterval(() => {
      void syncSession()
    }, SYNC_MS)

    return () => {
      if (tickTimerRef.current) clearInterval(tickTimerRef.current)
      if (syncTimerRef.current) clearInterval(syncTimerRef.current)
      setManualPresenceMode(null)
    }
  }, [isLoggedIn, user, profile?.mustChangePassword, applyPresence, restoreSession, syncSession])

  const startTracking = useCallback(async () => {
    const session = await postActivitySession("start", {
      activeSeconds: activeRef.current,
      idleSeconds: idleRef.current,
    })
    if (session?.id) {
      sessionRef.current = session.id
      setSessionId(session.id)
      try {
        sessionStorage.setItem(STORAGE_KEY, session.id)
      } catch {
        /* ignore */
      }
    }
    applyPresence("active")
  }, [applyPresence])

  const setIdle = useCallback(async () => {
    await postActivitySession("idle", {
      activeSeconds: activeRef.current,
      idleSeconds: idleRef.current,
    })
    applyPresence("idle")
  }, [applyPresence])

  const resumeTracking = useCallback(async () => {
    const session = await postActivitySession("resume", {
      activeSeconds: activeRef.current,
      idleSeconds: idleRef.current,
    })
    if (session?.id) {
      sessionRef.current = session.id
      setSessionId(session.id)
    }
    applyPresence("active")
  }, [applyPresence])

  const toggleTimer = useCallback(async () => {
    if (phaseRef.current === "active") await setIdle()
    else await resumeTracking()
  }, [setIdle, resumeTracking])

  const value: ActivityTrackingContextValue = {
    phase,
    activeSeconds,
    idleSeconds,
    isTimerRunning: phase === "active",
    sessionId,
    startTracking,
    setIdle,
    resumeTracking,
    toggleTimer,
  }

  return <ActivityTrackingContext.Provider value={value}>{children}</ActivityTrackingContext.Provider>
}
