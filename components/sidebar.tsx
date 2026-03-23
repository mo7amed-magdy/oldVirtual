"use client"

import { useState, useRef, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import * as ContextMenu from "@radix-ui/react-context-menu"
import {
  Star,
  LayoutDashboard,
  Clock,
  Zap,
  Folder,
  BarChart3,
  Users,
  DollarSign,
  Settings,
  ChevronDown,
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

// ─── Types ────────────────────────────────────────────────────────────────────

interface NavItem {
  label: string
  icon: LucideIcon
  subItems: { label: string; id: string }[] | null
  isFavorite: boolean
  id: string
}

// ─── Nav data ─────────────────────────────────────────────────────────────────

const defaultNavItems: NavItem[] = [
  {
    label: "Favorites", icon: Star,
    subItems: null, isFavorite: true, id: "favorites",
  },
  {
    label: "Dashboard", icon: LayoutDashboard,
    subItems: null, isFavorite: false, id: "dashboard",
  },
  {
    label: "Timesheets", icon: Clock,
    subItems: [
      { label: "View & edit", id: "timesheets-view" },
      { label: "Approvals",   id: "timesheets-approvals" },
    ],
    isFavorite: false, id: "timesheets",
  },
  {
    label: "Activity", icon: Zap,
    subItems: [
      { label: "Screenshots", id: "activity-screenshots" },
      { label: "Apps",        id: "activity-apps"        },
      { label: "URLs",        id: "activity-urls"        },
    ],
    isFavorite: false, id: "activity",
  },
  {
    label: "Project Management", icon: Folder,
    subItems: [
      { label: "Projects",          id: "pm-projects"       },
      { label: "Tasks",             id: "pm-tasks"          },
      { label: "Clients",           id: "pm-clients"        },
      { label: "Time off requests", id: "calendar-timeoff"  },
    ],
    isFavorite: false, id: "project-management",
  },
  {
    label: "Reports", icon: BarChart3,
    subItems: [
      { label: "Time & activity",       id: "reports-time"     },
      { label: "Daily totals (Weekly)", id: "reports-daily"    },
      { label: "Amounts owed",          id: "reports-amounts"  },
      { label: "Payments",              id: "reports-payments" },
      { label: "All reports",           id: "reports-all"      },
      { label: "Customized reports",    id: "reports-custom"   },
    ],
    isFavorite: false, id: "reports",
  },
  {
    label: "People", icon: Users,
    subItems: [
      { label: "Members", id: "people-members" },
      { label: "Teams",   id: "people-teams"   },
    ],
    isFavorite: false, id: "people",
  },
  {
    label: "Financials", icon: DollarSign,
    subItems: [
      { label: "Overview",        id: "financials-overview" },
      { label: "Manage payroll",  id: "financials-payroll"  },
      { label: "Create payments", id: "financials-create"   },
      { label: "Payment records", id: "financials-records"  },
      { label: "Invoices",        id: "financials-invoices" },
      { label: "Expenses",        id: "financials-expenses" },
    ],
    isFavorite: false, id: "financials",
  },
  {
    label: "Settings", icon: Settings,
    subItems: [
      { label: "All settings",         id: "settings-all"          },
      { label: "Activity & tracking",  id: "settings-activity"     },
      { label: "Integrations",         id: "settings-integrations" },
      { label: "Billing",              id: "settings-billing"      },
    ],
    isFavorite: false, id: "settings",
  },
]

// ─── Props ────────────────────────────────────────────────────────────────────

interface SidebarProps {
  isCollapsed: boolean
  onToggleCollapse: () => void
  activeItem: string
  onNavigate: (id: string) => void
}

// ─── Component ────────────────────────────────────────────────────────────────

export function Sidebar({ isCollapsed, onToggleCollapse, activeItem, onNavigate }: SidebarProps) {
  // ── state ──
  // accordion: only ONE item expanded at a time
  const [expandedItem, setExpandedItem]   = useState<string | null>("activity")
  const [navItems, setNavItems]           = useState<NavItem[]>(defaultNavItems)
  const [hiddenItems, setHiddenItems]     = useState<Set<string>>(new Set())
  const [userMenuOpen, setUserMenuOpen]   = useState(false)
  const [theme, setTheme]                 = useState<"light" | "dark" | "system">("light")
  const userMenuRef                       = useRef<HTMLDivElement>(null)

  // close user menu on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false)
      }
    }
    if (userMenuOpen) document.addEventListener("mousedown", handleClick)
    return () => document.removeEventListener("mousedown", handleClick)
  }, [userMenuOpen])

  // ── helpers ──

  // accordion: clicking an already-open section closes it; clicking a new one opens it and closes the rest
  function toggleExpand(label: string) {
    setExpandedItem(prev => prev === label ? null : label)
  }

  function handleItemClick(item: NavItem) {
    if (item.subItems) toggleExpand(item.label)
    else onNavigate(item.id)
  }

  function isItemActive(item: NavItem) {
    if (activeItem === item.id) return true
    return item.subItems?.some(s => s.id === activeItem) ?? false
  }

  function toggleFavorite(itemId: string) {
    setNavItems(prev => prev.map(i => i.id === itemId ? { ...i, isFavorite: !i.isFavorite } : i))
  }

  function toggleHidden(itemId: string) {
    setHiddenItems(prev => { const s = new Set(prev); s.has(itemId) ? s.delete(itemId) : s.add(itemId); return s })
  }

  function openInNewTab(itemId: string) {
    window.open(`/${itemId.replace("-", "/")}`, "_blank")
  }

  const visibleNavItems = navItems.filter(i => !hiddenItems.has(i.id))

  // ── theme options for sub-menu ──
  const THEME_OPTIONS: { label: string; value: "light" | "dark" | "system"; icon: LucideIcon }[] = [
    { label: "Light",  value: "light",  icon: Sun     },
    { label: "Dark",   value: "dark",   icon: Moon    },
    { label: "System", value: "system", icon: Monitor },
  ]

  // ── user menu items ──
  const USER_MENU = [
    { label: "Profile",     icon: User,      action: () => { onNavigate("profile");  setUserMenuOpen(false) }, danger: false },
    { label: "Settings",    icon: Settings,  action: () => { onNavigate("settings"); setUserMenuOpen(false) }, danger: false },
    { label: "Switch user", icon: RefreshCw, action: () => setUserMenuOpen(false),                            danger: false },
    { label: "Log out",     icon: LogOut,    action: () => setUserMenuOpen(false),                            danger: true  },
  ]

  return (
    <motion.aside
      initial={false}
      animate={{ width: isCollapsed ? 64 : 256 }}
      transition={{ duration: 0.2, ease: "easeInOut" }}
      className="h-screen bg-slate-50 border-r border-slate-200 flex flex-col overflow-hidden shrink-0"
    >

      {/* ── Logo row ──────────────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between px-4 py-4 mb-1 shrink-0">
        <AnimatePresence mode="wait">
          {!isCollapsed && (
            <motion.div
              key="logo"
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -8 }}
              transition={{ duration: 0.14 }}
              className="flex items-center gap-3 min-w-0"
            >
              <div className="w-8 h-8 rounded-lg bg-green-600 flex items-center justify-center shrink-0">
                <svg className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M13 2L4.5 13.5H11L10 22L19.5 10.5H13L13 2Z"/>
                </svg>
              </div>
              <div className="min-w-0">
                <h1 className="text-[17px] font-bold tracking-tight text-slate-900 leading-tight">Hubstaff OS</h1>
                <p className="text-[9px] uppercase tracking-widest text-slate-400 font-bold leading-tight">Productivity Suite</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <button
          onClick={onToggleCollapse}
          className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-slate-200/70 transition-colors shrink-0"
        >
          <motion.div animate={{ rotate: isCollapsed ? 180 : 0 }} transition={{ duration: 0.2 }}>
            <ChevronLeft className="w-4 h-4 text-slate-400" />
          </motion.div>
        </button>
      </div>

      {/* ── Navigation — custom scrollbar ────────────────────────────────────── */}
      <nav
        className="flex-1 overflow-y-auto py-1 px-2 space-y-0.5"
        style={{
          scrollbarWidth: "thin",
          scrollbarColor: "#cbd5e1 transparent",
        }}
      >
        {/* Inline custom scrollbar styles injected once */}
        <style>{`
          aside nav::-webkit-scrollbar {
            width: 4px;
          }
          aside nav::-webkit-scrollbar-track {
            background: transparent;
            border-radius: 9999px;
          }
          aside nav::-webkit-scrollbar-thumb {
            background-color: #cbd5e1;
            border-radius: 9999px;
            transition: background-color 0.2s;
          }
          aside nav::-webkit-scrollbar-thumb:hover {
            background-color: #94a3b8;
          }
          aside nav::-webkit-scrollbar-button {
            display: none;
          }
        `}</style>

        {visibleNavItems.map(item => {
          const Icon       = item.icon
          const isActive   = isItemActive(item)
          const isExpanded = expandedItem === item.label  // accordion: only one at a time
          const hasSubs    = !!item.subItems?.length

          return (
            <div key={item.label} style={{ marginBottom: "2px" }}>
              <ContextMenu.Root>
                <ContextMenu.Trigger asChild>
                  <button
                    onClick={() => handleItemClick(item)}
                    className={cn(
                      "w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium tracking-tight transition-all duration-150",
                      isActive
                        ? "text-green-700 bg-white shadow-sm font-semibold"
                        : "text-slate-500 hover:text-slate-900 hover:bg-slate-200/50"
                    )}
                  >
                    <Icon className={cn(
                      "w-[18px] h-[18px] shrink-0",
                      isActive ? "text-green-700" : item.isFavorite ? "text-amber-400" : "text-slate-400"
                    )} />

                    <AnimatePresence mode="wait">
                      {!isCollapsed && (
                        <motion.span
                          key="label"
                          initial={{ opacity: 0, x: -8 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -8 }}
                          transition={{ duration: 0.13 }}
                          className="flex-1 text-left truncate"
                        >
                          {item.label}
                        </motion.span>
                      )}
                    </AnimatePresence>

                    {!isCollapsed && item.isFavorite && item.id !== "favorites" && (
                      <Star className="w-3 h-3 text-amber-400 fill-amber-400 shrink-0" />
                    )}

                    {!isCollapsed && hasSubs && (
                      <motion.div
                        animate={{ rotate: isExpanded ? 180 : 0 }}
                        transition={{ duration: 0.18 }}
                        className="shrink-0"
                      >
                        <ChevronDown className="w-4 h-4 text-slate-400" />
                      </motion.div>
                    )}
                  </button>
                </ContextMenu.Trigger>

                {/* Right-click context menu */}
                <ContextMenu.Portal>
                  <ContextMenu.Content className="min-w-[190px] bg-white rounded-xl shadow-xl border border-slate-100 p-1.5 z-50 animate-in fade-in-0 zoom-in-95">
                    <ContextMenu.Item
                      onClick={() => toggleFavorite(item.id)}
                      className="flex items-center gap-2.5 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer outline-none transition-colors"
                    >
                      <Star className={cn("w-4 h-4", item.isFavorite ? "text-amber-400 fill-amber-400" : "text-slate-400")} />
                      {item.isFavorite ? "Remove from Favorites" : "Add to Favorites"}
                    </ContextMenu.Item>
                    <ContextMenu.Item
                      onClick={() => openInNewTab(item.id)}
                      className="flex items-center gap-2.5 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer outline-none transition-colors"
                    >
                      <ExternalLink className="w-4 h-4 text-slate-400" />
                      Open in New Tab
                    </ContextMenu.Item>
                    <ContextMenu.Separator className="h-px bg-slate-100 my-1" />
                    <ContextMenu.Item
                      onClick={() => toggleHidden(item.id)}
                      className="flex items-center gap-2.5 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer outline-none transition-colors"
                    >
                      <EyeOff className="w-4 h-4 text-slate-400" />
                      Hide from Sidebar
                    </ContextMenu.Item>
                  </ContextMenu.Content>
                </ContextMenu.Portal>
              </ContextMenu.Root>

              {/* Sub-items — accordion (AnimatePresence handles open/close) */}
              <AnimatePresence initial={false}>
                {!isCollapsed && hasSubs && isExpanded && (
                  <motion.ul
                    key={`${item.label}-subs`}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2, ease: "easeInOut" }}
                    className="overflow-hidden mt-0.5 space-y-0.5"
                  >
                    {item.subItems!.map(sub => {
                      const isSubActive = activeItem === sub.id
                      return (
                        <li key={sub.id}>
                          <ContextMenu.Root>
                            <ContextMenu.Trigger asChild>
                              <button
                                onClick={() => onNavigate(sub.id)}
                                className={cn(
                                  "w-full text-left pl-10 pr-3 py-1.5 text-[13px] rounded-lg transition-colors",
                                  isSubActive
                                    ? "text-green-700 font-semibold bg-white shadow-sm"
                                    : "text-slate-500 font-medium hover:text-slate-900 hover:bg-slate-200/50"
                                )}
                              >
                                {sub.label}
                              </button>
                            </ContextMenu.Trigger>
                            <ContextMenu.Portal>
                              <ContextMenu.Content className="min-w-[170px] bg-white rounded-xl shadow-xl border border-slate-100 p-1.5 z-50 animate-in fade-in-0 zoom-in-95">
                                <ContextMenu.Item
                                  onClick={() => openInNewTab(sub.id)}
                                  className="flex items-center gap-2.5 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer outline-none"
                                >
                                  <ExternalLink className="w-4 h-4 text-slate-400" />
                                  Open in New Tab
                                </ContextMenu.Item>
                              </ContextMenu.Content>
                            </ContextMenu.Portal>
                          </ContextMenu.Root>
                        </li>
                      )
                    })}
                  </motion.ul>
                )}
              </AnimatePresence>
            </div>
          )
        })}

        {/* Hidden items recovery */}
        {hiddenItems.size > 0 && !isCollapsed && (
          <div className="mt-3 pt-3 border-t border-slate-200/60">
            <p className="text-[9px] font-bold uppercase tracking-widest text-slate-400 px-3 mb-1.5">Hidden</p>
            {Array.from(hiddenItems).map(itemId => {
              const item = navItems.find(n => n.id === itemId)
              if (!item) return null
              const Icon = item.icon
              return (
                <button
                  key={itemId}
                  onClick={() => toggleHidden(itemId)}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-slate-400 hover:text-slate-700 hover:bg-slate-200/50 transition-colors"
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="flex-1 text-left truncate">{item.label}</span>
                  <Eye className="w-3.5 h-3.5 shrink-0" />
                </button>
              )
            })}
          </div>
        )}
      </nav>

      {/* ── Bottom block ──────────────────────────────────────────────────────── */}
      <div className="px-3 pb-4 pt-3 border-t border-slate-200/50 space-y-3 shrink-0">

        {/* Add Task — gradient, bold, shadow, hover brightness overlay, active scale */}
        <button
          className="relative w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold text-white transition-all duration-200 hover:scale-[1.02] active:scale-95 overflow-hidden group"
          style={{
            background: "linear-gradient(to bottom right, #006e2f, #22c55e)",
            boxShadow: "0 8px 20px rgba(0,110,47,0.25)",
          }}
          onMouseEnter={e => (e.currentTarget.style.boxShadow = "0 14px 32px rgba(0,110,47,0.45)")}
          onMouseLeave={e => (e.currentTarget.style.boxShadow = "0 8px 20px rgba(0,110,47,0.25)")}
        >
          {/* Hover sheen — brightens the gradient visibly on hover */}
          <span className="absolute inset-0 bg-white opacity-0 group-hover:opacity-[0.18] transition-opacity duration-200 rounded-xl pointer-events-none" />
          {/* Inner glow ring on hover */}
          <span className="absolute inset-0 rounded-xl ring-0 group-hover:ring-2 group-hover:ring-white/40 transition-all duration-200 pointer-events-none" />
          <Plus className="w-4 h-4 shrink-0 relative z-10" />
          <AnimatePresence mode="wait">
            {!isCollapsed && (
              <motion.span
                key="add-label"
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: "auto" }}
                exit={{ opacity: 0, width: 0 }}
                transition={{ duration: 0.13 }}
                className="overflow-hidden whitespace-nowrap relative z-10"
              >
                Add Task
              </motion.span>
            )}
          </AnimatePresence>
        </button>

        {/* User profile card + 3-dot menu */}
        <div ref={userMenuRef} className="relative">
          <div className="flex items-center gap-2.5 px-2 py-2 rounded-xl bg-slate-100/60">
            <img
              src="https://api.dicebear.com/7.x/avataaars/svg?seed=Alex"
              alt="Alex Rivera"
              className="w-8 h-8 rounded-full border-2 border-white shadow-sm shrink-0 bg-slate-200"
            />

            <AnimatePresence mode="wait">
              {!isCollapsed && (
                <motion.div
                  key="user-info"
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -6 }}
                  transition={{ duration: 0.13 }}
                  className="flex-1 min-w-0"
                >
                  <p className="text-xs font-bold text-slate-900 truncate leading-none">Alex Rivera</p>
                  <p className="text-[10px] text-slate-500 truncate mt-0.5">Admin Account</p>
                </motion.div>
              )}
            </AnimatePresence>

            {!isCollapsed && (
              <button
                onClick={() => setUserMenuOpen(v => !v)}
                className={cn(
                  "shrink-0 p-1 rounded-md transition-colors cursor-pointer",
                  userMenuOpen ? "bg-slate-200 text-slate-700" : "hover:bg-slate-200/70 text-slate-400"
                )}
              >
                <MoreVertical className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* ── User menu popup ── */}
          <AnimatePresence>
            {userMenuOpen && !isCollapsed && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 8 }}
                transition={{ duration: 0.15, ease: [0.22, 1, 0.36, 1] }}
                className="absolute bottom-full mb-2 left-0 right-0 bg-white rounded-xl shadow-2xl border border-slate-100 overflow-hidden z-50"
              >
                {/* User header inside popup */}
                <div className="flex items-center gap-2.5 px-3 py-3 border-b border-slate-100 bg-slate-50/60">
                  <img
                    src="https://api.dicebear.com/7.x/avataaars/svg?seed=Alex"
                    alt="Alex Rivera"
                    className="w-8 h-8 rounded-full border-2 border-white shadow-sm shrink-0 bg-slate-200"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-900 truncate leading-none">Alex Rivera</p>
                    <p className="text-[10px] text-slate-500 truncate mt-0.5">alex@company.com</p>
                  </div>
                </div>

                {/* Menu items */}
                <div className="p-1.5 space-y-0.5">
                  {USER_MENU.map(m => {
                    const MIcon = m.icon
                    return (
                      <button
                        key={m.label}
                        onClick={m.action}
                        className={cn(
                          "w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors text-left",
                          m.danger
                            ? "text-red-500 hover:bg-red-50"
                            : "text-slate-700 hover:bg-slate-100"
                        )}
                      >
                        <MIcon className={cn("w-4 h-4 shrink-0", m.danger ? "text-red-400" : "text-slate-400")} />
                        {m.label}
                      </button>
                    )
                  })}
                </div>

                {/* Theme switcher */}
                <div className="px-3 py-2.5 border-t border-slate-100 bg-slate-50/40">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-2">Theme</p>
                  <div className="flex items-center gap-1.5">
                    {THEME_OPTIONS.map(t => {
                      const TIcon = t.icon
                      const isActive = theme === t.value
                      return (
                        <button
                          key={t.value}
                          onClick={() => setTheme(t.value)}
                          className={cn(
                            "flex-1 flex items-center justify-center gap-1 py-1.5 rounded-lg text-xs font-semibold transition-all",
                            isActive
                              ? "bg-green-600 text-white shadow-sm"
                              : "text-slate-500 hover:bg-slate-200/60 bg-slate-100"
                          )}
                          title={t.label}
                        >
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
