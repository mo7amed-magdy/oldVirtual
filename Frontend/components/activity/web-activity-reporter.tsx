"use client"

import { useEffect, useRef } from "react"
import { usePathname } from "next/navigation"
import { useActivityTracking } from "@/components/activity/activity-tracking-context"
import { createWebActivityTracker } from "@/lib/activity/web-activity-tracker"

/** Captures in-browser URLs, app slices, and viewport snapshots while the task timer is active. */
export function WebActivityReporter() {
  const { phase, sessionId } = useActivityTracking()
  const pathname = usePathname()
  const trackerRef = useRef<ReturnType<typeof createWebActivityTracker> | null>(null)
  const phaseRef = useRef(phase)
  phaseRef.current = phase

  useEffect(() => {
    if (phase !== "active" || !sessionId) {
      trackerRef.current?.stop()
      trackerRef.current = null
      return
    }

    const tracker = createWebActivityTracker({
      sessionId,
      isActive: () => phaseRef.current === "active",
      onFlush: () => {
        if (typeof window !== "undefined") {
          window.dispatchEvent(new Event("vt-activity-ping"))
        }
      },
    })
    trackerRef.current = tracker
    tracker.start()

    return () => {
      tracker.stop()
      if (trackerRef.current === tracker) trackerRef.current = null
    }
  }, [phase, sessionId])

  useEffect(() => {
    trackerRef.current?.onRouteChange()
  }, [pathname])

  return null
}
