"use client"

import { useState, useEffect, useRef, useMemo, useCallback } from "react"
import { createPortal, flushSync } from "react-dom"
import { motion, AnimatePresence } from "framer-motion"
import {
  Bell, HelpCircle, ChevronRight, ChevronDown,
  ChevronUp, Play, Check, Timer,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useTheme } from "@/components/providers/theme-context"
import { useAuth } from "@/components/providers/auth-context"
import { useActivityTracking } from "@/components/activity/activity-tracking-context"
import {
  NAV_SECTIONS, getSectionForPage, getPageLabel, getSubsectionForPage,
  PAGE_PARENTS, sortedItems, type NavSection, type NavSubItem,
} from "./nav-sections"
import { dark, light } from "@/constants/ui/topbar"
import { canAccessAllSidebarTabs } from "@/lib/auth/member-role-access"
import { GlobalSearchBar } from "@/components/layout/global-search-bar"
import { NotifyToastHost } from "@/components/layout/notify-toast-host"
import { prefetchChunkForPage } from "@/components/app"
import { setTimerTask } from "@/lib/activity/timer-task-storage"
import { getCapturePreference } from "@/lib/activity/capture-preferences"
import { isScreenCaptureActive } from "@/lib/activity/screen-capture"
import { ScreenCaptureConsentDialog } from "@/components/activity/screen-capture-consent-dialog"

const TIMER_POPUP_NAME = "VirtualTrackerTimer"
const TIMER_POPUP_FEATURES =
  "width=400,height=100,popup=yes,menubar=no,toolbar=no,location=no,status=no,scrollbars=no,resizable=no,chrome=no"

function getDocumentPip() {
  return (window as Window & {
    documentPictureInPicture?: {
      window?: Window
      requestWindow: (opts: Record<string, unknown>) => Promise<Window>
    }
  }).documentPictureInPicture
}

function isUnsupportedBrowser(): boolean {
  const ua = navigator.userAgent
  return ua.includes('OPR') || ua.includes('Opera') || ua.includes('Comet')
}

function preparePipDocument(pip: Window) {
  document.querySelectorAll("style").forEach((node) => {
    pip.document.head.appendChild(node.cloneNode(true))
  })
  document.querySelectorAll('link[rel="stylesheet"]').forEach((node) => {
    const href = (node as HTMLLinkElement).href
    if (!href) return
    const link = pip.document.createElement("link")
    link.rel = "stylesheet"
    link.href = href
    pip.document.head.appendChild(link)
  })

  pip.document.documentElement.style.margin = "0"
  pip.document.documentElement.style.padding = "0"
  pip.document.documentElement.style.height = "100%"
  pip.document.documentElement.style.background = "transparent"
  pip.document.body.style.margin = "0"
  pip.document.body.style.padding = "0"
  pip.document.body.style.overflow = "hidden"
  pip.document.body.style.height = "100%"
  pip.document.body.style.background = "transparent"

  const container = pip.document.createElement("div")
  container.style.width = "100%"
  container.style.height = "100%"
  pip.document.body.appendChild(container)
  return container
}

interface TopbarProps {
  activeItem: string
  onNavigate: (id: string) => void
  isCollapsed?: boolean
  selectedTaskForTimer: any
}

