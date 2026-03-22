"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import * as ContextMenu from "@radix-ui/react-context-menu"
import {
  Star,
  LayoutDashboard,
  Clock,
  Zap,
  TrendingUp,
  Folder,
  Calendar,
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
    label: "Insights", icon: TrendingUp,
    subItems: [
      { label: "Highlights",           id: "insights-highlights"    },
      { label: "Performance",          id: "insights-performance"   },
      { label: "Timeline",             id: "insights-timeline"      },
      { label: "Unusual activity",     id: "insights-unusual"       },
      { label: "Smart notifications",  id: "insights-notifications" },
      { label: "Output",               id: "insights-output"        },
    ],
    isFavorite: false, id: "insights",
  },
  {
    label: "Project Management", icon: Folder,
    subItems: [
      { label: "Projects", id: "pm-projects" },
      { label: "Tasks",    id: "pm-tasks"    },
      { label: "Clients",  id: "pm-clients"  },
    ],
    isFavorite: false, id: "project-management",
  },
  {
    label: "Calendar", icon: Calendar,
    subItems: [
      { label: "Schedules",         id: "calendar-schedules" },
      { label: "Time off requests", id: "calendar-timeoff"   },
    ],
    isFavorite: false, id: "calendar",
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
  const [expandedItems, setExpandedItems] = useState<string[]>(["timesheets", "activity"])
  const [navItems, setNavItems] = useState<NavItem[]>(defaultNavItems)
  const [hiddenItems, setHiddenItems] = useState<Set<string>>(new Set())

  // helpers
  const toggleExpand = (label: string) =>
    setExpandedItems(prev => prev.includes(label) ? prev.filter(i => i !== label) : [...prev, label])

  const handleItemClick = (item: NavItem) => {
    if (item.subItems) toggleExpand(item.label)
    else onNavigate(item.id)
  }

  const isItemActive = (item: NavItem) => {
    if (activeItem === item.id) return true
    return item.subItems?.some(s => s.id === activeItem) ?? false
  }

  const toggleFavorite = (itemId: string) =>
    setNavItems(prev => prev.map(item => item.id === itemId ? { ...item, isFavorite: !item.isFavorite } : item))

  const toggleHidden = (itemId: string) =>
    setHiddenItems(prev => { const s = new Set(prev); s.has(itemId) ? s.delete(itemId) : s.add(itemId); return s })

  const openInNewTab = (itemId: string) =>
    window.open(`/${itemId.replace("-", "/")}`, "_blank")

  const visibleNavItems = navItems.filter(item => !hiddenItems.has(item.id))

  return (
    <motion.aside
      initial={false}
      animate={{ width: isCollapsed ? 64 : 256 }}
      transition={{ duration: 0.2, ease: "easeInOut" }}
      className="h-screen bg-slate-50 border-r border-slate-200 flex flex-col overflow-hidden shrink-0"
    >

      {/* ── Logo row ──────────────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between px-4 py-4 mb-1">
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
              {/* Bolt icon block — matches HTML: w-8 h-8 bg-primary rounded-lg */}
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                style={{ backgroundColor: "#006e2f" }}
              >
                {/* SVG bolt to match material-symbols "bolt" */}
                <svg viewBox="0 0 24 24" className="w-5 h-5 fill-white">
                  <path d="M11 21H5l8-18h6L11 21zm2-8h5l-8 9 3-9z" />
                </svg>
              </div>
              <div className="min-w-0">
                <p className="text-[15px] font-extrabold tracking-tight text-slate-900 leading-none">Hubstaff OS</p>
                <p className="text-[9px] uppercase tracking-widest text-slate-400 font-bold mt-0.5">Productivity Suite</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Collapse toggle — always visible */}
        <button
          onClick={onToggleCollapse}
          className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-slate-200/60 transition-colors shrink-0 ml-auto"
        >
          <motion.div animate={{ rotate: isCollapsed ? 180 : 0 }} transition={{ duration: 0.2 }}>
            <ChevronLeft className="w-5 h-5 text-slate-400" />
          </motion.div>
        </button>
      </div>

      {/* ── Navigation ────────────────────────────────────────────────────────── */}
      <nav className="flex-1 overflow-y-auto px-3 space-y-0.5 pb-2 scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent">
        {visibleNavItems.map(item => {
          const Icon = item.icon
          const isActive = isItemActive(item)
          const isExpanded = expandedItems.includes(item.label)
          const hasSubItems = Boolean(item.subItems?.length)

          return (
            <div key={item.label}>

              {/* Top-level button */}
              <ContextMenu.Root>
                <ContextMenu.Trigger asChild>
                  <button
                    onClick={() => handleItemClick(item)}
                    title={isCollapsed ? item.label : undefined}
                    className={cn(
                      // Base — matches HTML nav item
                      "w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium tracking-tight transition-colors duration-150",
                      // Active: white card + shadow + green text — exactly as HTML active state
                      isActive
                        ? "bg-white shadow-sm text-green-700"
                        : "text-slate-500 hover:text-slate-900 hover:bg-slate-200/50"
                    )}
                  >
                    <Icon
                      className={cn(
                        "w-5 h-5 shrink-0",
                        isActive ? "text-green-700" : item.isFavorite ? "text-yellow-500" : ""
                      )}
                    />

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

                    {!isCollapsed && hasSubItems && (
                      <motion.div
                        animate={{ rotate: isExpanded ? 180 : 0 }}
                        transition={{ duration: 0.18 }}
                        className="shrink-0"
                      >
                        <ChevronDown className="w-4 h-4 text-slate-400" />
                      </motion.div>
                    )}

                    {!isCollapsed && item.isFavorite && item.id !== "favorites" && (
                      <Star className="w-3 h-3 text-yellow-400 fill-yellow-400 shrink-0" />
                    )}
                  </button>
                </ContextMenu.Trigger>

                <ContextMenu.Portal>
                  <ContextMenu.Content className="min-w-[190px] bg-white rounded-xl shadow-xl border border-slate-100 p-1.5 z-50 animate-in fade-in-0 zoom-in-95">
                    <ContextMenu.Item
                      onClick={() => toggleFavorite(item.id)}
                      className="flex items-center gap-2.5 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer outline-none transition-colors"
                    >
                      <Star className={cn("w-4 h-4", item.isFavorite ? "text-yellow-500 fill-yellow-500" : "text-slate-400")} />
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

              {/* Sub-items */}
              <AnimatePresence>
                {!isCollapsed && hasSubItems && isExpanded && (
                  <motion.ul
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.18, ease: "easeInOut" }}
                    className="overflow-hidden"
                  >
                    {item.subItems?.map(subItem => {
                      const isSubActive = activeItem === subItem.id
                      return (
                        <li key={subItem.id}>
                          <ContextMenu.Root>
                            <ContextMenu.Trigger asChild>
                              <button
                                onClick={() => onNavigate(subItem.id)}
                                className={cn(
                                  "w-full text-left pl-11 pr-3 py-2 text-sm rounded-lg transition-colors",
                                  // Active sub: green text + white bg card — matches HTML active pattern
                                  isSubActive
                                    ? "text-green-700 font-semibold bg-white shadow-sm"
                                    : "text-slate-500 font-medium hover:text-slate-900 hover:bg-slate-200/50"
                                )}
                              >
                                {subItem.label}
                              </button>
                            </ContextMenu.Trigger>

                            <ContextMenu.Portal>
                              <ContextMenu.Content className="min-w-[180px] bg-white rounded-xl shadow-xl border border-slate-100 p-1.5 z-50 animate-in fade-in-0 zoom-in-95">
                                <ContextMenu.Item
                                  onClick={() => openInNewTab(subItem.id)}
                                  className="flex items-center gap-2.5 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer outline-none transition-colors"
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
          <div className="mt-4 pt-4 border-t border-slate-200/60">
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
                  <Eye className="w-3.5 h-3.5" />
                </button>
              )
            })}
          </div>
        )}
      </nav>

      {/* ── Bottom block ──────────────────────────────────────────────────────── */}
      {/* Matches HTML: Add Task button + user profile card */}
      <div className="px-3 pb-4 pt-3 border-t border-slate-200/50 space-y-3">

        {/* Add Task — matches HTML: bg-primary rounded-xl text-white font-semibold shadow */}
        <button
          className="w-full flex items-center justify-center gap-2 py-2 rounded-xl text-sm font-semibold text-white transition-all"
          style={{
            backgroundColor: "#006e2f",
            boxShadow: "0 4px 14px rgba(0,110,47,0.22)",
          }}
        >
          <Plus className="w-4 h-4 shrink-0" />
          <AnimatePresence mode="wait">
            {!isCollapsed && (
              <motion.span
                key="add-task-label"
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: "auto" }}
                exit={{ opacity: 0, width: 0 }}
                transition={{ duration: 0.13 }}
                className="overflow-hidden whitespace-nowrap"
              >
                Add Task
              </motion.span>
            )}
          </AnimatePresence>
        </button>

        {/* User profile card — matches HTML: avatar + name + role + more_vert icon */}
        <div className="flex items-center gap-2.5 px-2 py-2 rounded-xl bg-slate-100/60">
          {/* Avatar — rounded-full, border-2 border-white shadow-sm */}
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
            <button className="shrink-0 p-1 rounded-md hover:bg-slate-200/70 transition-colors cursor-pointer">
              <MoreVertical className="w-4 h-4 text-slate-400" />
            </button>
          )}
        </div>

      </div>
    </motion.aside>
  )
}
