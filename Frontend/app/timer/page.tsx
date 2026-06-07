"use client"

import { Suspense, useEffect, useState } from "react"
import { useActivityTracking } from "@/components/activity/activity-tracking-context"
import { useAgentStatus } from "@/components/activity/agent-status-context"
import { useTheme } from "@/components/providers/theme-context"
import { AGENT_TIMER_BLOCKED_EVENT } from "@/lib/activity/agent-timer-gate"
import { cn } from "@/lib/utils"
import { Minus, Play, Square } from "lucide-react"
import { useSearchParams } from "next/navigation"
import { NotifyToastHost } from "@/components/layout/toasts/notify-toast-host"

// Hardcode colors for the timer popup window to ensure consistency
const light = {
  popupWrap: "bg-white shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-slate-200",
  popupTaskLabel: "text-slate-500",
  popupTaskName: "text-slate-800",
  popupTime: "text-slate-900",
  popupSep: "border-r border-slate-200",
}

const dark = {
  popupWrap: "bg-[#1e2532] shadow-[0_8px_30px_rgb(0,0,0,0.4)] border border-[#2d3748]",
  popupTaskLabel: "text-slate-400",
  popupTaskName: "text-white",
  popupTime: "text-white",
  popupSep: "border-r border-[#2d3748]",
}

function TimerContent() {
  const { isDark } = useTheme()
  const t = isDark ? dark : light
  const { activeSeconds, isTimerRunning, toggleTimer } = useActivityTracking()
  const searchParams = useSearchParams()
  const taskName = searchParams.get("taskName") || "VirtualTracker OS Dashboard"

  function fmt(s: number) {
    const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60
    return `${String(h).padStart(2,"0")}:${String(m).padStart(2,"0")}:${String(sec).padStart(2,"0")}`
  }

  function handleMinimize() {
    window.close()
  }

  return (
    <>
    <div className={cn("flex h-full w-full flex-row items-center justify-between gap-4 px-5 py-3 box-border", t.popupWrap)}>
      <div className="flex min-w-0 flex-col items-start text-left">
        <div className="mb-1 flex items-center gap-2">
          <span className={cn("h-2.5 w-2.5 shrink-0 rounded-full", isTimerRunning ? "bg-green-500 animate-pulse" : "bg-slate-300")} />
          <span className={cn("text-[9px] font-black uppercase tracking-widest leading-none", t.popupTaskLabel)}>Current Task</span>
        </div>
        <span className={cn("w-full max-w-[180px] truncate text-xs font-bold", t.popupTaskName)}>{taskName}</span>
      </div>

      <div className="flex items-center gap-4">
        <span
          className={cn("text-3xl font-black font-mono tabular-nums tracking-tight whitespace-nowrap", t.popupTime)}
          style={{ fontVariantNumeric: "tabular-nums" }}
        >
          {fmt(activeSeconds)}
        </span>

        <button
          onClick={() => void toggleTimer()}
          className={cn(
            "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg font-bold text-white shadow-lg transition-colors",
            isTimerRunning ? "bg-red-500 hover:bg-red-600 shadow-red-500/20" : "bg-green-600 hover:bg-green-700 shadow-green-600/20"
          )}
        >
          {isTimerRunning ? (
            <Square className="h-4 w-4 fill-white text-white" />
          ) : (
            <Play className="h-4 w-4 fill-white text-white" />
          )}
        </button>

        <button
          type="button"
          onClick={handleMinimize}
          title="Minimize"
          className={cn(
            "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-colors",
            isDark
              ? "border-[#2d3748] text-slate-400 hover:bg-[#2d3748] hover:text-white"
              : "border-slate-200 text-slate-500 hover:bg-slate-100 hover:text-slate-800",
          )}
        >
          <Minus className="h-4 w-4" />
        </button>
      </div>
    </div>
    <NotifyToastHost message={notice} onDismiss={() => setNotice(null)} title="Timer" tone="error" />
    </>
  )
}

export default function TimerPage() {
  return (
    <Suspense fallback={<div className="flex h-full w-full items-center justify-center p-4">Loading timer...</div>}>
      <TimerContent />
    </Suspense>
  )
}
