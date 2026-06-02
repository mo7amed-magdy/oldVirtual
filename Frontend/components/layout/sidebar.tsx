"use client"

import { useState, useRef, useEffect, useMemo } from "react"
import { motion, AnimatePresence } from "framer-motion"
import * as ContextMenu from "@radix-ui/react-context-menu"
import {
  Star, ChevronLeft, ExternalLink, Eye, EyeOff, Plus,
  MoreVertical, User, LogOut, RefreshCw, Sun, Moon, Monitor,
  Clock, Check, X, type LucideIcon,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useTheme } from "@/components/providers/theme-context"
import { useAuth } from "@/components/providers/auth-context"
import { UserAvatarImage } from "@/components/ui/user-avatar-image"
import { NAV_SECTIONS, type NavSection, type NavSubItem } from "./nav-sections"
import { THEME_OPTIONS, USER_MENU, dark, light, type ThemeColors, type UserMenuAction } from "@/constants/ui/sidebar"
import { prefetchChunkForPage } from "@/components/app"
import { canAccessAllSidebarTabs } from "@/lib/auth/member-role-access"
import { getTasks } from "@/lib/api/tasks"
import { setTimerTask } from "@/lib/activity/timer-task-storage"

interface SidebarProps {
  isCollapsed: boolean
  onToggleCollapse: () => void
  activeItem: string
  onNavigate: (id: string) => void
  selectedTaskForTimer: any
  setSelectedTaskForTimer: (task: any) => void
}

function Divider({ sep }: { sep: string }) {
  return (
    <div className="flex justify-center py-1.5">
      <div className={cn("h-px w-[91%] rounded-full", sep)} />
    </div>
  )
}

