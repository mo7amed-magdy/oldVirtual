"use client"

import { useState, useEffect, useRef } from "react"
import { motion, AnimatePresence, useDragControls } from "framer-motion"
import {
  Bell,
  HelpCircle,
  Search,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Square,
  Play,
  Check,
  Timer,
  GripHorizontal,
  X,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { NAV_SECTIONS, getSectionForPage, getPageLabel } from "./nav-sections"

// ─── Props ────────────────────────────────────────────────────────────────────

interface TopbarProps {
  activeItem: string
  onNavigate: (id: string) => void
  /** Pass the sidebar isCollapsed state so the button adapts */
  isCollapsed?: boolean
  searchPlaceholder?: string
}

// ─── Draggable timer popup ────────────────────────────────────────────────────

interface TimerPopupProps {
  time: number
  isRunning: boolean
  onToggle: () => void
  onClose: () => void
  fmt: (s: number) => string
}

function TimerPopup({ time, isRunning, onToggle, onClose, fmt }: TimerPopupProps) {
  const dragControls   = useDragControls()
  const constraintRef  = useRef<HTMLDivElement>(null)

  return (
    <>
      {/* Full-screen invisible constraint layer */}
      <div ref={constraintRef} className="fixed inset-0 z-[60] pointer-events-none" />

      <motion.div
        drag
        dragControls={dragControls}
        dragConstraints={constraintRef}
        dragElastic={0.08}
        dragMomentum={false}
        initial={{ opacity: 0, scale: 0.92, y: -16 }}
        animate={{ opacity: 1, scale: 1,    y: 0     }}
        exit={{   opacity: 0, scale: 0.92, y: -16    }}
        transition={{ type: "spring", stiffness: 420, damping: 32 }}
        className="fixed top-20 right-6 z-[70] w-72 bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden select-none cursor-default"
      >
        {/* ── Drag handle ── */}
        <div
          onPointerDown={e => dragControls.start(e)}
          className="flex items-center justify-between px-4 py-2.5 bg-slate-50 border-b border-slate-100 cursor-grab active:cursor-grabbing"
        >
          <div className="flex items-center gap-2">
            <span className={cn(
              "w-2 h-2 rounded-full shrink-0",
              isRunning ? "bg-green-500 animate-pulse" : "bg-slate-300"
            )} />
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              {isRunning ? "Logging time" : "Timer paused"}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <GripHorizontal className="w-4 h-4 text-slate-300" />
            <button onClick={onClose} className="p-1 hover:bg-slate-200 rounded-lg transition-colors">
              <X className="w-3.5 h-3.5 text-slate-400" />
            </button>
          </div>
        </div>

        {/* ── Body ── */}
        <div className="px-5 py-4 space-y-4">

          {/* Project */}
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Currently logging</p>
            <p className="text-sm font-semibold text-slate-800 mt-0.5 truncate">Frontend Architecture</p>
          </div>

          {/* Time + toggle */}
          <div className="flex items-center justify-between">
            <motion.span
              key={Math.floor(time / 5)}
              initial={{ opacity: 0.6 }}
              animate={{ opacity: 1 }}
              className="text-4xl font-black font-mono text-slate-900 tabular-nums tracking-tight"
            >
              {fmt(time)}
            </motion.span>

            <motion.button
              whileHover={{ scale: 1.07 }}
              whileTap={{ scale: 0.93 }}
              onClick={onToggle}
              className={cn(
                "w-12 h-12 rounded-full flex items-center justify-center shadow-lg transition-colors",
                isRunning ? "bg-red-500 hover:bg-red-600 shadow-red-200" : "shadow-green-200"
              )}
              style={!isRunning ? { background: "linear-gradient(to bottom right,#006e2f,#22c55e)" } : undefined}
            >
              {isRunning
                ? <Square className="w-5 h-5 text-white fill-white" />
                : <Play   className="w-5 h-5 text-white fill-white ml-0.5" />
              }
            </motion.button>
          </div>

          {/* Daily progress bar */}
          <div className="space-y-1">
            <div className="flex justify-between text-[10px] font-semibold text-slate-400">
              <span>Today's total</span>
              <span>{fmt(time + 14400)}</span>
            </div>
            <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-green-500 rounded-full"
                animate={{ width: `${Math.min(((time + 14400) / 28800) * 100, 100)}%` }}
                transition={{ duration: 0.8 }}
              />
            </div>
            <p className="text-[10px] text-slate-400">Goal: 8 hr / day</p>
          </div>
        </div>
      </motion.div>
    </>
  )
}

// ─── Main Topbar ──────────────────────────────────────────────────────────────

export function Topbar({
  activeItem,
  onNavigate,
  isCollapsed = false,
  searchPlaceholder,
}: TopbarProps) {

  // ── timer state ──
  const [isTimerRunning,    setIsTimerRunning]    = useState(false)
  const [time,              setTime]              = useState(0)
  const [showPopup,         setShowPopup]         = useState(false)
  const [showTimerTooltip,  setShowTimerTooltip]  = useState(false)

  // ── other state ──
  const [notifOpen,  setNotifOpen]  = useState(false)
  const [sectionOpen,setSectionOpen]= useState(false)
  const [hasNotif]                  = useState(true)

  const sectionRef = useRef<HTMLDivElement>(null)
  const notifRef   = useRef<HTMLDivElement>(null)

  const currentSection = getSectionForPage(activeItem)
  const currentPage    = getPageLabel(activeItem)
  const placeholder    = searchPlaceholder
    ?? (currentSection ? `Search ${currentSection.label.toLowerCase()}...` : "Search...")

  // ── timer tick ──
  useEffect(() => {
    if (!isTimerRunning) return
    const id = setInterval(() => setTime(t => t + 1), 1000)
    return () => clearInterval(id)
  }, [isTimerRunning])

  // ── close dropdowns on outside click ──
  useEffect(() => {
    function onDown(e: MouseEvent) {
      if (sectionRef.current && !sectionRef.current.contains(e.target as Node)) setSectionOpen(false)
      if (notifRef.current   && !notifRef.current.contains(e.target as Node))   setNotifOpen(false)
    }
    document.addEventListener("mousedown", onDown)
    return () => document.removeEventListener("mousedown", onDown)
  }, [])

  function fmt(s: number) {
    const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60
    return `${String(h).padStart(2,"0")}:${String(m).padStart(2,"0")}:${String(sec).padStart(2,"0")}`
  }

  /** Clicking the topbar timer button:
   *  - Not running + popup closed → start timer + open popup
   *  - Running                    → toggle popup visibility
   *  - Paused (was used before)   → resume + open popup
   */
  function handleTimerClick() {
    if (!isTimerRunning) {
      setIsTimerRunning(true)
      setShowPopup(true)
    } else {
      setShowPopup(v => !v)
    }
  }

  function handlePopupToggle() { setIsTimerRunning(v => !v) }

  function handlePopupClose() {
    if (!isTimerRunning) setTime(0) // reset only if paused
    setShowPopup(false)
  }

  function navigateTo(id: string) { onNavigate(id); setSectionOpen(false) }

  return (
    <>
      <header className="sticky top-0 z-40 grid grid-cols-3 items-center w-full px-6 bg-white/80 backdrop-blur-xl border-b border-slate-100/50 shadow-sm shrink-0 h-16">

        {/* ── Col 1: Breadcrumb (left-aligned) ────────────────────────────────── */}
        <div className="flex items-center">
          <div ref={sectionRef} className="relative flex items-center gap-1.5">

            {/* Section — plain text, goes to first page */}
            <button
              onClick={() => { const p = currentSection?.pages[0]?.id ?? currentSection?.id; if (p) onNavigate(p) }}
              className="text-sm font-medium text-slate-400 hover:text-slate-700 transition-colors whitespace-nowrap"
            >
              {currentSection?.label ?? "Home"}
            </button>

            <ChevronRight className="w-3.5 h-3.5 text-slate-300 shrink-0" />

            {/* Current page — opens dropdown */}
            <button
              onClick={() => setSectionOpen(v => !v)}
              className={cn(
                "flex items-center gap-1 text-sm font-bold transition-all rounded-lg px-2 py-1",
                sectionOpen ? "text-slate-900 bg-slate-100" : "text-slate-900 hover:bg-slate-100/70"
              )}
            >
              <span>{currentPage}</span>
              <motion.div animate={{ rotate: sectionOpen ? 180 : 0 }} transition={{ duration: 0.18 }}>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </motion.div>
            </button>

            {/* Pages dropdown */}
            <AnimatePresence>
              {sectionOpen && currentSection && (
                <motion.div
                  initial={{ opacity: 0, y: -8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.96 }}
                  transition={{ duration: 0.15, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute left-0 top-full mt-2 w-56 bg-white rounded-xl shadow-xl border border-slate-100 py-1.5 z-50 overflow-hidden"
                >
                  <div className="px-3 py-2 border-b border-slate-100 mb-1">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">{currentSection.label}</p>
                  </div>
                  {currentSection.pages.map(page => {
                    const isCur = activeItem === page.id
                    return (
                      <button key={page.id} onClick={() => navigateTo(page.id)}
                        className={cn("w-full flex items-center justify-between px-3 py-2.5 text-sm transition-colors text-left",
                          isCur ? "text-green-700 font-semibold bg-green-50" : "text-slate-600 hover:bg-slate-50 font-medium")}>
                        {page.label}
                        {isCur && <Check className="w-3.5 h-3.5 text-green-600 shrink-0" />}
                      </button>
                    )
                  })}
                  {NAV_SECTIONS.filter(s => s.id !== currentSection.id && s.pages.length > 1).length > 0 && (
                    <>
                      <div className="h-px bg-slate-100 mx-3 my-1.5" />
                      <div className="px-3 pb-1">
                        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1.5">Other sections</p>
                        {NAV_SECTIONS.filter(s => s.id !== currentSection.id && s.pages.length > 1).map(s => (
                          <button key={s.id} onClick={() => navigateTo(s.pages[0].id)}
                            className="w-full flex items-center gap-2 px-1 py-1.5 text-xs text-slate-400 hover:text-slate-700 transition-colors text-left rounded-lg hover:bg-slate-50">
                            <ChevronRight className="w-3 h-3 shrink-0" />
                            {s.label}
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>{/* end col 1 */}

        {/* ── Col 2: Search — always perfectly centred ────────────────────────── */}
        <div className="flex items-center justify-center">
          <div className="flex items-center gap-2 bg-slate-100 px-3 py-1.5 rounded-xl w-72 focus-within:ring-2 focus-within:ring-green-500/20 transition-all">
            <Search className="w-4 h-4 text-slate-400 shrink-0" />
            <input type="text" placeholder={placeholder}
              className="bg-transparent border-none focus:ring-0 text-sm w-full placeholder:text-slate-400 outline-none text-slate-700" />
          </div>
        </div>

        {/* ── Col 3: Notif + help + timer button (right-aligned) ──────────────── */}
        <div className="flex items-center gap-1 justify-end">

          {/* Notifications */}
          <div ref={notifRef} className="relative">
            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
              onClick={() => setNotifOpen(v => !v)}
              className="w-10 h-10 flex items-center justify-center rounded-xl text-slate-400 hover:text-green-600 hover:bg-slate-100 transition-colors relative"
              title="Notifications"
            >
              <Bell className="w-5 h-5" />
              {hasNotif && <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full" />}
            </motion.button>
            <AnimatePresence>
              {notifOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.96 }}
                  transition={{ duration: 0.15, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute right-0 top-full mt-2 w-80 bg-white rounded-xl shadow-xl border border-slate-100 z-50 overflow-hidden"
                >
                  <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                    <p className="text-sm font-bold text-slate-800">Notifications</p>
                    <button className="text-xs text-green-600 font-semibold hover:underline">Mark all read</button>
                  </div>
                  <div className="divide-y divide-slate-50">
                    {[
                      { title: "Budget alert",      body: "Enterprise Onboarding is at 100% budget.", time: "2m ago",  dot: "bg-red-500"   },
                      { title: "New timesheet",     body: "Sarah submitted timesheets for approval.",  time: "18m ago", dot: "bg-blue-500"  },
                      { title: "Project milestone", body: "Phoenix Redesign hit 80% completion.",      time: "1h ago",  dot: "bg-green-500" },
                    ].map((n, i) => (
                      <button key={i} className="w-full flex items-start gap-3 px-4 py-3 hover:bg-slate-50 transition-colors text-left">
                        <span className={cn("w-2 h-2 rounded-full mt-1.5 shrink-0", n.dot)} />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold text-slate-800">{n.title}</p>
                          <p className="text-xs text-slate-500 mt-0.5 truncate">{n.body}</p>
                        </div>
                        <span className="text-[10px] text-slate-400 shrink-0 mt-0.5">{n.time}</span>
                      </button>
                    ))}
                  </div>
                  <div className="px-4 py-2.5 bg-slate-50/60 border-t border-slate-100">
                    <button className="w-full text-xs text-green-600 font-semibold hover:underline text-center">View all notifications</button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Help */}
          <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
            className="w-10 h-10 flex items-center justify-center rounded-xl text-slate-400 hover:text-green-600 hover:bg-slate-100 transition-colors"
            title="Help"
          >
            <HelpCircle className="w-5 h-5" />
          </motion.button>

          <div className="h-8 w-px bg-slate-100 mx-1" />

          {/* ── Timer button ──────────────────────────────────────────────────
              • isCollapsed=true  → icon only (no text)
              • isCollapsed=false → full pill with label
              • isTimerRunning    → green + live time + chevron to toggle popup
              • paused + time > 0 → "Resume timer" + hover tooltip shows time
              • never started     → "Start timer"
          ────────────────────────────────────────────────────────────────── */}
          <div
            className="relative"
            onMouseEnter={() => setShowTimerTooltip(true)}
            onMouseLeave={() => setShowTimerTooltip(false)}
          >
            {/* Hover tooltip — only when paused and has been used */}
            <AnimatePresence>
              {showTimerTooltip && !isTimerRunning && time > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 4 }}
                  transition={{ duration: 0.12 }}
                  className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-xs font-semibold px-3 py-1.5 rounded-lg whitespace-nowrap shadow-lg z-50 pointer-events-none"
                >
                  Paused · {fmt(time)}
                  <span className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-slate-800" />
                </motion.div>
              )}
            </AnimatePresence>

            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={handleTimerClick}
              className={cn(
                "relative flex items-center font-bold text-sm text-white rounded-xl overflow-hidden transition-shadow",
                // collapsed = tight square; expanded = pill
                isCollapsed ? "p-2.5" : "gap-2 px-4 py-2",
                isTimerRunning
                  ? "bg-green-600 shadow-lg shadow-green-600/30 hover:bg-green-700"
                  : "shadow-lg shadow-green-600/20"
              )}
              style={!isTimerRunning ? { background: "linear-gradient(to bottom right,#006e2f,#22c55e)" } : undefined}
            >
              {/* Running pulse dot — expanded only */}
              {isTimerRunning && !isCollapsed && (
                <span className="w-2 h-2 rounded-full bg-white/80 animate-pulse shrink-0" />
              )}

              {/* Icon */}
              {isTimerRunning
                ? <Timer className={cn("shrink-0", isCollapsed ? "w-5 h-5" : "w-4 h-4")} />
                : <Play  className={cn("shrink-0 fill-white", isCollapsed ? "w-5 h-5 ml-0.5" : "w-4 h-4 ml-0.5")} />
              }

              {/* Label — hidden when sidebar collapsed */}
              {!isCollapsed && (
                <motion.span
                  key={isTimerRunning ? "running" : time > 0 ? "resume" : "start"}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.15 }}
                  className="whitespace-nowrap"
                >
                  {isTimerRunning
                    ? fmt(time)
                    : time > 0
                    ? "Resume timer"
                    : "Start timer"
                  }
                </motion.span>
              )}

              {/* Chevron to toggle popup — expanded + running only */}
              {!isCollapsed && isTimerRunning && (
                <motion.div
                  animate={{ rotate: showPopup ? 180 : 0 }}
                  transition={{ duration: 0.18 }}
                  className="shrink-0"
                >
                  <ChevronUp className="w-3.5 h-3.5 text-white/70" />
                </motion.div>
              )}
            </motion.button>
          </div>
        </div>
      </header>

      {/* ── Floating draggable timer popup ───────────────────────────────────── */}
      <AnimatePresence>
        {showPopup && (
          <TimerPopup
            time={time}
            isRunning={isTimerRunning}
            onToggle={handlePopupToggle}
            onClose={handlePopupClose}
            fmt={fmt}
          />
        )}
      </AnimatePresence>
    </>
  )
}
