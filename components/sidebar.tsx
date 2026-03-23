"use client"

import { useState, useRef, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import * as ContextMenu from "@radix-ui/react-context-menu"
import {
  Star,
  ChevronLeft,
  ExternalLink,
  Eye,
  EyeOff,
  Plus,
  MoreVertical,
  User,
  LogOut,
  RefreshCw,
  Sun,
  Moon,
  Monitor,
  type LucideIcon,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { NAV_SECTIONS, type NavSection } from "./nav-sections"

// ─── Props ────────────────────────────────────────────────────────────────────

interface SidebarProps {
  isCollapsed: boolean
  onToggleCollapse: () => void
  activeItem: string
  onNavigate: (id: string) => void
}

// ─── Component ────────────────────────────────────────────────────────────────

export function Sidebar({ isCollapsed, onToggleCollapse, activeItem, onNavigate }: SidebarProps) {

  const [hiddenSections, setHiddenSections] = useState<Set<string>>(new Set())
  const [favorites, setFavorites]           = useState<Set<string>>(new Set())
  const [userMenuOpen, setUserMenuOpen]     = useState(false)
  const [theme, setTheme]                   = useState<"light" | "dark" | "system">("light")
  const userMenuRef                         = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function onDown(e: MouseEvent) {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node))
        setUserMenuOpen(false)
    }
    if (userMenuOpen) document.addEventListener("mousedown", onDown)
    return () => document.removeEventListener("mousedown", onDown)
  }, [userMenuOpen])

  function isSectionActive(section: NavSection) {
    return section.id === activeItem || section.pages.some(p => p.id === activeItem)
  }

  function handleSectionClick(section: NavSection) {
    const target = section.pages[0]?.id ?? section.id
    onNavigate(target)
  }

  function toggleHidden(id: string) {
    setHiddenSections(prev => { const s = new Set(prev); s.has(id) ? s.delete(id) : s.add(id); return s })
  }

  function toggleFavorite(id: string) {
    setFavorites(prev => { const s = new Set(prev); s.has(id) ? s.delete(id) : s.add(id); return s })
  }

  function openInNewTab(id: string) {
    window.open(`/${id.replace("-", "/")}`, "_blank")
  }

  const visibleSections = NAV_SECTIONS.filter(s => s.id !== "favorites" && !hiddenSections.has(s.id))

  const THEME_OPTIONS: { label: string; value: "light" | "dark" | "system"; icon: LucideIcon }[] = [
    { label: "Light",  value: "light",  icon: Sun     },
    { label: "Dark",   value: "dark",   icon: Moon    },
    { label: "System", value: "system", icon: Monitor },
  ]

  const USER_MENU = [
    { label: "Profile",     icon: User,      action: () => { onNavigate("profile");  setUserMenuOpen(false) }, danger: false },
    { label: "Settings",    icon: User,      action: () => { onNavigate("settings"); setUserMenuOpen(false) }, danger: false },
    { label: "Switch user", icon: RefreshCw, action: () => setUserMenuOpen(false),                            danger: false },
    { label: "Log out",     icon: LogOut,    action: () => setUserMenuOpen(false),                            danger: true  },
  ]

  return (
    <motion.aside
      initial={false}
      animate={{ width: isCollapsed ? 80 : 272 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      className="h-screen bg-slate-50 border-r border-slate-200 flex flex-col overflow-hidden shrink-0"
    >
      {/* ── Logo ── */}
      <div className={cn(
        "flex items-center pt-5 pb-4 shrink-0",
        isCollapsed ? "justify-center px-2" : "justify-between px-3"
      )}>
        {/* Logo text — animates width+opacity so it slides away cleanly */}
        <div className="overflow-hidden">
          <motion.div
            animate={{
              width: isCollapsed ? 0 : "auto",
              opacity: isCollapsed ? 0 : 1,
            }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="whitespace-nowrap"
          >
            <h1 className="text-[17px] font-bold tracking-tight text-slate-900 leading-tight">Hubstaff OS</h1>
            <p className="text-[9px] uppercase tracking-widest text-slate-400 font-bold leading-tight">Productivity Suite</p>
          </motion.div>
        </div>

        {/* Collapse toggle */}
        <button
          onClick={onToggleCollapse}
          className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-slate-200/70 transition-colors shrink-0"
        >
          <motion.div
            animate={{ rotate: isCollapsed ? 180 : 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
          >
            <ChevronLeft className="w-4 h-4 text-slate-400" />
          </motion.div>
        </button>
      </div>

      {/* ── Nav ── */}
      <nav
        className="flex-1 overflow-y-auto pt-2 pb-3 px-2"
        style={{ scrollbarWidth: "thin", scrollbarColor: "#cbd5e1 transparent" }}
      >
        <style>{`
          aside nav::-webkit-scrollbar { width: 3px; }
          aside nav::-webkit-scrollbar-track { background: transparent; }
          aside nav::-webkit-scrollbar-thumb { background-color: #cbd5e1; border-radius: 9999px; }
          aside nav::-webkit-scrollbar-thumb:hover { background-color: #94a3b8; }
          aside nav::-webkit-scrollbar-button { display: none; }
        `}</style>

        <div className="flex flex-col" style={{ gap: "6px" }}>
          {visibleSections.map(section => {
            const Icon     = section.icon
            const isActive = isSectionActive(section)
            const isFav    = favorites.has(section.id)

            return (
              <ContextMenu.Root key={section.id}>
                <ContextMenu.Trigger asChild>
                  <button
                    onClick={() => handleSectionClick(section)}
                    title={isCollapsed ? section.label : undefined}
                    className={cn(
                      "relative w-full flex items-center rounded-xl text-sm font-medium tracking-tight transition-colors duration-150 group",
                      "px-2.5 py-2.5",
                      // centre icon when collapsed
                      isCollapsed && "justify-center",
                      isActive
                        ? "bg-white shadow-sm text-green-700 font-semibold"
                        : "text-slate-500 hover:text-slate-900 hover:bg-white/70 hover:shadow-sm"
                    )}
                  >
                    {/* Collapsed active left bar */}
                    {isActive && (
                      <motion.span
                        className="absolute left-0 top-1/2 -translate-y-1/2 w-1 bg-green-500 rounded-r-full"
                        animate={{ height: isActive ? 24 : 0, opacity: isCollapsed ? 1 : 0 }}
                        transition={{ type: "spring", stiffness: 300, damping: 30 }}
                      />
                    )}

                    {/* Icon — always present, gap handled by label width */}
                    <Icon className={cn(
                      "shrink-0 transition-colors w-5 h-5",
                      isActive
                        ? "text-green-600"
                        : isFav
                        ? "text-amber-400"
                        : "text-slate-400 group-hover:text-slate-600"
                    )} />

                    {/* Label — animates width+opacity, marginLeft creates the icon gap */}
                    <div className="overflow-hidden">
                      <motion.span
                        animate={{
                          width: isCollapsed ? 0 : "auto",
                          opacity: isCollapsed ? 0 : 1,
                          marginLeft: isCollapsed ? 0 : 10,
                        }}
                        transition={{ type: "spring", stiffness: 300, damping: 30 }}
                        className="block whitespace-nowrap text-left"
                      >
                        {section.label}
                      </motion.span>
                    </div>

                    {/* Favourite star — only in expanded */}
                    {isFav && section.id !== "favorites" && (
                      <motion.div
                        animate={{ opacity: isCollapsed ? 0 : 1, width: isCollapsed ? 0 : "auto" }}
                        transition={{ type: "spring", stiffness: 300, damping: 30 }}
                        className="overflow-hidden shrink-0"
                      >
                        <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                      </motion.div>
                    )}
                  </button>
                </ContextMenu.Trigger>

                <ContextMenu.Portal>
                  <ContextMenu.Content className="min-w-[190px] bg-white rounded-xl shadow-xl border border-slate-100 p-1.5 z-50 animate-in fade-in-0 zoom-in-95">
                    <ContextMenu.Item onClick={() => toggleFavorite(section.id)}
                      className="flex items-center gap-2.5 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer outline-none transition-colors">
                      <Star className={cn("w-4 h-4", isFav ? "text-amber-400 fill-amber-400" : "text-slate-400")} />
                      {isFav ? "Remove from Favorites" : "Add to Favorites"}
                    </ContextMenu.Item>
                    <ContextMenu.Item onClick={() => openInNewTab(section.id)}
                      className="flex items-center gap-2.5 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer outline-none transition-colors">
                      <ExternalLink className="w-4 h-4 text-slate-400" />
                      Open in New Tab
                    </ContextMenu.Item>
                    <ContextMenu.Separator className="h-px bg-slate-100 my-1" />
                    <ContextMenu.Item onClick={() => toggleHidden(section.id)}
                      className="flex items-center gap-2.5 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer outline-none transition-colors">
                      <EyeOff className="w-4 h-4 text-slate-400" />
                      Hide from Sidebar
                    </ContextMenu.Item>
                  </ContextMenu.Content>
                </ContextMenu.Portal>
              </ContextMenu.Root>
            )
          })}
        </div>

        {/* Hidden recovery */}
        {hiddenSections.size > 0 && !isCollapsed && (
          <div className="mt-4 pt-3 border-t border-slate-200/60">
            <p className="text-[9px] font-bold uppercase tracking-widest text-slate-400 px-2 mb-2">Hidden</p>
            {Array.from(hiddenSections).map(id => {
              const section = NAV_SECTIONS.find(s => s.id === id)
              if (!section) return null
              const Icon = section.icon
              return (
                <button key={id} onClick={() => toggleHidden(id)}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm text-slate-400 hover:text-slate-700 hover:bg-white/70 transition-colors">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="flex-1 text-left truncate">{section.label}</span>
                  <Eye className="w-3.5 h-3.5 shrink-0" />
                </button>
              )
            })}
          </div>
        )}
      </nav>

      {/* ── Bottom ── */}
      <div className="px-2 pb-4 pt-3 border-t border-slate-200/50 space-y-3 shrink-0">

        {/* Add Task */}
        <button
          className="relative w-full flex items-center justify-center py-2.5 rounded-xl text-sm font-bold text-white transition-all duration-200 hover:scale-[1.02] active:scale-95 overflow-hidden group"
          style={{ background: "linear-gradient(to bottom right, #006e2f, #22c55e)", boxShadow: "0 8px 20px rgba(0,110,47,0.25)" }}
          onMouseEnter={e => (e.currentTarget.style.boxShadow = "0 14px 32px rgba(0,110,47,0.45)")}
          onMouseLeave={e => (e.currentTarget.style.boxShadow = "0 8px 20px rgba(0,110,47,0.25)")}
        >
          <span className="absolute inset-0 bg-white opacity-0 group-hover:opacity-[0.18] transition-opacity duration-200 rounded-xl pointer-events-none" />
          <span className="absolute inset-0 rounded-xl ring-0 group-hover:ring-2 group-hover:ring-white/40 transition-all duration-200 pointer-events-none" />
          <Plus className="w-4 h-4 shrink-0 relative z-10" />
          {/* Label — gap created by marginLeft so no space reserved when hidden */}
          <div className="overflow-hidden relative z-10">
            <motion.span
              animate={{
                width: isCollapsed ? 0 : "auto",
                opacity: isCollapsed ? 0 : 1,
                marginLeft: isCollapsed ? 0 : 8,
              }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="block whitespace-nowrap"
            >
              Add Task
            </motion.span>
          </div>
        </button>

        {/* User card */}
        <div ref={userMenuRef} className="relative">
          <div className={cn(
            "flex items-center rounded-xl bg-slate-100/60 overflow-hidden",
            isCollapsed ? "justify-center p-2" : "px-2 py-2"
          )}>
            {/* Avatar — always same size, centred when collapsed */}
            <img
              src="https://api.dicebear.com/7.x/avataaars/svg?seed=Alex"
              alt="Alex Rivera"
              className="w-8 h-8 rounded-full border-2 border-white shadow-sm shrink-0 bg-slate-200"
            />
            {/* Name + role — flex-1 pushes 3-dot to far right */}
            <div className="overflow-hidden flex-1 min-w-0">
              <motion.div
                animate={{
                  width: isCollapsed ? 0 : "auto",
                  opacity: isCollapsed ? 0 : 1,
                  marginLeft: isCollapsed ? 0 : 10,
                }}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
                className="whitespace-nowrap min-w-0"
              >
                <p className="text-xs font-bold text-slate-900 truncate leading-none">Alex Rivera</p>
                <p className="text-[10px] text-slate-500 truncate mt-0.5">Admin Account</p>
              </motion.div>
            </div>
            {/* 3-dot — fades in */}
            <motion.div
              animate={{ opacity: isCollapsed ? 0 : 1, width: isCollapsed ? 0 : "auto" }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="overflow-hidden shrink-0"
            >
              <button
                onClick={() => setUserMenuOpen(v => !v)}
                className={cn(
                  "p-1 rounded-md transition-colors cursor-pointer",
                  userMenuOpen ? "bg-slate-200 text-slate-700" : "hover:bg-slate-200/70 text-slate-400"
                )}
              >
                <MoreVertical className="w-4 h-4" />
              </button>
            </motion.div>
          </div>

          <AnimatePresence>
            {userMenuOpen && !isCollapsed && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 8 }} animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 8 }} transition={{ duration: 0.15, ease: [0.22, 1, 0.36, 1] }}
                className="absolute bottom-full mb-2 left-0 right-0 bg-white rounded-xl shadow-2xl border border-slate-100 overflow-hidden z-50"
              >
                <div className="flex items-center gap-2.5 px-3 py-3 border-b border-slate-100 bg-slate-50/60">
                  <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Alex" alt="Alex Rivera"
                    className="w-8 h-8 rounded-full border-2 border-white shadow-sm shrink-0 bg-slate-200" />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-900 truncate leading-none">Alex Rivera</p>
                    <p className="text-[10px] text-slate-500 truncate mt-0.5">alex@company.com</p>
                  </div>
                </div>
                <div className="p-1.5 space-y-0.5">
                  {USER_MENU.map(m => {
                    const MIcon = m.icon
                    return (
                      <button key={m.label} onClick={m.action}
                        className={cn("w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors text-left",
                          m.danger ? "text-red-500 hover:bg-red-50" : "text-slate-700 hover:bg-slate-100")}>
                        <MIcon className={cn("w-4 h-4 shrink-0", m.danger ? "text-red-400" : "text-slate-400")} />
                        {m.label}
                      </button>
                    )
                  })}
                </div>
                <div className="px-3 py-2.5 border-t border-slate-100 bg-slate-50/40">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-2">Theme</p>
                  <div className="flex items-center gap-1.5">
                    {THEME_OPTIONS.map(t => {
                      const TIcon = t.icon
                      const active = theme === t.value
                      return (
                        <button key={t.value} onClick={() => setTheme(t.value)}
                          className={cn("flex-1 flex items-center justify-center gap-1 py-1.5 rounded-lg text-xs font-semibold transition-all",
                            active ? "bg-green-600 text-white shadow-sm" : "text-slate-500 hover:bg-slate-200/60 bg-slate-100")}>
                          <TIcon className="w-3.5 h-3.5" />
                          <span className="text-[11px]">{t.label}</span>
                        </button>
                      )
                    })}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.aside>
  )
}
