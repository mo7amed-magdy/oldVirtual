"use client"

import { useEffect, useState } from "react"
import { createPortal } from "react-dom"
import { motion, AnimatePresence } from "framer-motion"
import { Timer, Play, ChevronUp } from "lucide-react"
import { cn } from "@/lib/utils"
import { useTheme } from "@/components/providers/theme-context"
import { useActivityTracking } from "@/components/activity/activity-tracking-context"
import { useAgentStatus } from "@/components/activity/agent-status-context"
import { dark, light } from "@/constants/ui/topbar"
import { AGENT_TIMER_BLOCKED_EVENT } from "@/lib/activity/agent-timer-gate"
import { setTimerTask } from "@/lib/activity/timer-task-storage"
import { openAgentAuthPage } from "@/lib/activity/local-agent"
import { NotifyToastHost } from "../../toasts/notify-toast-host"
import { PipTimerWidget } from "./pip-timer-widget"
import { useDocumentPip } from "../../hooks/use-document-pip"

interface TimerButtonProps {
  isCollapsed?: boolean
  selectedTaskForTimer: any
}

export function TimerButton({ isCollapsed = false, selectedTaskForTimer }: TimerButtonProps) {
  const { isDark } = useTheme()
  const t = isDark ? dark : light
  const { phase, activeSeconds, isTimerRunning, isAgentCapturing, taskLimitSeconds, startTracking, resumeTracking, toggleTimer } =
    useActivityTracking()
  const { isLocalAgentRunning, isAgentLinked, authPort, canStartTimer } = useAgentStatus()

  const [showTimerTooltip, setShowTimerTooltip] = useState(false)
  const [pipNotice, setPipNotice] = useState<string | null>(null)

  const {
    showPopup,
    pipContainer,
    setPipNotice: setPipHookNotice,
    isTimerPopupOpen,
    openTimerPopup,
    closeTimerPopup,
  } = useDocumentPip({ selectedTaskForTimer })

  function showNotice(message: string) {
    setPipNotice(message)
    setPipHookNotice(message)
  }

  function fmt(s: number) {
    const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`
  }

  useEffect(() => {
    function onAgentBlocked(e: Event) {
      const message = (e as CustomEvent<{ message: string }>).detail?.message
      if (message) showNotice(message)
    }
    window.addEventListener(AGENT_TIMER_BLOCKED_EVENT, onAgentBlocked)
    return () => window.removeEventListener(AGENT_TIMER_BLOCKED_EVENT, onAgentBlocked)
  }, [])

  async function beginTimerSession(action: "start" | "resume"): Promise<boolean> {
    const ok = action === "start" ? await startTracking() : await resumeTracking()
    if (!ok) return false
    await openTimerPopup()
    return true
  }

  const tooltipKind =
    showTimerTooltip && !canStartTimer && (phase === "online" || phase === "idle")
      ? "agent-required"
      : showTimerTooltip && phase === "idle" && activeSeconds > 0
        ? "idle"
        : null

  async function handleTimerClick() {
    if (isTimerPopupOpen()) {
      closeTimerPopup()
      return
    }

    if (!selectedTaskForTimer) {
      showNotice("Please select a task from the sidebar before starting the timer.")
      return
    }

    setTimerTask(selectedTaskForTimer)

    if (phase === "online" || phase === "idle") {
      const started = await beginTimerSession(phase === "online" ? "start" : "resume")
      if (!started && isLocalAgentRunning && !isAgentLinked) {
        openAgentAuthPage(window.location.origin, authPort)
      }
      return
    }

    await openTimerPopup()
  }

  return (
    <>
      <div
        className="relative"
        onMouseEnter={() => setShowTimerTooltip(true)}
        onMouseLeave={() => setShowTimerTooltip(false)}
      >
        <AnimatePresence mode="wait">
          {tooltipKind === "idle" && (
            <motion.div
              key="timer-tooltip-idle"
              initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.12 }}
              className={cn("absolute top-full mt-2 left-1/2 -translate-x-1/2 text-xs font-semibold px-3 py-1.5 rounded-lg whitespace-nowrap shadow-lg z-50 pointer-events-none", t.timerTooltip)}
            >
              Idle · {fmt(activeSeconds)}
              <span className={cn("absolute bottom-full left-1/2 -translate-x-1/2 border-4 border-transparent", t.timerArrow)} />
            </motion.div>
          )}
          {tooltipKind === "agent-required" && (
            <motion.div
              key="timer-tooltip-agent"
              initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 4 }}
              transition={{ duration: 0.12 }}
              className={cn("absolute bottom-full mb-2 left-1/2 -translate-x-1/2 text-xs font-semibold px-3 py-1.5 rounded-lg whitespace-nowrap shadow-lg z-50 pointer-events-none max-w-[220px] text-center", t.timerTooltip)}
            >
              Agent required — run Python-App-Extension
              <span className={cn("absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent", t.timerArrow)} />
            </motion.div>
          )}
        </AnimatePresence>

        <motion.button
          whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
          onClick={handleTimerClick}
          disabled={!isTimerRunning && !selectedTaskForTimer}
          className={cn(
            "relative flex items-center font-bold text-sm text-white rounded-xl overflow-hidden transition-shadow",
            isCollapsed ? "p-2.5" : "gap-2 px-4 py-2",
            !isTimerRunning && !canStartTimer && selectedTaskForTimer && "opacity-70",
            !isTimerRunning && !selectedTaskForTimer && "cursor-not-allowed opacity-50",
            isTimerRunning
              ? "bg-green-600 shadow-lg shadow-green-600/30 hover:bg-green-700"
              : isDark ? "shadow-lg shadow-[#4be277]/20" : "shadow-lg shadow-green-600/20"
          )}
          style={!isTimerRunning
            ? { background: isDark ? "linear-gradient(135deg,#4be277,#22c55e)" : "linear-gradient(135deg,#006e2f,#22c55e)" }
            : undefined}
        >
          {isTimerRunning && !isCollapsed && <span className="w-2 h-2 rounded-full bg-white/80 animate-pulse shrink-0" />}
          {isAgentCapturing && !isCollapsed && (
            <span className="flex items-center gap-1 rounded-md bg-emerald-500/90 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white shrink-0">
              <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
              Agent
            </span>
          )}
          {isTimerRunning
            ? <Timer className={cn("shrink-0", isCollapsed ? "w-5 h-5" : "w-4 h-4")} />
            : <Play className={cn("shrink-0 fill-white", isCollapsed ? "w-5 h-5 ml-0.5" : "w-4 h-4 ml-0.5")} />}
          {!isCollapsed && (
            <motion.span
              key={isTimerRunning ? "running" : phase === "idle" ? "resume" : "start"}
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.15 }}
              className={cn("whitespace-nowrap", isTimerRunning ? "" : isDark ? "text-[#0c1324]" : "text-white")}
            >
              {isTimerRunning ? fmt(activeSeconds) : phase === "idle" ? "Resume timer" : "Start timer"}
            </motion.span>
          )}
          {!isCollapsed && isTimerRunning && (
            <motion.div animate={{ rotate: showPopup ? 180 : 0 }} transition={{ duration: 0.18 }} className="shrink-0">
              <ChevronUp className="w-3.5 h-3.5 text-white/70" />
            </motion.div>
          )}
        </motion.button>
      </div>

      {pipContainer && createPortal(
        <PipTimerWidget
          activeSeconds={activeSeconds}
          taskLimitSeconds={taskLimitSeconds}
          isTimerRunning={isTimerRunning}
          isDark={isDark}
          onToggle={() => {
            void toggleTimer()
          }}
          onMinimize={closeTimerPopup}
          taskName={selectedTaskForTimer?.title || "VirtualTracker OS Dashboard"}
        />,
        pipContainer
      )}

      <NotifyToastHost
        message={pipNotice}
        onDismiss={() => setPipNotice(null)}
        title="Timer"
        tone="error"
      />
    </>
  )
}
