"use client"

import { useState, useRef, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import * as ContextMenu from "@radix-ui/react-context-menu"
import {
  Star, ChevronLeft, ExternalLink, Eye, EyeOff, Plus,
  MoreVertical, User, LogOut, RefreshCw, Sun, Moon, Monitor,
  type LucideIcon,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useTheme } from "@/components/theme-context"
import { NAV_SECTIONS, type NavSection } from "./nav-sections"

interface SidebarProps {
  isCollapsed: boolean
  onToggleCollapse: () => void
  activeItem: string
  onNavigate: (id: string) => void
}

type Theme = "light" | "dark" | "system"

const THEME_OPTIONS: { label: string; value: Theme; icon: LucideIcon }[] = [
  { label: "Light",  value: "light",  icon: Sun     },
  { label: "Dark",   value: "dark",   icon: Moon    },
  { label: "System", value: "system", icon: Monitor },
]

const dark = {
  aside:        "bg-[#151b2d]",
  text:         "text-[#dce1fb]",
  textMuted:    "text-[#bccbb9]",
  iconActive:   "text-[#4be277]",
  iconDefault:  "text-[#bccbb9]",
  itemActive:   "bg-[#191f31] text-[#4be277] font-semibold",
  itemHover:    "hover:bg-[#191f31]/60 hover:text-[#dce1fb]",
  itemInactive: "text-[#bccbb9]",
  bar:          "bg-[#4be277]",
  userCard:     "bg-[#191f31]/60",
  userMenu:     "bg-[#191f31] border border-[#3d4a3d]/40 shadow-[0_8px_40px_0_rgba(75,226,119,0.06)]",
  userMenuHead: "border-b border-[#3d4a3d]/40 bg-[#151b2d]/60",
  userMenuFoot: "border-t border-[#3d4a3d]/40 bg-[#151b2d]/40",
  sep:          "bg-[#3d4a3d]/70",
  contextMenu:  "bg-[#191f31] border-[#3d4a3d]/40",
  contextItem:  "text-[#dce1fb] hover:bg-[#2e3447]",
  addTaskFrom:  "#4be277",
  addTaskTo:    "#22c55e",
  addTaskText:  "text-[#0c1324]",
  themeActive:  "bg-[#4be277] text-[#0c1324]",
  themeInactive:"bg-[#2e3447] text-[#bccbb9] hover:bg-[#3d4a3d]/60",
  logoTitle:    "text-[#dce1fb]",
  logoSub:      "text-[#bccbb9]",
  collapseBtn:  "hover:bg-[#191f31]/80",
  hiddenBorder: "border-[#3d4a3d]/50",
  scrollThumb:  "#3d4a3d",
}

const light = {
  aside:        "bg-[#f0f4f8]",
  text:         "text-[#171c1f]",
  textMuted:    "text-[#171c1f]/60",
  iconActive:   "text-[#6b38d4]",
  iconDefault:  "text-[#171c1f]/60",
  itemActive:   "bg-[#e4e9ed] text-[#6b38d4] font-semibold",
  itemHover:    "hover:bg-[#e4e9ed] hover:text-[#171c1f]",
  itemInactive: "text-[#171c1f]/60",
  bar:          "bg-[#6b38d4]",
  userCard:     "bg-[#f6fafe]",
  userMenu:     "bg-[#f6fafe] shadow-xl",
  userMenuHead: "border-b border-[#e4e9ed] bg-[#f6fafe]",
  userMenuFoot: "border-t border-[#e4e9ed] bg-[#f6fafe]",
  sep:          "bg-[#e4e9ed]",
  contextMenu:  "bg-[#f6fafe] shadow-xl",
  contextItem:  "text-[#171c1f] hover:bg-[#e4e9ed]",
  addTaskFrom:  "#6b38d4",
  addTaskTo:    "#8b5cf6",
  addTaskText:  "text-white",
  themeActive:  "bg-[#6b38d4] text-white",
  themeInactive:"bg-[#f6fafe] text-[#171c1f] hover:bg-[#e4e9ed]",
  logoTitle:    "text-[#171c1f]",
  logoSub:      "text-[#171c1f]/60",
  collapseBtn:  "hover:bg-[#e4e9ed]",
  hiddenBorder: "border-[#e4e9ed]",
  scrollThumb:  "#cbc3d7",
}

function Divider({ sep }: { sep: string }) {
  return (
    <div className="flex justify-center py-1.5">
      <div className={cn("h-px w-[91%] rounded-full", sep)} />
    </div>
  )
}

export function Sidebar({ isCollapsed, onToggleCollapse, activeItem, onNavigate }: SidebarProps) {
  const { theme, setTheme, isDark } = useTheme()
  const t = isDark ? dark : light

  const [hiddenSections, setHiddenSections] = useState<Set<string>>(new Set())
  const [favorites, setFavorites]           = useState<Set<string>>(new Set())
  const [userMenuOpen, setUserMenuOpen]     = useState(false)
  const userMenuRef                         = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function onDown(e: MouseEvent) {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node))
        setUserMenuOpen(false)
    }
    if (userMenuOpen) document.addEventListener("mousedown", onDown)
    return () => document.removeEventListener("mousedown", onDown)
  }, [userMenuOpen])

  const isSectionActive = (s: NavSection) =>
    s.id === activeItem || s.pages.some(p => p.id === activeItem)

  const toggleSet = (setter: React.Dispatch<React.SetStateAction<Set<string>>>, id: string) =>
    setter(prev => { const s = new Set(prev); s.has(id) ? s.delete(id) : s.add(id); return s })

  const visibleSections = NAV_SECTIONS.filter(s => s.id !== "favorites" && !hiddenSections.has(s.id))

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
      className={cn("h-screen flex flex-col overflow-visible shrink-0 relative transition-colors duration-300", t.aside)}
    >
      <div className="flex items-center justify-between px-3 pt-5 pb-4 shrink-0">
        <AnimatePresence initial={false}>
          {!isCollapsed && (
            <motion.div key="logo" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }} className="whitespace-nowrap overflow-hidden min-w-0">
              <h1
                className={cn("text-[24px] tracking-tight leading-none", t.logoTitle)}
                style={{ fontFamily: "'Exo 2', system-ui, sans-serif", fontWeight: 500 }}
              >
                Virtual Tracker <span style={{ fontSize: '16px', fontWeight: 600 }}>OS</span>
              </h1>
              <p
                className={cn("text-[9px] uppercase tracking-widest font-medium leading-tight mt-0.5", t.logoSub)}
                style={{ paddingLeft: '1px' }}
              >
                Productivity Suite
              </p>
            </motion.div>
          )}
        </AnimatePresence>
        <button onClick={onToggleCollapse} className={cn("w-7 h-7 flex items-center justify-center rounded-lg transition-colors shrink-0", t.collapseBtn, isCollapsed && "mx-auto")}>
          <motion.div animate={{ rotate: isCollapsed ? 180 : 0 }} transition={{ type: "spring", stiffness: 300, damping: 30 }}>
            <ChevronLeft className={cn("w-4 h-4", t.textMuted)} />
          </motion.div>
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto pt-2 pb-3 px-2" style={{ scrollbarWidth: "thin", scrollbarColor: `${t.scrollThumb} transparent` }}>
        <style>{`
          aside nav::-webkit-scrollbar { width: 3px; }
          aside nav::-webkit-scrollbar-track { background: transparent; }
          aside nav::-webkit-scrollbar-thumb { background-color: ${t.scrollThumb}; border-radius: 9999px; }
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
                    onClick={() => onNavigate(section.pages[0]?.id ?? section.id)}
                    title={isCollapsed ? section.label : undefined}
                    className={cn(
                      "relative w-full flex items-center rounded-xl text-sm font-medium tracking-tight transition-colors duration-150 group",
                      isCollapsed ? "justify-center p-2.5" : "px-3 py-2.5 gap-2.5",
                      isActive ? t.itemActive : cn(t.itemInactive, t.itemHover)
                    )}
                  >
                    {isActive && isCollapsed && <span className={cn("absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 rounded-r-full", t.bar)} />}
                    <Icon className={cn("shrink-0 w-[18px] h-[18px] transition-colors", isActive ? t.iconActive : isFav ? "text-amber-400" : cn(t.iconDefault, "group-hover:text-inherit"))} />
                    {!isCollapsed && (
                      <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.15 }} className="flex-1 text-left truncate">
                        {section.label}
                      </motion.span>
                    )}
                    {!isCollapsed && isFav && section.id !== "favorites" && <Star className="w-3 h-3 text-amber-400 fill-amber-400 shrink-0" />}
                  </button>
                </ContextMenu.Trigger>

                <ContextMenu.Portal>
                  <ContextMenu.Content className={cn("min-w-[190px] rounded-xl shadow-xl border p-1.5 z-[60] animate-in fade-in-0 zoom-in-95", t.contextMenu)}>
                    <ContextMenu.Item onClick={() => toggleSet(setFavorites, section.id)}
                      className={cn("flex items-center gap-2.5 px-3 py-2 text-sm rounded-lg cursor-pointer outline-none transition-colors", t.contextItem)}>
                      <Star className={cn("w-4 h-4", isFav ? "text-amber-400 fill-amber-400" : t.iconDefault)} />
                      {isFav ? "Remove from Favorites" : "Add to Favorites"}
                    </ContextMenu.Item>
                    <ContextMenu.Item onClick={() => window.open(`/${section.id.replace("-", "/")}`, "_blank")}
                      className={cn("flex items-center gap-2.5 px-3 py-2 text-sm rounded-lg cursor-pointer outline-none transition-colors", t.contextItem)}>
                      <ExternalLink className={cn("w-4 h-4", t.iconDefault)} />
                      Open in New Tab
                    </ContextMenu.Item>
                    <ContextMenu.Separator className={cn("h-px my-1 mx-3", t.sep)} />
                    <ContextMenu.Item onClick={() => toggleSet(setHiddenSections, section.id)}
                      className={cn("flex items-center gap-2.5 px-3 py-2 text-sm rounded-lg cursor-pointer outline-none transition-colors", t.contextItem)}>
                      <EyeOff className={cn("w-4 h-4", t.iconDefault)} />
                      Hide from Sidebar
                    </ContextMenu.Item>
                  </ContextMenu.Content>
                </ContextMenu.Portal>
              </ContextMenu.Root>
            )
          })}
        </div>

        {hiddenSections.size > 0 && !isCollapsed && (
          <div className={cn("mt-4 pt-3 border-t", t.hiddenBorder)}>
            <p className={cn("text-[9px] font-bold uppercase tracking-widest px-2 mb-2", t.textMuted)}>Hidden</p>
            {Array.from(hiddenSections).map(id => {
              const section = NAV_SECTIONS.find(s => s.id === id)
              if (!section) return null
              const Icon = section.icon
              return (
                <button key={id} onClick={() => toggleSet(setHiddenSections, id)}
                  className={cn("w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm transition-colors", t.textMuted, t.itemHover)}>
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="flex-1 text-left truncate">{section.label}</span>
                  <Eye className="w-3.5 h-3.5 shrink-0" />
                </button>
              )
            })}
          </div>
        )}
      </nav>

      <div className="px-2 pb-4 pt-1 shrink-0">
        <Divider sep={t.sep} />

        <div className="mt-3 space-y-3">
          <button
            className={cn("relative w-full flex items-center justify-center py-2.5 rounded-xl text-sm font-bold transition-all duration-200 hover:scale-[1.02] active:scale-95 overflow-hidden group", t.addTaskText)}
            style={{ background: `linear-gradient(135deg, ${t.addTaskFrom}, ${t.addTaskTo})` }}
          >
            <span className="absolute inset-0 bg-white opacity-0 group-hover:opacity-[0.12] transition-opacity duration-200 rounded-xl pointer-events-none" />
            <Plus className="w-4 h-4 shrink-0 relative z-10" />
            {!isCollapsed && (
              <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.15 }} className="ml-2 whitespace-nowrap relative z-10">
                Add Task
              </motion.span>
            )}
          </button>

          <div ref={userMenuRef} className="relative">
            <div className={cn("flex items-center rounded-xl", t.userCard, isCollapsed ? "justify-center p-2" : "px-2 py-2")}>
              <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Alex" alt="Alex Rivera" className="w-8 h-8 rounded-full border-2 border-white/20 shrink-0 bg-slate-200" />
              {!isCollapsed && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.15 }} className="flex-1 min-w-0 ml-2.5">
                  <p className={cn("text-xs font-bold truncate leading-none", t.text)}>Alex Rivera</p>
                  <p className={cn("text-[10px] truncate mt-0.5", t.textMuted)}>Admin Account</p>
                </motion.div>
              )}
              {!isCollapsed && (
                <button
                  onClick={() => setUserMenuOpen(v => !v)}
                  className={cn("shrink-0 p-1 rounded-md transition-colors cursor-pointer ml-auto", t.textMuted, userMenuOpen ? "opacity-100" : "opacity-60 hover:opacity-100")}
                >
                  <MoreVertical className="w-4 h-4" />
                </button>
              )}
            </div>

            <AnimatePresence>
              {userMenuOpen && !isCollapsed && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: 8 }} animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 8 }} transition={{ duration: 0.15, ease: [0.22, 1, 0.36, 1] }}
                  className={cn("absolute bottom-full mb-2 left-0 right-0 rounded-xl overflow-hidden z-[60]", t.userMenu)}
                >
                  <div className={cn("flex items-center gap-2.5 px-3 py-3", t.userMenuHead)}>
                    <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Alex" alt="Alex Rivera" className="w-8 h-8 rounded-full border-2 border-white/20 shrink-0 bg-slate-200" />
                    <div className="min-w-0">
                      <p className={cn("text-xs font-bold truncate leading-none", t.text)}>Alex Rivera</p>
                      <p className={cn("text-[10px] truncate mt-0.5", t.textMuted)}>alex@company.com</p>
                    </div>
                  </div>

                  <div className="p-1.5 space-y-0.5">
                    {USER_MENU.map(m => {
                      const MIcon = m.icon
                      return (
                        <button key={m.label} onClick={m.action}
                          className={cn("w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors text-left",
                            m.danger ? "text-red-400 hover:bg-red-500/10" : t.contextItem)}>
                          <MIcon className={cn("w-4 h-4 shrink-0", m.danger ? "text-red-400" : t.iconDefault)} />
                          {m.label}
                        </button>
                      )
                    })}
                  </div>

                  <div className={cn("px-3 py-2.5", t.userMenuFoot)}>
                    <p className={cn("text-[10px] font-bold uppercase tracking-widest mb-2", t.textMuted)}>Theme</p>
                    <div className="flex items-center gap-1.5">
                      {THEME_OPTIONS.map(opt => {
                        const TIcon = opt.icon
                        return (
                          <button
                            key={opt.value}
                            onMouseDown={e => {
                              e.stopPropagation()
                              setTheme(opt.value)
                            }}
                            className={cn(
                              "flex-1 flex items-center justify-center gap-1 py-1.5 rounded-lg text-xs font-semibold transition-all",
                              theme === opt.value ? t.themeActive : t.themeInactive
                            )}
                          >
                            <TIcon className="w-3.5 h-3.5" />
                            <span className="text-[11px]">{opt.label}</span>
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
      </div>
    </motion.aside>
  )
}