// ---------------------------------------------------------------------------
// Inline PiP Timer widget – rendered into the Document PiP window via portal
// ---------------------------------------------------------------------------
function PipTimerWidget({
  activeSeconds,
  isTimerRunning,
  isDark,
  onToggle,
  onClose,
  taskName,
}: {
  activeSeconds: number
  isTimerRunning: boolean
  isDark: boolean
  onToggle: () => void
  onClose: () => void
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

  return (
    <div style={{
      background: bg, border: `1px solid ${border}`,
      padding: "12px 20px", display: "flex", flexDirection: "row",
      alignItems: "center", justifyContent: "space-between", gap: 16, width: "100%", height: "100%", boxSizing: "border-box",
      fontFamily: "Inter, system-ui, sans-serif",
      boxShadow: isDark ? "0 8px 32px rgba(0,0,0,0.5)" : "0 8px 32px rgba(0,0,0,0.12)",
    }}>
        {/* Status dot + label + task name */}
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
        </div>

        {/* Time display + button */}
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <span style={{
            fontSize: 28, fontWeight: 900, fontFamily: "monospace",
            letterSpacing: "-2px", color: text, fontVariantNumeric: "tabular-nums",
            whiteSpace: "nowrap",
          }}>
            {fmt(activeSeconds)}
          </span>

          {/* Toggle button */}
          <button
            onClick={onToggle}
            style={{
              width: 32, height: 32, borderRadius: 8,
              border: "none", cursor: "pointer",
              color: "#fff", display: "flex", alignItems: "center", justifyContent: "center",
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
              <span style={{ fontSize: 14, lineHeight: 1 }}>⏹</span>
            ) : (
              <span style={{ fontSize: 14, lineHeight: 1 }}>▶</span>
            )}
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

const dropdownMotion = {
  initial: { opacity: 0, y: -8, scale: 0.96 },
  animate: { opacity: 1, y: 0, scale: 1 },
  exit: { opacity: 0, y: -8, scale: 0.96 },
  transition: { duration: 0.15, ease: [0.22, 1, 0.36, 1] as const },
}

export function Topbar({ activeItem, onNavigate, isCollapsed = false, selectedTaskForTimer }: TopbarProps) {
  const { isDark } = useTheme()
  const t = isDark ? dark : light
  const { memberRole } = useAuth()
  const { phase, activeSeconds, isTimerRunning, isScreenRecording, startTracking, resumeTracking, toggleTimer, requestScreenCaptureForTimer } =
    useActivityTracking()

  const [showCaptureDialog, setShowCaptureDialog] = useState(false)
  const [pendingTimerAction, setPendingTimerAction] = useState<"start" | "resume" | null>(null)

  const [showPopup, setShowPopup] = useState(false)
  const [pipWindow, setPipWindow] = useState<Window | null>(null)
  const [pipContainer, setPipContainer] = useState<HTMLElement | null>(null)
  const [pipNotice, setPipNotice] = useState<string | null>(null)
  const timerPopupRef = useRef<Window | null>(null)
  const [showTimerTooltip, setShowTimerTooltip] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [sectionOpen, setSectionOpen] = useState(false)
  const [showSubsectionDropdown, setShowSubsectionDropdown] = useState(false)
  const [hasNotif] = useState(true)
  const sectionRef = useRef<HTMLDivElement>(null)
  const notifRef = useRef<HTMLDivElement>(null)

  const canAccessAllTabs = canAccessAllSidebarTabs(memberRole)

  // Show warning for unsupported browsers
  useEffect(() => {
    if (isUnsupportedBrowser()) {
      setPipNotice(
        "Picture-in-Picture may not work in Opera GX or Comet. The timer will open in a regular popup window instead."
      )
    }
  }, [])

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
  const currentPage = getPageLabel(activeItem)
  const subsectionInfoRaw = getSubsectionForPage(activeItem)
  // Filter subsection if parent section is not allowed
  const subsectionInfo = subsectionInfoRaw && allowedSectionIds.has(subsectionInfoRaw.section.id) ? subsectionInfoRaw : undefined
  const parentPageId = PAGE_PARENTS[activeItem] ?? null
  const parentPageLabel = parentPageId ? getPageLabel(parentPageId) : null

  useEffect(() => {
    function onDown(e: MouseEvent) {
      if (sectionRef.current && !sectionRef.current.contains(e.target as Node)) setSectionOpen(false)
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false)
    }
    document.addEventListener("mousedown", onDown)
    return () => document.removeEventListener("mousedown", onDown)
  }, [])

  function fmt(s: number) {
    const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`
  }

  function closeTimerPopup() {
    if (pipWindow && !pipWindow.closed) pipWindow.close()
    const dpp = getDocumentPip()
    if (dpp?.window && !dpp.window.closed) dpp.window.close()
    if (timerPopupRef.current && !timerPopupRef.current.closed) timerPopupRef.current.close()
    timerPopupRef.current = null
    setPipWindow(null)
    setPipContainer(null)
    setShowPopup(false)
  }

  function isTimerPopupOpen() {
    return Boolean(
      (pipWindow && !pipWindow.closed) ||
      (timerPopupRef.current && !timerPopupRef.current.closed),
    )
  }

  function openTimerPopupWindow(): Window | null {
    const existing = timerPopupRef.current
    if (existing && !existing.closed) {
      existing.focus()
      return existing
    }

    const taskNameParam = selectedTaskForTimer ? `&taskName=${encodeURIComponent(selectedTaskForTimer.title)}` : ""
    const popup = window.open(`/timer?popup=1${taskNameParam}`, TIMER_POPUP_NAME, TIMER_POPUP_FEATURES)
    if (!popup) return null

    timerPopupRef.current = popup
    popup.addEventListener("beforeunload", () => {
      timerPopupRef.current = null
      setShowPopup(false)
    })
    return popup
  }

  async function tryOpenDocumentPip(): Promise<Window | null> {
    const dpp = getDocumentPip()
    if (!dpp?.requestWindow) return null

    if (dpp.window && !dpp.window.closed) {
      dpp.window.close()
    }

    try {
      const pip = await dpp.requestWindow({
        width: 400,
        height: 100,
        disallowReturnToOpener: true,
      })

      // Prevent window resizing
      pip.document.body.style.overflow = "hidden"
      pip.document.documentElement.style.overflow = "hidden"

      const container = preparePipDocument(pip)

      pip.addEventListener("pagehide", () => {
        setPipWindow(null)
        setPipContainer(null)
        setShowPopup(false)
      })

      flushSync(() => {
        setPipWindow(pip)
        setPipContainer(container)
        setShowPopup(true)
      })

      return pip
    } catch (err) {
      console.warn("Document PiP unavailable, using popup window:", err)
      return null
    }
  }

  async function beginTimerSession(action: "start" | "resume"): Promise<void> {
    if (action === "start") await startTracking()
    else await resumeTracking()
    await openTimerPopup()
  }

  async function maybeRequestCapture(): Promise<void> {
    if (isScreenCaptureActive()) return
    const pref = getCapturePreference()
    if (pref === "never") return
    if (pref === "always") {
      await requestScreenCaptureForTimer()
    }
  }

  async function proceedAfterCaptureChoice(enableCapture: boolean): Promise<void> {
    const action = pendingTimerAction
    setShowCaptureDialog(false)
    setPendingTimerAction(null)
    if (!action) return

    if (enableCapture) {
      const result = await requestScreenCaptureForTimer()
      if (!result.ok && result.reason) {
        setPipNotice(result.reason)
      }
    }

    await beginTimerSession(action)
  }

  async function handleTimerClick() {
    if (isTimerPopupOpen()) {
      closeTimerPopup()
      return
    }

    if (!selectedTaskForTimer) {
      setPipNotice("Please select a task from the sidebar before starting the timer.")
      return
    }

    setTimerTask(selectedTaskForTimer)

    if (phase === "online") {
      const pref = getCapturePreference()
      if (pref === "ask" && !isScreenCaptureActive()) {
        setPendingTimerAction("start")
        setShowCaptureDialog(true)
        return
      }
      await maybeRequestCapture()
      await beginTimerSession("start")
      return
    }
    if (phase === "idle") {
      const pref = getCapturePreference()
      if (pref === "ask" && !isScreenCaptureActive()) {
        setPendingTimerAction("resume")
        setShowCaptureDialog(true)
        return
      }
      await maybeRequestCapture()
      await beginTimerSession("resume")
      return
    }
    await openTimerPopup()
  }

  const openTimerPopup = useCallback(async () => {
    if (isTimerPopupOpen()) return

    try {
      await tryOpenDocumentPip()
      return
    } catch (err) {
      console.warn("Document PiP unavailable, using popup window:", err)
    }

    const popup = openTimerPopupWindow()
    if (!popup) {
      setPipNotice(
        "Could not open the timer window. Allow pop-ups for localhost in Opera GX (Site settings → Pop-ups).",
      )
      return
    }

    setShowPopup(true)
  }, [pipWindow])

  function navigateTo(id: string) { onNavigate(id); setSectionOpen(false); setShowSubsectionDropdown(false) }

  function DropdownItem({ id, label }: { id: string; label: string }) {
    const isCur = activeItem === id
    return (
      <button
        onClick={() => navigateTo(id)}
        onMouseEnter={() => prefetchChunkForPage(id)}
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

        {/* Center: Global app search (navigation — not page data) */}
        <motion.div layout="position" className="flex items-center justify-center">
          <GlobalSearchBar
            onNavigate={onNavigate}
            canAccessAllTabs={canAccessAllTabs}
            activePageId={activeItem}
          />
        </motion.div>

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
                      { title: "Budget alert", body: "Enterprise Onboarding is at 100% budget.", time: "2m ago", dot: "bg-red-500" },
                      { title: "New timesheet", body: "Sarah submitted timesheets for approval.", time: "18m ago", dot: "bg-blue-500" },
                      { title: "Project milestone", body: "Phoenix Redesign hit 80% completion.", time: "1h ago", dot: "bg-green-500" },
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
                  initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.12 }}
                  className={cn("absolute top-full mt-2 left-1/2 -translate-x-1/2 text-xs font-semibold px-3 py-1.5 rounded-lg whitespace-nowrap shadow-lg z-50 pointer-events-none", t.timerTooltip)}
                >
                  Idle · {fmt(activeSeconds)}
                  <span className={cn("absolute bottom-full left-1/2 -translate-x-1/2 border-4 border-transparent", t.timerArrow)} />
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
              {isScreenRecording && !isCollapsed && (
                <span className="flex items-center gap-1 rounded-md bg-red-500/90 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white shrink-0">
                  <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
                  Rec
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
        </div>
      </header>

      {pipContainer && createPortal(
        <PipTimerWidget
          activeSeconds={activeSeconds}
          isTimerRunning={isTimerRunning}
          isDark={isDark}
          onToggle={() => void toggleTimer()}
          onClose={closeTimerPopup}
          taskName={selectedTaskForTimer?.title || "VirtualTracker OS Dashboard"}
        />,
        pipContainer
      )}

      <ScreenCaptureConsentDialog
        open={showCaptureDialog}
        onOpenChange={(open) => {
          setShowCaptureDialog(open)
          if (!open) setPendingTimerAction(null)
        }}
        onEnable={() => void proceedAfterCaptureChoice(true)}
        onSkip={() => void proceedAfterCaptureChoice(false)}
      />

      <NotifyToastHost
        message={pipNotice}
        onDismiss={() => setPipNotice(null)}
        title="Timer window blocked"
        tone="error"
      />
    </>
  )
}
