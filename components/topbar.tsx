"use client"

import { useState, useEffect, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  Bell,
  HelpCircle,
  Search,
  ChevronRight,
  ChevronDown,
  Square,
  Play,
  Check,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { NAV_SECTIONS, getSectionForPage, getPageLabel } from "./nav-sections"

// ─── Props ────────────────────────────────────────────────────────────────────

interface TopbarProps {
  activeItem: string
  onNavigate: (id: string) => void
  searchPlaceholder?: string
}

// ─── Component ────────────────────────────────────────────────────────────────

export function Topbar({ activeItem, onNavigate, searchPlaceholder }: TopbarProps) {
  const [isTimerActive, setIsTimerActive] = useState(true)
  const [time, setTime]                   = useState(8085)
  const [notifOpen, setNotifOpen]         = useState(false)
  const [sectionOpen, setSectionOpen]     = useState(false)
  const [hasNotif]                        = useState(true)

  const sectionRef = useRef<HTMLDivElement>(null)
  const notifRef   = useRef<HTMLDivElement>(null)

  // Resolve current section + page from activeItem
  const currentSection = getSectionForPage(activeItem)
  const currentPage    = getPageLabel(activeItem)

  // Search placeholder derived from section if not passed
  const placeholder = searchPlaceholder
    ?? (currentSection ? `Search ${currentSection.label.toLowerCase()}...` : "Search...")

  useEffect(() => {
    if (!isTimerActive) return
    const id = setInterval(() => setTime(t => t + 1), 1000)
    return () => clearInterval(id)
  }, [isTimerActive])

  // Close dropdowns on outside click
  useEffect(() => {
    function onDown(e: MouseEvent) {
      if (sectionRef.current && !sectionRef.current.contains(e.target as Node)) setSectionOpen(false)
      if (notifRef.current  && !notifRef.current.contains(e.target as Node))   setNotifOpen(false)
    }
    document.addEventListener("mousedown", onDown)
    return () => document.removeEventListener("mousedown", onDown)
  }, [])

  function formatTime(s: number) {
    const h   = Math.floor(s / 3600)
    const m   = Math.floor((s % 3600) / 60)
    const sec = s % 60
    return `${String(h).padStart(2,"0")}:${String(m).padStart(2,"0")}:${String(sec).padStart(2,"0")}`
  }

  function navigateTo(id: string) {
    onNavigate(id)
    setSectionOpen(false)
  }

  return (
    <header className="sticky top-0 z-40 flex items-center justify-between w-full px-8 py-3 bg-white/80 backdrop-blur-xl border-b border-slate-100/50 shadow-sm shrink-0 h-16">

      {/* ── Left: breadcrumb + search ─────────────────────────────────────────── */}
      <div className="flex items-center gap-5">

        {/* Breadcrumb: [Section title] › [Current page ▾] */}
        <div ref={sectionRef} className="relative flex items-center gap-1.5">

          {/* Section title — plain, clicking goes back to first page of section */}
          <button
            onClick={() => {
              const firstPage = currentSection?.pages[0]?.id ?? currentSection?.id
              if (firstPage) onNavigate(firstPage)
            }}
            className="text-sm font-medium text-slate-400 hover:text-slate-700 transition-colors"
          >
            {currentSection?.label ?? "Home"}
          </button>

          {/* Separator */}
          <ChevronRight className="w-3.5 h-3.5 text-slate-300 shrink-0" />

          {/* Current page — clickable, opens the pages dropdown */}
          <button
            onClick={() => setSectionOpen(v => !v)}
            className={cn(
              "flex items-center gap-1 text-sm font-bold transition-all rounded-lg px-2 py-1",
              sectionOpen
                ? "text-slate-900 bg-slate-100"
                : "text-slate-900 hover:bg-slate-100/70"
            )}
          >
            <span>{currentPage}</span>
            <motion.div animate={{ rotate: sectionOpen ? 180 : 0 }} transition={{ duration: 0.18 }}>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </motion.div>
          </button>

          {/* Pages dropdown — anchored under the current page label */}
          <AnimatePresence>
            {sectionOpen && currentSection && (
              <motion.div
                initial={{ opacity: 0, y: -8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.96 }}
                transition={{ duration: 0.15, ease: [0.22, 1, 0.36, 1] }}
                className="absolute left-0 top-full mt-2 w-56 bg-white rounded-xl shadow-xl border border-slate-100 py-1.5 z-50 overflow-hidden"
              >
                {/* Section header inside dropdown */}
                <div className="px-3 py-2 border-b border-slate-100 mb-1">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                    {currentSection.label}
                  </p>
                </div>

                {/* Pages list */}
                {currentSection.pages.map(page => {
                  const isCurrentPage = activeItem === page.id
                  return (
                    <button
                      key={page.id}
                      onClick={() => navigateTo(page.id)}
                      className={cn(
                        "w-full flex items-center justify-between px-3 py-2.5 text-sm transition-colors text-left",
                        isCurrentPage
                          ? "text-green-700 font-semibold bg-green-50"
                          : "text-slate-600 hover:bg-slate-50 font-medium"
                      )}
                    >
                      {page.label}
                      {isCurrentPage && <Check className="w-3.5 h-3.5 text-green-600 shrink-0" />}
                    </button>
                  )
                })}

                {/* Jump to other sections */}
                {NAV_SECTIONS.filter(s => s.id !== currentSection.id && s.pages.length > 1).length > 0 && (
                  <>
                    <div className="h-px bg-slate-100 mx-3 my-1.5" />
                    <div className="px-3 pb-1">
                      <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1.5">
                        Other sections
                      </p>
                      {NAV_SECTIONS
                        .filter(s => s.id !== currentSection.id && s.pages.length > 1)
                        .map(s => (
                          <button
                            key={s.id}
                            onClick={() => navigateTo(s.pages[0].id)}
                            className="w-full flex items-center gap-2 px-1 py-1.5 text-xs text-slate-400 hover:text-slate-700 transition-colors text-left rounded-lg hover:bg-slate-50"
                          >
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

        {/* Search */}
        <div className="flex items-center gap-2 bg-slate-100 px-3 py-1.5 rounded-xl w-72 focus-within:ring-2 focus-within:ring-green-500/20 transition-all">
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            type="text"
            placeholder={placeholder}
            className="bg-transparent border-none focus:ring-0 text-sm w-full placeholder:text-slate-400 outline-none text-slate-700"
          />
        </div>
      </div>

      {/* ── Center: live timer ────────────────────────────────────────────────── */}
      <div className="flex items-center gap-3 bg-slate-50 border border-slate-100 rounded-full px-4 py-1.5 shadow-sm">
        <div className="flex items-center gap-1.5">
          <span className="text-xs font-medium text-slate-500 truncate max-w-[130px]">Frontend Architecture</span>
          <ChevronRight className="w-3 h-3 text-slate-300 shrink-0" />
        </div>
        <motion.span
          key={time}
          initial={{ opacity: 0.6 }}
          animate={{ opacity: 1 }}
          className="text-sm font-mono font-bold text-slate-800 tabular-nums"
        >
          {formatTime(time)}
        </motion.span>
        <motion.button
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.93 }}
          onClick={() => setIsTimerActive(v => !v)}
          className={cn(
            "w-7 h-7 rounded-full flex items-center justify-center transition-colors shrink-0",
            isTimerActive ? "bg-red-500 hover:bg-red-600" : "bg-green-600 hover:bg-green-700"
          )}
        >
          {isTimerActive
            ? <Square className="w-3 h-3 text-white fill-white" />
            : <Play   className="w-3 h-3 text-white fill-white ml-px" />
          }
        </motion.button>
      </div>

      {/* ── Right: icons + avatar ─────────────────────────────────────────────── */}
      <div className="flex items-center gap-1">

        {/* Notifications */}
        <div ref={notifRef} className="relative">
          <motion.button
            whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
            onClick={() => setNotifOpen(v => !v)}
            className="w-10 h-10 flex items-center justify-center rounded-xl text-slate-400 hover:text-green-600 hover:bg-slate-100 transition-colors relative"
            title="Notifications"
          >
            <Bell className="w-5 h-5" />
            {hasNotif && (
              <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }}
                className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full" />
            )}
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
                  <button className="w-full text-xs text-green-600 font-semibold hover:underline text-center">
                    View all notifications
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Help */}
        <motion.button
          whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
          className="w-10 h-10 flex items-center justify-center rounded-xl text-slate-400 hover:text-green-600 hover:bg-slate-100 transition-colors"
          title="Help"
        >
          <HelpCircle className="w-5 h-5" />
        </motion.button>

        <div className="h-8 w-px bg-slate-100 mx-1" />

        {/* Avatar */}
        <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="relative" title="Profile">
          <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Alex" alt="Member Profile"
            className="w-8 h-8 rounded-xl object-cover border-2 border-white shadow-sm bg-slate-100" />
          <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-white" />
        </motion.button>
      </div>
    </header>
  )
}
