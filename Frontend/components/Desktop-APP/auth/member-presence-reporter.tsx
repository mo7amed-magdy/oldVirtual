"use client"

import { useCallback, useEffect, useRef } from "react"
import { useAuth } from "@/components/Desktop-APP/auth-context"
import { postMemberPresence } from "@/lib/auth/presence"

const HEARTBEAT_MS = 30_000
const ACTIVE_WINDOW_MS = 60_000
const MIN_SEND_GAP_MS = 10_000

/**
 * Presence reporter with lightweight activity detection (mouse/keyboard/scroll/touch).
 * Backend stores `last_presence_at`; members list derives active/idle/offline from freshness + status.
 */
export function MemberPresenceReporter() {
  const { isLoggedIn, user, profile } = useAuth()
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const lastActivityAtRef = useRef<number>(Date.now())
  const lastSentAtRef = useRef<number>(0)
  const lastSentStatusRef = useRef<"tracking" | "idle" | "offline">("offline")

  const sendPresence = useCallback((force = false) => {
    if (!user || profile?.mustChangePassword) return
    const now = Date.now()
    const msSinceActivity = now - lastActivityAtRef.current
    const nextStatus: "tracking" | "idle" = msSinceActivity <= ACTIVE_WINDOW_MS ? "tracking" : "idle"
    const unchanged = nextStatus === lastSentStatusRef.current
    const tooSoon = now - lastSentAtRef.current < MIN_SEND_GAP_MS
    if (!force && unchanged && tooSoon) return

    lastSentAtRef.current = now
    void (async () => {
      const ok = await postMemberPresence(nextStatus).catch(() => false)
      if (!ok) return
      lastSentStatusRef.current = nextStatus
      if (ok && typeof window !== "undefined") {
        window.dispatchEvent(new Event("vt-presence-ping"))
      }
    })()
  }, [user, profile?.mustChangePassword])

  const onActivity = useCallback(() => {
    lastActivityAtRef.current = Date.now()
    if (lastSentStatusRef.current !== "tracking") {
      sendPresence()
    }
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
    const opts: AddEventListenerOptions = { passive: true }
    window.addEventListener("mousemove", onActivity, opts)
    window.addEventListener("keydown", onActivity)
    window.addEventListener("scroll", onActivity, opts)
    window.addEventListener("touchstart", onActivity, opts)
    document.addEventListener("visibilitychange", onVis)
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
      window.removeEventListener("mousemove", onActivity)
      window.removeEventListener("keydown", onActivity)
      window.removeEventListener("scroll", onActivity)
      window.removeEventListener("touchstart", onActivity)
      document.removeEventListener("visibilitychange", onVis)
    }
  }, [isLoggedIn, user, profile?.mustChangePassword, sendPresence, onActivity])

  return null
}
