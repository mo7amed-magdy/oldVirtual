"use client"

import { useCallback, useEffect, useRef } from "react"
import { useAuth } from "@/components/Desktop-APP/auth-context"
import { postMemberPresence } from "@/lib/auth/presence"
import { getApiBaseUrl } from "@/lib/api/url"
import { getManualPresenceMode } from "@/lib/activity/presence-mode"

const API_BASE = getApiBaseUrl()

const HEARTBEAT_MS = 30_000
const ACTIVE_WINDOW_MS = 60_000
const MIN_SEND_GAP_MS = 10_000
const ACTIVITY_DEBOUNCE_MS = 5_000
const MAX_FAILURES_BEFORE_BACKOFF = 3
const FAILURE_BACKOFF_MS = 60_000

/**
 * Presence reporter with lightweight activity detection (mouse/keyboard/scroll/touch).
 * Backend stores `last_presence_at`; members list derives active/idle/offline from freshness + status.
 */
export function MemberPresenceReporter() {
  const { isLoggedIn, user, profile } = useAuth()
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const activityTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const lastActivityAtRef = useRef<number>(Date.now())
  const lastSentAtRef = useRef<number>(0)
  const lastSentStatusRef = useRef<"tracking" | "idle" | "active" | "online" | "offline">("offline")
  const consecutiveFailuresRef = useRef<number>(0)
  const lastFailureTimeRef = useRef<number>(0)

  const sendPresence = useCallback((force = false) => {
    if (!user || profile?.mustChangePassword) return
    const now = Date.now()

    // Back off after repeated failures (e.g., 401 from expired token)
    if (consecutiveFailuresRef.current >= MAX_FAILURES_BEFORE_BACKOFF) {
      const msSinceLastFailure = now - lastFailureTimeRef.current
      if (msSinceLastFailure < FAILURE_BACKOFF_MS) {
        return // Skip this attempt, still in backoff period
      }
      // Reset failure count after backoff period
      consecutiveFailuresRef.current = 0
    }

    const manual = getManualPresenceMode()
    let nextStatus: "tracking" | "idle" | "active" | "online"
    if (manual === "active") {
      nextStatus = "active"
    } else if (manual === "idle") {
      nextStatus = "idle"
    } else if (manual === "online") {
      nextStatus = "online"
    } else {
      const msSinceActivity = now - lastActivityAtRef.current
      nextStatus = msSinceActivity <= ACTIVE_WINDOW_MS ? "tracking" : "idle"
    }
    const unchanged = nextStatus === lastSentStatusRef.current
    const tooSoon = now - lastSentAtRef.current < MIN_SEND_GAP_MS
    if (!force && unchanged && tooSoon) return

    lastSentAtRef.current = now
    void (async () => {
      const ok = await postMemberPresence(nextStatus).catch(() => false)
      if (!ok) {
        consecutiveFailuresRef.current++
        lastFailureTimeRef.current = Date.now()
        return
      }
      // Reset failures on success
      consecutiveFailuresRef.current = 0
      lastSentStatusRef.current = nextStatus
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("vt-presence-ping"))
      }
    })()
  }, [user, profile?.mustChangePassword])

  const onActivity = useCallback(() => {
    lastActivityAtRef.current = Date.now()
    // Debounce activity events to prevent spam
    if (activityTimerRef.current) {
      clearTimeout(activityTimerRef.current)
    }
    activityTimerRef.current = setTimeout(() => {
      if (getManualPresenceMode() == null && lastSentStatusRef.current !== "tracking") {
        sendPresence()
      }
    }, ACTIVITY_DEBOUNCE_MS)
  }, [sendPresence])

  useEffect(() => {
    if (!isLoggedIn || !user) return
    if (profile?.mustChangePassword) return

    lastActivityAtRef.current = Date.now()
    lastSentStatusRef.current = "offline"
    sendPresence(true)
    timerRef.current = setInterval(() => {
      sendPresence()
    }, HEARTBEAT_MS)
    const onVis = () => {
      if (document.visibilityState === "visible") {
        onActivity()
        sendPresence(true)
      }
    }
    // Set offline on tab/window close (navigator.sendBeacon for reliability)
    // Note: sendBeacon cannot include auth headers/tokens, so the backend may return 401.
    // This is acceptable for best-effort "offline" status on page unload.
    const onBeforeUnload = () => {
      // Only send beacon if we haven't had recent auth failures (avoid spamming 401s on unload)
      if (consecutiveFailuresRef.current < MAX_FAILURES_BEFORE_BACKOFF) {
        const data = JSON.stringify({ trackingStatus: "offline" })
        navigator.sendBeacon?.(`${API_BASE}/api/auth/presence`, new Blob([data], { type: "application/json" }))
      }
    }
    const opts: AddEventListenerOptions = { passive: true }
    window.addEventListener("mousemove", onActivity, opts)
    window.addEventListener("keydown", onActivity)
    window.addEventListener("scroll", onActivity, opts)
    window.addEventListener("touchstart", onActivity, opts)
    window.addEventListener("beforeunload", onBeforeUnload)
    document.addEventListener("visibilitychange", onVis)
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
      if (activityTimerRef.current) clearTimeout(activityTimerRef.current)
      window.removeEventListener("mousemove", onActivity)
      window.removeEventListener("keydown", onActivity)
      window.removeEventListener("scroll", onActivity)
      window.removeEventListener("touchstart", onActivity)
      window.removeEventListener("beforeunload", onBeforeUnload)
      document.removeEventListener("visibilitychange", onVis)
    }
  }, [isLoggedIn, user, profile?.mustChangePassword, sendPresence, onActivity])

  return null
}