export function Sidebar({ isCollapsed, onToggleCollapse, activeItem, onNavigate, selectedTaskForTimer, setSelectedTaskForTimer }: SidebarProps) {
  const { theme, setTheme, isDark } = useTheme()
  const { user, profile, logout, memberRole, memberId } = useAuth()
  const t = isDark ? dark : light

  const userDisplayName = user?.displayName || "User"
  const userEmail = user?.email || ""
  const userAvatar =
    profile?.photoURL || user?.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${userDisplayName}`

  const [hiddenSections, setHiddenSections] = useState<Set<string>>(new Set())
  const [favorites, setFavorites]           = useState<Set<string>>(new Set())
  const [userMenuOpen, setUserMenuOpen]     = useState(false)
  const userMenuRef                         = useRef<HTMLDivElement>(null)
  const [taskSelectorOpen, setTaskSelectorOpen] = useState(false)
  const [assignedTasks, setAssignedTasks] = useState<any[]>([])
  const taskSelectorRef = useRef<HTMLDivElement>(null)

  const canAccessAllTabs = canAccessAllSidebarTabs(memberRole)

  useEffect(() => {
    function onDown(e: MouseEvent) {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node))
        setUserMenuOpen(false)
      if (taskSelectorRef.current && !taskSelectorRef.current.contains(e.target as Node))
        setTaskSelectorOpen(false)
    }
    if (userMenuOpen || taskSelectorOpen) document.addEventListener("mousedown", onDown)
    return () => document.removeEventListener("mousedown", onDown)
  }, [userMenuOpen, taskSelectorOpen])

  useEffect(() => {
    async function fetchAssignedTasks() {
      if (!memberId) {
        setAssignedTasks([])
        return
      }
      try {
        const tasks = await getTasks({ assignedTo: memberId })
        const openTasks = tasks.filter((task) => task.status !== "done")
        setAssignedTasks(openTasks)
      } catch (error) {
        console.error("Failed to fetch assigned tasks:", error)
        setAssignedTasks([])
      }
    }
    if (taskSelectorOpen || memberId) {
      void fetchAssignedTasks()
    }
  }, [memberId, taskSelectorOpen])

  const isSectionActive = (s: NavSection) =>
    s.id === activeItem || s.pages?.some(p => p.id === activeItem) || false

  const toggleSet = (setter: React.Dispatch<React.SetStateAction<Set<string>>>, id: string) =>
    setter(prev => { const s = new Set(prev); s.has(id) ? s.delete(id) : s.add(id); return s })

  // Filter sections based on role
  // Non-privileged users (not owner, admin, super admin, manager, super manager)
  // can only see Dashboard, People, Activity, Settings by default.
  // Employees can also see Tasks.
  const visibleSections = useMemo(() => {
    let sections = NAV_SECTIONS.filter(s => s.id !== "favorites" && !hiddenSections.has(s.id))

    if (!canAccessAllTabs) {
      // Show only Dashboard, People, Activity, Settings sections
      const allowedSectionIds = new Set(["dashboard", "people", "activity", "settings"])

      // Check if user is at least an employee to see Tasks
      // Roles are lowercase without spaces in logic, let's just do a simple rank check
      const ROLE_RANK: Record<string, number> = {
        superadmin: 100, admin: 90, owner: 85, supermanager: 80, manager: 70, client: 60,
        employeel2: 50, employeel1: 40, employeel0: 30, employee: 30, viewer: 20, user: 10,
      }
      const roleKey = (memberRole || "").trim().toLowerCase().replace(/\s+/g, "")
      const rank = ROLE_RANK[roleKey] ?? -1
      const canSeeTasks = rank >= 30 // Employee L0 and above

      if (canSeeTasks) {
        allowedSectionIds.add("project-management")
      }

      sections = sections.filter(s => allowedSectionIds.has(s.id))

      // For Dashboard, only show General page (no Command Center)
      // For Project Management, only show Tasks page if they can't access all tabs
      sections = sections.map(s => {
        if (s.id === "dashboard") {
          return {
            ...s,
            pages: s.pages?.filter((p: NavSubItem) => p.id === "general")
          }
        }
        if (s.id === "project-management") {
          return {
            ...s,
            pages: s.pages?.filter((p: NavSubItem) => p.id === "pm-tasks")
          }
        }
        return s
      })
    }

    return sections
  }, [hiddenSections, canAccessAllTabs, memberRole])

  const handleUserMenuAction = (action: UserMenuAction) => {
    switch (action) {
      case "profile":
        onNavigate("profile")
        break
      case "settings":
        onNavigate("settings-all")
        break
      case "switch":
        break
      case "logout":
        logout()
        break
    }
    setUserMenuOpen(false)
  }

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
                    onClick={() => onNavigate(section.pages?.[0]?.id ?? section.id)}
                    onMouseEnter={() => prefetchChunkForPage(section.pages?.[0]?.id ?? section.id)}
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
                  <ContextMenu.Content className={cn("min-w-[190px] rounded-xl shadow-xl border p-1.5 z-60 animate-in fade-in-0 zoom-in-95", t.contextMenu)}>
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
          <div ref={taskSelectorRef} className="relative">
            <button
              onClick={() => setTaskSelectorOpen(v => !v)}
              className={cn("relative w-full flex items-center justify-center py-2.5 rounded-xl text-sm font-bold transition-all duration-200 hover:scale-[1.02] active:scale-95 overflow-hidden group", t.addTaskText)}
              style={{ background: `linear-gradient(135deg, ${t.addTaskFrom}, ${t.addTaskTo})` }}
            >
              <span className="absolute inset-0 bg-white opacity-0 group-hover:opacity-[0.12] transition-opacity duration-200 rounded-xl pointer-events-none" />
              <Clock className="w-4 h-4 shrink-0 relative z-10" />
              {!isCollapsed && (
                <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.15 }} className="ml-2 whitespace-nowrap relative z-10">
                  {selectedTaskForTimer ? selectedTaskForTimer.title : "Select Task"}
                </motion.span>
              )}
            </button>

            <AnimatePresence>
              {taskSelectorOpen && !isCollapsed && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: 8 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 8 }}
                  transition={{ duration: 0.15, ease: [0.22, 1, 0.36, 1] }}
                  className={cn("absolute bottom-full mb-2 left-0 right-0 rounded-xl overflow-hidden z-60 max-h-[300px] overflow-y-auto", t.userMenu)}
                >
                  <div className={cn("p-1.5 space-y-0.5")}>
                    {assignedTasks.length === 0 ? (
                      <div className={cn("px-3 py-4 text-sm text-center", t.textMuted)}>
                        {!memberId ? "Member profile not linked yet" : "No open tasks assigned to you"}
                      </div>
                    ) : (
                      <>
                        {selectedTaskForTimer && (
                          <button
                          onClick={() => {
                            setSelectedTaskForTimer(null)
                            setTimerTask(null)
                            setTaskSelectorOpen(false)
                          }}
                            className={cn(
                              "w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors text-left",
                              t.contextItem
                            )}
                          >
                            <X className="w-4 h-4 shrink-0" />
                            <span className="flex-1">Clear Selection</span>
                          </button>
                        )}
                        {assignedTasks.map((task: any) => (
                          <button
                            key={task.id}
                            onClick={() => {
                              setSelectedTaskForTimer(task)
                              setTimerTask(task)
                              setTaskSelectorOpen(false)
                            }}
                            className={cn(
                              "w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors text-left",
                              selectedTaskForTimer?.id === task.id ? t.themeActive : t.contextItem
                            )}
                          >
                            {selectedTaskForTimer?.id === task.id && <Check className="w-4 h-4 shrink-0" />}
                            <span className="flex-1 truncate">{task.title}</span>
                          </button>
                        ))}
                      </>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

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
              <UserAvatarImage src={userAvatar} alt={userDisplayName} className="w-8 h-8 rounded-full border-2 border-white/20 shrink-0 bg-slate-200" />
              {!isCollapsed && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.15 }} className="flex-1 min-w-0 ml-2.5">
                  <p className={cn("text-xs font-bold truncate leading-none", t.text)}>{userDisplayName}</p>
                  <p className={cn("text-[10px] truncate mt-0.5", t.textMuted)}>{userEmail}</p>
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
                  className={cn("absolute bottom-full mb-2 left-0 right-0 rounded-xl overflow-hidden z-60", t.userMenu)}
                >
                  <div className={cn("flex items-center gap-2.5 px-3 py-3", t.userMenuHead)}>
                    <UserAvatarImage src={userAvatar} alt={userDisplayName} className="w-8 h-8 rounded-full border-2 border-white/20 shrink-0 bg-slate-200" />
                    <div className="min-w-0">
                      <p className={cn("text-xs font-bold truncate leading-none", t.text)}>{userDisplayName}</p>
                      <p className={cn("text-[10px] truncate mt-0.5", t.textMuted)}>{userEmail}</p>
                    </div>
                  </div>

                  <div className="p-1.5 space-y-0.5">
                    {USER_MENU.map(m => {
                      const MIcon = m.icon
                      return (
                        <button key={m.label} onClick={() => handleUserMenuAction(m.action)}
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
