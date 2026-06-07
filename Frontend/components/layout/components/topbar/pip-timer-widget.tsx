"use client"

import React from "react"

export function PipTimerWidget({
  activeSeconds,
  taskLimitSeconds,
  isTimerRunning,
  isDark,
  onToggle,
  onMinimize,
  taskName,
}: {
  activeSeconds: number
  taskLimitSeconds: number | null
  isTimerRunning: boolean
  isDark: boolean
  onToggle: () => void
  onMinimize: () => void
  taskName: string
}) {
  function fmt(s: number) {
    const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`
  }

  const bg = isDark ? "#1e2532" : "#ffffff"
  const text = isDark ? "#f1f5f9" : "#0f172a"
  const sub = isDark ? "#94a3b8" : "#64748b"
  const border = isDark ? "#2d3748" : "#e2e8f0"
  const limitLabel = taskLimitSeconds != null ? fmt(taskLimitSeconds) : null
  const progress =
    taskLimitSeconds != null && taskLimitSeconds > 0
      ? Math.min(100, Math.round((activeSeconds / taskLimitSeconds) * 100))
      : null

  return (
    <div style={{
      background: bg, border: `1px solid ${border}`,
      padding: "12px 20px", display: "flex", flexDirection: "row",
      alignItems: "center", justifyContent: "space-between", gap: 16, width: "100%", height: "100%", boxSizing: "border-box",
      fontFamily: "Inter, system-ui, sans-serif",
      boxShadow: isDark ? "0 8px 32px rgba(0,0,0,0.5)" : "0 8px 32px rgba(0,0,0,0.12)",
    }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 4, minWidth: 0, flex: 1 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{
            width: 10, height: 10, borderRadius: "50%",
            background: isTimerRunning ? "#22c55e" : "#94a3b8",
            display: "inline-block",
            boxShadow: isTimerRunning ? "0 0 0 0 #22c55e" : "none",
            animation: isTimerRunning ? "pip-pulse 1.5s ease-in-out infinite" : "none",
          }} />
          <span style={{ fontSize: 9, fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase", color: sub }}>
            Current Task
          </span>
        </div>
        <span style={{ fontSize: 12, fontWeight: 700, color: text, textAlign: "left", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
          {taskName}
        </span>
        {limitLabel && (
          <span style={{ fontSize: 10, color: sub }}>
            Limit {limitLabel}{progress != null ? ` · ${progress}%` : ""}
          </span>
        )}
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <span style={{
          fontSize: 28, fontWeight: 900, fontFamily: "monospace",
          letterSpacing: "-2px", color: text, fontVariantNumeric: "tabular-nums",
          whiteSpace: "nowrap",
        }}>
          {fmt(activeSeconds)}
        </span>

        <button
          onClick={onToggle}
          style={{
            width: 32,
            height: 32,
            borderRadius: 8,
            border: "none",
            cursor: "pointer",
            color: "#fff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: isTimerRunning ? "#ef4444" : "linear-gradient(135deg,#006e2f,#22c55e)",
            boxShadow: isTimerRunning ? "0 4px 14px rgba(239,68,68,0.35)" : "0 4px 14px rgba(34,197,94,0.35)",
            transition: "transform 0.1s, filter 0.1s",
          }}
          onMouseEnter={e => (e.currentTarget.style.filter = "brightness(1.1)")}
          onMouseLeave={e => (e.currentTarget.style.filter = "brightness(1)")}
          onMouseDown={e => (e.currentTarget.style.transform = "scale(0.97)")}
          onMouseUp={e => (e.currentTarget.style.transform = "scale(1)")}
        >
          {isTimerRunning ? (
            <span style={{ fontSize: 14, lineHeight: 1 }}>⏸</span>
          ) : (
            <span style={{ fontSize: 14, lineHeight: 1 }}>▶</span>
          )}
        </button>

        <button
          onClick={onMinimize}
          title="Minimize"
          style={{
            width: 32,
            height: 32,
            borderRadius: 8,
            border: `1px solid ${border}`,
            cursor: "pointer",
            color: sub,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "transparent",
            transition: "background 0.1s, color 0.1s",
          }}
          onMouseEnter={e => {
            e.currentTarget.style.background = isDark ? "#2d3748" : "#f1f5f9"
            e.currentTarget.style.color = text
          }}
          onMouseLeave={e => {
            e.currentTarget.style.background = "transparent"
            e.currentTarget.style.color = sub
          }}
        >
          <span style={{ fontSize: 18, lineHeight: 1, fontWeight: 700 }}>−</span>
        </button>
      </div>

      <style>{`
        @keyframes pip-pulse {
          0%,100% { box-shadow: 0 0 0 0 rgba(34,197,94,0.7); }
          50%      { box-shadow: 0 0 0 6px rgba(34,197,94,0); }
        }
      `}</style>
    </div>
  )
}
