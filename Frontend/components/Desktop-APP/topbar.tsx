"use client"

import { useState, useEffect, useRef, useMemo } from "react"
import { motion, AnimatePresence, useDragControls } from "framer-motion"
import {
  Bell, HelpCircle, Search, ChevronRight, ChevronDown,
  ChevronUp, Square, Play, Check, Timer, X,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useTheme } from "@/components/Desktop-APP/theme-context"
import { useAuth } from "@/components/Desktop-APP/auth-context"
import { useActivityTracking } from "@/components/Desktop-APP/activity/activity-tracking-context"
import {
  NAV_SECTIONS, getSectionForPage, getPageLabel, getSubsectionForPage,
  PAGE_PARENTS, sortedItems, type NavSection, type NavSubItem,
} from "./nav-sections"
import { dark, light } from "@/constants/ui/topbar"
import { getMembers } from "@/lib/api/members"

interface TopbarProps {
  activeItem: string
  onNavigate: (id: string) => void
  isCollapsed?: boolean
  searchPlaceholder?: string
}

function TimerPopup({ time, isRunning, onToggle, onClose, fmt }: {
  time: number
  isRunning: boolean
  onToggle: () => void
  onClose: () => void
  fmt: (s: number) => string
}) {
  const { isDark } = useTheme()
  const t = isDark ? dark : light
  const dragControls = useDragControls()

  return (
    <motion.div
      drag dragControls={dragControls} dragConstraints={false}
      dragElastic={0} dragMomentum={false}
      initial={{ opacity: 0, y: 16, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 16, scale: 0.95 }}
      transition={{ type: "spring", stiffness: 420, damping: 32 }}
      className="fixed bottom-6 right-6 z-[9999] select-none"
      style={{ cursor: "grab", touchAction: "none" }}
      onPointerDown={e => dragControls.start(e)}
    >
      <div className={cn("flex items-center gap-5 rounded-2xl px-5 py-3.5", t.popupWrap)}>
        <span className={cn("w-3 h-3 rounded-full shrink-0", isRunning ? "bg-green-500 animate-pulse" : "bg-slate-300")} />
        <div className={cn("flex flex-col min-w-0 pr-5", t.popupSep)}>
          <span className={cn("text-[9px] font-black uppercase tracking-widest leading-none mb-1", t.popupTaskLabel)}>Current Task</span>
          <span className={cn("text-sm font-bold truncate max-w-[160px]", t.popupTaskName)}>VirtualTracker OS Dashboard</span>
        </div>
        <motion.span
          key={time}
          className={cn("text-2xl font-black font-mono tabular-nums tracking-tight whitespace-nowrap", t.popupTime)}
          style={{ fontVariantNumeric: "tabular-nums" }}
        >
          {fmt(time)}
        </motion.span>
        <motion.button
          whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.94 }}
          onClick={e => { e.stopPropagation(); onToggle() }}
          className={cn(
            "w-11 h-11 rounded-xl flex items-center justify-center shrink-0 transition-colors",
            isRunning ? "bg-red-500 hover:bg-red-600" : "bg-green-600 hover:bg-green-700"
          )}
        >
          {isRunning
            ? <Square className="w-4 h-4 fill-white text-white" />
            : <Play   className="w-4 h-4 fill-white text-white ml-0.5" />}
        </motion.button>
      </div>
      <button
        onClick={e => { e.stopPropagation(); onClose() }}
        className={cn("absolute -top-2 -right-2 w-5 h-5 rounded-full flex items-center justify-center transition-colors z-10", t.popupClose)}
      >
        <X className="w-3 h-3 text-white" />
      </button>
    </motion.div>
  )
}

const dropdownMotion = {
  initial: { opacity: 0, y: -8, scale: 0.96 },
  animate: { opacity: 1, y: 0, scale: 1 },
  exit:    { opacity: 0, y: -8, scale: 0.96 },
  transition: { duration: 0.15, ease: [0.22, 1, 0.36, 1] as const },
}

