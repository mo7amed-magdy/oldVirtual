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
  registerWebCapture,
} from "@/lib/api/activity"
import { setManualPresenceMode } from "@/lib/activity/presence-mode"
import { startIdleWatch } from "@/lib/activity/idle-detector"
import {
  requestScreenCapture,
  stopScreenCapture,
  subscribeScreenCapture,
  type ScreenCaptureState,
} from "@/lib/activity/screen-capture"
import { acquireWakeLock, bindWakeLockVisibility, releaseWakeLock } from "@/lib/activity/wake-lock"

export type TrackingPhase = "online" | "active" | "idle"

interface ActivityTrackingContextValue {
  phase: TrackingPhase
  activeSeconds: number
  idleSeconds: number
  isTimerRunning: boolean
  sessionId: string | null
  screenCaptureState: ScreenCaptureState
  screenCaptureLabel: string
  isScreenRecording: boolean
  startTracking: () => Promise<void>
  setIdle: () => Promise<void>
  resumeTracking: () => Promise<void>
  stopTracking: () => Promise<void>
  toggleTimer: () => Promise<void>
  requestScreenCaptureForTimer: () => Promise<{ ok: boolean; reason?: string }>
}

const ActivityTrackingContext = createContext<ActivityTrackingContextValue | undefined>(undefined)

const SYNC_MS = 30_000
const SESSION_POLL_MS = 5_000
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
  const [screenCaptureState, setScreenCaptureState] = useState<ScreenCaptureState>("inactive")
  const [screenCaptureLabel, setScreenCaptureLabel] = useState("")
  const phaseRef = useRef<TrackingPhase>("online")
  const activeRef = useRef(0)
  const idleRef = useRef(0)
  const sessionRef = useRef<string | null>(null)
  const tickTimerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const syncTimerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const sessionPollRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    return subscribeScreenCapture((nextState, label) => {
      setScreenCaptureState(nextState)
      setScreenCaptureLabel(label)
    })
  }, [])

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

  const setIdle = useCallback(async () => {
    await postActivitySession("idle", {
      activeSeconds: activeRef.current,
      idleSeconds: idleRef.current,
    })
    applyPresence("idle")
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
      if (sessionPollRef.current) clearInterval(sessionPollRef.current)
      stopScreenCapture()
      void releaseWakeLock()
      setManualPresenceMode(null)
    }
  }, [isLoggedIn, user, profile?.mustChangePassword, applyPresence, restoreSession, syncSession])

  /** Mirror desktop agent 5s session poll while a session is open. */
  useEffect(() => {
    if (phase !== "active" && phase !== "idle") {
      if (sessionPollRef.current) clearInterval(sessionPollRef.current)
      sessionPollRef.current = null
      return
    }

    const poll = async () => {
      const session = await fetchActivitySession()
      if (!session || session.status === "stopped") {
        stopScreenCapture()
        void releaseWakeLock()
        sessionRef.current = null
        setSessionId(null)
        applyPresence("online")
        return
      }
      if (session.status === "idle" && phaseRef.current === "active") {
        applyPresence("idle")
      } else if (session.status === "active" && phaseRef.current === "idle") {
        applyPresence("active")
      }
    }

    sessionPollRef.current = setInterval(() => {
      void poll()
    }, SESSION_POLL_MS)
    void poll()

    return () => {
      if (sessionPollRef.current) clearInterval(sessionPollRef.current)
      sessionPollRef.current = null
    }
  }, [phase, applyPresence])

  /** Wake lock + auto-idle while timer is active (matches desktop agent idle behavior). */
  useEffect(() => {
    if (phase !== "active") {
      void releaseWakeLock()
      return
    }

    void acquireWakeLock()
    const unbindVis = bindWakeLockVisibility()
    const stopIdleWatch = startIdleWatch(() => {
      if (phaseRef.current === "active") void setIdle()
    })

    return () => {
      unbindVis()
      stopIdleWatch()
    }
  }, [phase, setIdle])

  useEffect(() => {
    if (phase === "online") stopScreenCapture()
  }, [phase])

  const requestScreenCaptureForTimer = useCallback(async () => {
    const result = await requestScreenCapture()
    if (result.ok) void registerWebCapture().catch(() => {})
    return result
  }, [])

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

  const stopTracking = useCallback(async () => {
    stopScreenCapture()
    void releaseWakeLock()
    await postActivitySession("stop", {
      activeSeconds: activeRef.current,
      idleSeconds: idleRef.current,
    })
    sessionRef.current = null
    setSessionId(null)
    try {
      sessionStorage.removeItem(STORAGE_KEY)
    } catch {
      /* ignore */
    }
    applyPresence("online")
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
    screenCaptureState,
    screenCaptureLabel,
    isScreenRecording: screenCaptureState === "active",
    startTracking,
    setIdle,
    resumeTracking,
    stopTracking,
    toggleTimer,
    requestScreenCaptureForTimer,
  }

  return <ActivityTrackingContext.Provider value={value}>{children}</ActivityTrackingContext.Provider>
}