export function Topbar({ activeItem, onNavigate, isCollapsed = false, searchPlaceholder }: TopbarProps) {
  const { isDark } = useTheme()
  const t = isDark ? dark : light
  const { user } = useAuth()
  const { phase, activeSeconds, isTimerRunning, startTracking, setIdle, resumeTracking, toggleTimer } =
    useActivityTracking()

  const [showPopup, setShowPopup] = useState(false)
  const [showTimerTooltip, setShowTimerTooltip] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [sectionOpen, setSectionOpen] = useState(false)
  const [showSubsectionDropdown, setShowSubsectionDropdown] = useState(false)
  const [hasNotif] = useState(true)
  const [currentMemberRole, setCurrentMemberRole] = useState<string>("")

  const sectionRef = useRef<HTMLDivElement>(null)
  const notifRef   = useRef<HTMLDivElement>(null)

  // Fetch current user's role
  useEffect(() => {
    if (!user?.uid) return
    getMembers()
      .then((members) => {
        const currentMember = members.find((m: any) => m.firebaseUid === user.uid || m.email === user.email)
        if (currentMember?.role) {
          setCurrentMemberRole(currentMember.role)
        }
      })
      .catch(() => {})
  }, [user?.uid, user?.email])

  // Role hierarchy for permissions
  const normalizedRole = currentMemberRole.toLowerCase().replace(/\s+/g, "")
  const isSuperAdmin = normalizedRole === "superadmin"
  const isAdminOrOwner = isSuperAdmin || normalizedRole === "admin" || normalizedRole === "owner"
  const isManager = normalizedRole === "manager"
  const isSuperManager = normalizedRole === "supermanager" || normalizedRole === "supermanger"
  const canAccessAllTabs = isAdminOrOwner || isManager || isSuperManager

  // Filter sections based on role - same logic as sidebar
  const allowedSectionIds = useMemo(() => {
    if (canAccessAllTabs) return new Set(NAV_SECTIONS.map(s => s.id))
    return new Set(["dashboard", "people", "activity", "settings"])
  }, [canAccessAllTabs])

  const filterSectionPages = (section: NavSection | undefined): NavSection | undefined => {
    if (!section) return undefined
    if (!allowedSectionIds.has(section.id)) return undefined

    // For non-privileged users, filter Dashboard to only General page
    if (!canAccessAllTabs && section.id === "dashboard") {
      return {
        ...section,
        pages: section.pages?.filter((p: NavSubItem) => p.id === "general"),
        subsections: undefined
      }
    }

    return section
  }

  const currentSectionRaw = getSectionForPage(activeItem)
  const currentSection = filterSectionPages(currentSectionRaw)
  const currentPage     = getPageLabel(activeItem)
  const subsectionInfoRaw  = getSubsectionForPage(activeItem)
  // Filter subsection if parent section is not allowed
  const subsectionInfo = subsectionInfoRaw && allowedSectionIds.has(subsectionInfoRaw.section.id) ? subsectionInfoRaw : undefined
  const parentPageId    = PAGE_PARENTS[activeItem] ?? null
  const parentPageLabel = parentPageId ? getPageLabel(parentPageId) : null

  const placeholder = searchPlaceholder ?? (currentSection ? `Search ${currentSection.label.toLowerCase()}...` : "Search...")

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

  async function handleTimerClick() {
    if (phase === "online") {
      await startTracking()
      setShowPopup(true)
      return
    }
    if (phase === "idle") {
      await resumeTracking()
      setShowPopup(true)
      return
    }
    setShowPopup((v) => !v)
  }

  function navigateTo(id: string) { onNavigate(id); setSectionOpen(false); setShowSubsectionDropdown(false) }

  function DropdownItem({ id, label }: { id: string; label: string }) {
    const isCur = activeItem === id
    return (
      <button
        onClick={() => navigateTo(id)}
        className={cn("w-full flex items-center justify-between px-3 py-2.5 text-sm transition-colors text-left",
          isCur ? t.dropItemActive : t.dropItem)}
      >
        {label}
        {isCur && <Check className="w-3.5 h-3.5 text-green-500 shrink-0" />}
      </button>
    )
  }

  return (
    <>
      <header className={cn(
        "sticky top-0 z-40 grid grid-cols-3 items-center w-full px-6 backdrop-blur-xl shrink-0 h-16 transition-colors duration-300",
        t.header
      )}>

        {/* Left: Breadcrumb */}
        <div className="flex items-center">
          <div ref={sectionRef} className="relative flex items-center gap-1.5">

            {activeItem === "profile" ? (
              <span className={cn("text-sm font-bold whitespace-nowrap rounded-lg px-2 py-1", t.pageBtn)}>Edit account</span>
            ) : activeItem === "settings-all" ? (
              <span className={cn("text-sm font-bold whitespace-nowrap rounded-lg px-2 py-1", t.pageBtn)}>Settings</span>
            ) : activeItem === "reports-all" ? (
              <span className={cn("text-sm font-bold whitespace-nowrap rounded-lg px-2 py-1", t.pageBtn)}>Reports</span>
            ) : (
              <>
                {/* Segment 1: Section label */}
                <button
                  onClick={() => { const p = currentSection?.pages?.[0]?.id ?? currentSection?.id; if (p) onNavigate(p) }}
                  className={cn("text-sm font-medium transition-colors whitespace-nowrap rounded-lg px-2 py-1", t.breadcrumbBtn)}
                >
                  {currentSection?.label ?? "Home"}
                </button>

                <ChevronRight className={cn("w-3.5 h-3.5 shrink-0", t.breadcrumbSep)} />

                {subsectionInfo ? (
                  <>
                    {/* Segment 2: Subsection label — opens subsection list */}
                    <button
                      onClick={() => { setShowSubsectionDropdown(v => !v); setSectionOpen(false) }}
                      className={cn("flex items-center gap-1 text-sm font-medium transition-colors whitespace-nowrap rounded-lg px-2 py-1", t.breadcrumbBtn)}
                    >
                      {subsectionInfo.subsection.label}
                      <motion.div animate={{ rotate: showSubsectionDropdown ? 180 : 0 }} transition={{ duration: 0.18 }}>
                        <ChevronDown className={cn("w-3.5 h-3.5", t.chevron)} />
                      </motion.div>
                    </button>

                    <ChevronRight className={cn("w-3.5 h-3.5 shrink-0", t.breadcrumbSep)} />

                    {/* Segment 3: Current page — opens current subsection items */}
                    <div className="relative">
                      <button
                        onClick={() => { setSectionOpen(v => !v); setShowSubsectionDropdown(false) }}
                        className={cn("flex items-center gap-1 text-sm font-bold transition-all rounded-lg px-2 py-1",
                          sectionOpen ? t.pageBtnOpen : t.pageBtn)}
                      >
                        {currentPage}
                        <motion.div animate={{ rotate: sectionOpen ? 180 : 0 }} transition={{ duration: 0.18 }}>
                          <ChevronDown className={cn("w-3.5 h-3.5", t.chevron)} />
                        </motion.div>
                      </button>

                      {/* Dropdown: items within current subsection */}
                      <AnimatePresence>
                        {sectionOpen && (
                          <motion.div {...dropdownMotion}
                            className={cn("absolute left-0 top-full mt-2 w-56 rounded-xl py-1.5 z-50 overflow-hidden", t.dropdown)}
                          >
                            <div className={cn("px-3 py-2 mb-1", t.dropHead)}>
                              <p className={cn("text-[10px] font-bold uppercase tracking-widest", t.dropHeadLabel)}>
                                {subsectionInfo.subsection.label}
                              </p>
                            </div>
                            {subsectionInfo.subsection.items.map(item => (
                              <DropdownItem key={item.id} id={item.id} label={item.label} />
                            ))}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    {/* Dropdown: all subsections of parent section */}
                    <AnimatePresence>
                      {showSubsectionDropdown && currentSection && (
                        <motion.div {...dropdownMotion}
                          className={cn("absolute left-0 top-full mt-2 w-56 rounded-xl py-1.5 z-50 overflow-hidden", t.dropdown)}
                        >
                          <div className={cn("px-3 py-2 mb-1", t.dropHead)}>
                            <p className={cn("text-[10px] font-bold uppercase tracking-widest", t.dropHeadLabel)}>Reports</p>
                          </div>
                          {/* Non-sortLast pages first */}
                          {sortedItems(currentSection.pages, true).filter(p => !p.sortLast).map(page => (
                            <DropdownItem key={page.id} id={page.id} label={page.label} />
                          ))}
                          {/* Subsection group labels */}
                          {currentSection.subsections
                            ?.filter(s => !s.hideFromDropdown)
                            .map(sub => (
                              <button key={sub.label} onClick={() => navigateTo(sub.items[0]?.id)}
                                className={cn("w-full flex items-center justify-between px-3 py-2.5 text-sm transition-colors text-left", t.dropItem)}>
                                {sub.label}
                              </button>
                            ))}
                          {/* sortLast pages go after subsections */}
                          {sortedItems(currentSection.pages, true).filter(p => p.sortLast).map(page => (
                            <DropdownItem key={page.id} id={page.id} label={page.label} />
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </>
                ) : parentPageId && parentPageLabel ? (
                  <>
                    {/* Segment 2: Parent page — navigates back */}
                    <button
                      onClick={() => onNavigate(parentPageId)}
                      className={cn("text-sm font-medium transition-colors whitespace-nowrap rounded-lg px-2 py-1", t.breadcrumbBtn)}
                    >
                      {parentPageLabel}
                    </button>

                    <ChevronRight className={cn("w-3.5 h-3.5 shrink-0", t.breadcrumbSep)} />

                    {/* Segment 3: Current sub-page (no dropdown) */}
                    <AnimatePresence mode="wait">
                      <motion.span
                        key={activeItem}
                        initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 6 }}
                        transition={{ duration: 0.18 }}
                        className={cn("text-sm font-bold whitespace-nowrap rounded-lg px-2 py-1", t.pageBtn)}
                      >
                        {currentPage}
                      </motion.span>
                    </AnimatePresence>
                  </>
                ) : (
                  /* Normal 2-segment breadcrumb with page dropdown - hide dropdown if only one page */
                  (() => {
                    const availablePages = sortedItems(
                      currentSection?.pages?.filter(p => !PAGE_PARENTS[p.id]),
                      true
                    )
                    const hasMultiplePages = availablePages.length > 1 || currentSection?.subsections

                    return hasMultiplePages ? (
                      <div className="relative">
                        <button
                          onClick={() => setSectionOpen(v => !v)}
                          className={cn("flex items-center gap-1 text-sm font-bold transition-all rounded-lg px-2 py-1",
                            sectionOpen ? t.pageBtnOpen : t.pageBtn)}
                        >
                          {currentPage}
                          <motion.div animate={{ rotate: sectionOpen ? 180 : 0 }} transition={{ duration: 0.18 }}>
                            <ChevronDown className={cn("w-3.5 h-3.5", t.chevron)} />
                          </motion.div>
                        </button>

                        <AnimatePresence>
                          {sectionOpen && currentSection && (
                            <motion.div {...dropdownMotion}
                              className={cn("absolute left-0 top-full mt-2 w-56 rounded-xl py-1.5 z-50 overflow-hidden", t.dropdown)}
                            >
                              <div className={cn("px-3 py-2 mb-1", t.dropHead)}>
                                <p className={cn("text-[10px] font-bold uppercase tracking-widest", t.dropHeadLabel)}>{currentSection.label}</p>
                              </div>

                              {currentSection.subsections ? (
                                <>
                                  {sortedItems(currentSection.pages, true).filter(p => !p.sortLast).map(page => (
                                    <DropdownItem key={page.id} id={page.id} label={page.label} />
                                  ))}
                                  {currentSection.subsections.filter(s => !s.hideFromDropdown).map(sub => (
                                    <button key={sub.label} onClick={() => navigateTo(sub.items[0]?.id)}
                                      className={cn("w-full flex items-center justify-between px-3 py-2.5 text-sm transition-colors text-left", t.dropItem)}>
                                      {sub.label}
                                    </button>
                                  ))}
                                  {sortedItems(currentSection.pages, true).filter(p => p.sortLast).map(page => (
                                    <DropdownItem key={page.id} id={page.id} label={page.label} />
                                  ))}
                                </>
                              ) : (
                                availablePages.map(page => (
                                  <DropdownItem key={page.id} id={page.id} label={page.label} />
                                ))
                              )}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    ) : (
                      /* Only one page - show as plain text without dropdown */
                      <span className={cn("text-sm font-bold whitespace-nowrap rounded-lg px-2 py-1", t.pageBtn)}>
                        {currentPage}
                      </span>
                    )
                  })()
                )}
              </>
            )}
          </div>
        </div>

        {/* Center: Search */}
        <div className="flex items-center justify-center">
          <div className={cn("flex items-center gap-2 px-3 py-1.5 rounded-xl w-72 transition-all", t.searchWrap)}>
            <Search className={cn("w-4 h-4 shrink-0", t.searchIcon)} />
            <input
              type="text"
              placeholder={placeholder}
              className={cn("bg-transparent border-none focus:ring-0 text-sm w-full outline-none", t.searchInput)}
            />
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-1 justify-end">
          <div ref={notifRef} className="relative">
            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
              onClick={() => setNotifOpen(v => !v)}
              className={cn("w-10 h-10 flex items-center justify-center rounded-xl transition-colors relative", t.iconBtn)}
            >
              <Bell className="w-5 h-5" />
              {hasNotif && (
                <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }}
                  className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full" />
              )}
            </motion.button>

            <AnimatePresence>
              {notifOpen && (
                <motion.div {...dropdownMotion}
                  className={cn("absolute right-0 top-full mt-2 w-80 rounded-xl z-50 overflow-hidden", t.dropdown)}
                >
                  <div className={cn("px-4 py-3 flex items-center justify-between", t.notifHead)}>
                    <p className={cn("text-sm font-bold", t.notifTitle)}>Notifications</p>
                    <button className="text-xs text-green-500 font-semibold hover:underline">Mark all read</button>
                  </div>
                  <div className={cn("divide-y", t.notifDivide)}>
                    {[
                      { title: "Budget alert",      body: "Enterprise Onboarding is at 100% budget.", time: "2m ago",  dot: "bg-red-500"   },
                      { title: "New timesheet",     body: "Sarah submitted timesheets for approval.",  time: "18m ago", dot: "bg-blue-500"  },
                      { title: "Project milestone", body: "Phoenix Redesign hit 80% completion.",      time: "1h ago",  dot: "bg-green-500" },
                    ].map((n, i) => (
                      <button key={i} className={cn("w-full flex items-start gap-3 px-4 py-3 transition-colors text-left", t.notifItemHover)}>
                        <span className={cn("w-2 h-2 rounded-full mt-1.5 shrink-0", n.dot)} />
                        <div className="flex-1 min-w-0">
                          <p className={cn("text-xs font-bold", t.notifItemTitle)}>{n.title}</p>
                          <p className={cn("text-xs mt-0.5 truncate", t.notifItemBody)}>{n.body}</p>
                        </div>
                        <span className={cn("text-[10px] shrink-0 mt-0.5", t.notifItemTime)}>{n.time}</span>
                      </button>
                    ))}
                  </div>
                  <div className={cn("px-4 py-2.5", t.notifFoot)}>
                    <button className="w-full text-xs text-green-500 font-semibold hover:underline text-center">View all notifications</button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
            className={cn("w-10 h-10 flex items-center justify-center rounded-xl transition-colors", t.iconBtn)}
          >
            <HelpCircle className="w-5 h-5" />
          </motion.button>

          <div className={cn("h-8 w-px mx-1", t.divider)} />

          <div
            className="relative"
            onMouseEnter={() => setShowTimerTooltip(true)}
            onMouseLeave={() => setShowTimerTooltip(false)}
          >
            <AnimatePresence>
              {showTimerTooltip && phase === "idle" && activeSeconds > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 4 }}
                  transition={{ duration: 0.12 }}
                  className={cn("absolute bottom-full mb-2 left-1/2 -translate-x-1/2 text-xs font-semibold px-3 py-1.5 rounded-lg whitespace-nowrap shadow-lg z-50 pointer-events-none", t.timerTooltip)}
                >
                  Idle · {fmt(activeSeconds)}
                  <span className={cn("absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent", t.timerArrow)} />
                </motion.div>
              )}
            </AnimatePresence>

            <motion.button
              whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
              onClick={handleTimerClick}
              className={cn(
                "relative flex items-center font-bold text-sm text-white rounded-xl overflow-hidden transition-shadow",
                isCollapsed ? "p-2.5" : "gap-2 px-4 py-2",
                isTimerRunning
                  ? "bg-green-600 shadow-lg shadow-green-600/30 hover:bg-green-700"
                  : isDark ? "shadow-lg shadow-[#4be277]/20" : "shadow-lg shadow-green-600/20"
              )}
              style={!isTimerRunning
                ? { background: isDark ? "linear-gradient(135deg,#4be277,#22c55e)" : "linear-gradient(135deg,#006e2f,#22c55e)" }
                : undefined}
            >
              {isTimerRunning && !isCollapsed && <span className="w-2 h-2 rounded-full bg-white/80 animate-pulse shrink-0" />}
              {isTimerRunning
                ? <Timer className={cn("shrink-0", isCollapsed ? "w-5 h-5" : "w-4 h-4")} />
                : <Play  className={cn("shrink-0 fill-white", isCollapsed ? "w-5 h-5 ml-0.5" : "w-4 h-4 ml-0.5")} />}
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
        </div>
      </header>

      <AnimatePresence>
        {showPopup && (
          <TimerPopup
            time={activeSeconds}
            isRunning={isTimerRunning}
            onToggle={() => void toggleTimer()}
            onClose={() => {
              if (phase === "idle") void setIdle()
              setShowPopup(false)
            }}
            fmt={fmt}
          />
        )}
      </AnimatePresence>
    </>
  )
}
