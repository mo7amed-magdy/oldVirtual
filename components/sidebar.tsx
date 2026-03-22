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
  { label: "Favorites",          icon: Star,            subItems: null,                                                          isFavorite: true,  id: "favorites"            },
  { label: "Dashboard",          icon: LayoutDashboard, subItems: null,                                                          isFavorite: false, id: "dashboard"            },
  { label: "Timesheets",         icon: Clock,           subItems: [
      { label: "View & edit",          id: "timesheets-view"      },
      { label: "Approvals",            id: "timesheets-approvals" },
    ],                                                                                                                             isFavorite: false, id: "timesheets"           },
  { label: "Activity",           icon: Zap,             subItems: [
      { label: "Screenshots",          id: "activity-screenshots" },
      { label: "Apps",                 id: "activity-apps"        },
      { label: "URLs",                 id: "activity-urls"        },
    ],                                                                                                                             isFavorite: false, id: "activity"             },
  { label: "Insights",           icon: TrendingUp,      subItems: [
      { label: "Highlights",           id: "insights-highlights"      },
      { label: "Performance",          id: "insights-performance"     },
      { label: "Timeline",             id: "insights-timeline"        },
      { label: "Unusual activity",     id: "insights-unusual"         },
      { label: "Smart notifications",  id: "insights-notifications"   },
      { label: "Output",               id: "insights-output"          },
    ],                                                                                                                             isFavorite: false, id: "insights"             },
  { label: "Project Management", icon: Folder,          subItems: [
      { label: "Projects",             id: "pm-projects" },
      { label: "Tasks",                id: "pm-tasks"    },
      { label: "Clients",              id: "pm-clients"  },
    ],                                                                                                                             isFavorite: false, id: "project-management"   },
  { label: "Calendar",           icon: Calendar,        subItems: [
      { label: "Schedules",            id: "calendar-schedules" },
      { label: "Time off requests",    id: "calendar-timeoff"   },
    ],                                                                                                                             isFavorite: false, id: "calendar"             },
  { label: "Reports",            icon: BarChart3,       subItems: [
      { label: "Time & activity",      id: "reports-time"    },
      { label: "Daily totals (Weekly)",id: "reports-daily"   },
      { label: "Amounts owed",         id: "reports-amounts" },
      { label: "Payments",             id: "reports-payments"},
      { label: "All reports",          id: "reports-all"     },
      { label: "Customized reports",   id: "reports-custom"  },
    ],                                                                                                                             isFavorite: false, id: "reports"              },
  { label: "People",             icon: Users,           subItems: [
      { label: "Members",              id: "people-members" },
      { label: "Teams",                id: "people-teams"   },
    ],                                                                                                                             isFavorite: false, id: "people"               },
  { label: "Financials",         icon: DollarSign,      subItems: [
      { label: "Overview",             id: "financials-overview" },
      { label: "Manage payroll",       id: "financials-payroll"  },
      { label: "Create payments",      id: "financials-create"   },
      { label: "Payment records",      id: "financials-records"  },
      { label: "Invoices",             id: "financials-invoices" },
      { label: "Expenses",             id: "financials-expenses" },
    ],                                                                                                                             isFavorite: false, id: "financials"           },
  { label: "Settings",           icon: Settings,        subItems: [
      { label: "All settings",         id: "settings-all"          },
      { label: "Activity & tracking",  id: "settings-activity"     },
      { label: "Integrations",         id: "settings-integrations" },
      { label: "Billing",              id: "settings-billing"      },
    ],                                                                                                                             isFavorite: false, id: "settings"             },
]

// ─── Props ────────────────────────────────────────────────────────────────────

interface SidebarProps {
  isCollapsed: boolean
  onToggleCollapse: () => void
  activeItem: string
  onNavigate: (id: string) => void
}

// ─── Sidebar ──────────────────────────────────────────────────────────────────

export function Sidebar({ isCollapsed, onToggleCollapse, activeItem, onNavigate }: SidebarProps) {
  const [expandedItems, setExpandedItems] = useState<string[]>(["activity"])
  const [navItems, setNavItems]           = useState<NavItem[]>(defaultNavItems)
  const [hiddenItems, setHiddenItems]     = useState<Set<string>>(new Set())

  // ── helpers ──

  function toggleExpand(label: string) {
    setExpandedItems(prev =>
      prev.includes(label) ? prev.filter(i => i !== label) : [...prev, label]
    )
  }

  function handleItemClick(item: NavItem) {
    if (item.subItems) toggleExpand(item.label)
    else onNavigate(item.id)
  }

  function handleSubItemClick(id: string) { onNavigate(id) }

  function isItemActive(item: NavItem) {
    if (activeItem === item.id) return true
    return item.subItems?.some(s => s.id === activeItem) ?? false
  }

  function toggleFavorite(itemId: string) {
    setNavItems(prev => prev.map(i => i.id === itemId ? { ...i, isFavorite: !i.isFavorite } : i))
  }

  function toggleHidden(itemId: string) {
    setHiddenItems(prev => {
      const s = new Set(prev)
      s.has(itemId) ? s.delete(itemId) : s.add(itemId)
      return s
    })
  }

  function openInNewTab(itemId: string) {
    window.open(`/${itemId.replace("-", "/")}`, "_blank")
  }

  const visibleNavItems = navItems.filter(i => !hiddenItems.has(i.id))

  // ── render ──

  return (
    <motion.aside
      initial={false}
      animate={{ width: isCollapsed ? 64 : 256 }}
      transition={{ duration: 0.2, ease: "easeInOut" }}
      className="h-screen bg-slate-50 border-r border-slate-200 flex flex-col overflow-hidden shrink-0"
    >
      {/* ── Logo ── */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-slate-200 shrink-0">
        <AnimatePresence mode="wait">
          {!isCollapsed && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="flex items-center gap-3"
            >
              {/* Green bolt logo — matches HTML exactly */}
              <div className="w-8 h-8 rounded-lg bg-green-600 flex items-center justify-center shrink-0">
                <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M13 2L4.5 13.5H11L10 22L19.5 10.5H13L13 2Z" />
                </svg>
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight text-slate-900 leading-tight">Hubstaff OS</h1>
                <p className="text-[10px] uppercase tracking-widest text-slate-400 font-bold leading-tight">Productivity Suite</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Collapse toggle */}
        <button
          onClick={onToggleCollapse}
          className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-slate-200/60 transition-colors shrink-0"
        >
          <motion.div animate={{ rotate: isCollapsed ? 180 : 0 }} transition={{ duration: 0.2 }}>
            <ChevronLeft className="w-5 h-5 text-slate-400" />
          </motion.div>
        </button>
      </div>

      {/* ── Navigation ── */}
      <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-0.5 scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent">
        {visibleNavItems.map(item => {
          const Icon        = item.icon
          const isActive    = isItemActive(item)
          const isExpanded  = expandedItems.includes(item.label)
          const hasSubItems = item.subItems && item.subItems.length > 0

          return (
            <div key={item.label}>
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
                    <Icon
                      className={cn(
                        "w-5 h-5 shrink-0",
                        isActive ? "text-green-700" : item.isFavorite ? "text-amber-400" : "text-slate-400"
                      )}
                    />

                    <AnimatePresence mode="wait">
                      {!isCollapsed && (
                        <motion.span
                          initial={{ opacity: 0, x: -8 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -8 }}
                          transition={{ duration: 0.12 }}
                          className="flex-1 text-left truncate"
                        >
                          {item.label}
                        </motion.span>
                      )}
                    </AnimatePresence>

                    {!isCollapsed && item.isFavorite && item.id !== "favorites" && (
                      <Star className="w-3 h-3 text-amber-400 fill-amber-400 shrink-0" />
                    )}

                    {!isCollapsed && hasSubItems && (
                      <motion.div animate={{ rotate: isExpanded ? 180 : 0 }} transition={{ duration: 0.18 }}>
                        <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                      </motion.div>
                    )}
                  </button>
                </ContextMenu.Trigger>

                {/* Context menu */}
                <ContextMenu.Portal>
                  <ContextMenu.Content className="min-w-[180px] bg-white rounded-xl shadow-xl border border-slate-200 p-1.5 z-50 animate-in fade-in-0 zoom-in-95">
                    <ContextMenu.Item
                      onClick={() => toggleFavorite(item.id)}
                      className="flex items-center gap-2 px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 rounded-lg cursor-pointer outline-none"
                    >
                      <Star className={cn("w-4 h-4", item.isFavorite ? "text-amber-400 fill-amber-400" : "text-slate-400")} />
                      {item.isFavorite ? "Remove from Favorites" : "Add to Favorites"}
                    </ContextMenu.Item>
                    <ContextMenu.Item
                      onClick={() => openInNewTab(item.id)}
                      className="flex items-center gap-2 px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 rounded-lg cursor-pointer outline-none"
                    >
                      <ExternalLink className="w-4 h-4 text-slate-400" />
                      Open in New Tab
                    </ContextMenu.Item>
                    <ContextMenu.Separator className="h-px bg-slate-200 my-1" />
                    <ContextMenu.Item
                      onClick={() => toggleHidden(item.id)}
                      className="flex items-center gap-2 px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 rounded-lg cursor-pointer outline-none"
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
                    className="overflow-hidden mt-0.5 space-y-0.5"
                  >
                    {item.subItems?.map(subItem => {
                      const isSubActive = activeItem === subItem.id
                      return (
                        <li key={subItem.id}>
                          <ContextMenu.Root>
                            <ContextMenu.Trigger asChild>
                              <button
                                onClick={() => handleSubItemClick(subItem.id)}
                                className={cn(
                                  "w-full text-left pl-11 pr-3 py-1.5 text-sm rounded-lg transition-colors",
                                  isSubActive
                                    ? "text-green-700 bg-white shadow-sm font-semibold"
                                    : "text-slate-500 hover:text-slate-900 hover:bg-slate-200/50 font-medium"
                                )}
                              >
                                {subItem.label}
                              </button>
                            </ContextMenu.Trigger>
                            <ContextMenu.Portal>
                              <ContextMenu.Content className="min-w-[160px] bg-white rounded-xl shadow-xl border border-slate-200 p-1.5 z-50 animate-in fade-in-0 zoom-in-95">
                                <ContextMenu.Item
                                  onClick={() => openInNewTab(subItem.id)}
                                  className="flex items-center gap-2 px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 rounded-lg cursor-pointer outline-none"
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
            <p className="text-[10px] text-slate-400 px-3 mb-1.5 uppercase tracking-widest font-bold">Hidden</p>
            <div className="space-y-0.5">
              {Array.from(hiddenItems).map(itemId => {
                const item = navItems.find(n => n.id === itemId)
                if (!item) return null
                const Icon = item.icon
                return (
                  <button
                    key={itemId}
                    onClick={() => toggleHidden(itemId)}
                    className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-slate-400 hover:bg-slate-200/50 hover:text-slate-600 transition-colors text-sm"
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="flex-1 text-left truncate font-medium">{item.label}</span>
                    <Eye className="w-4 h-4 shrink-0" />
                  </button>
                )
              })}
            </div>
          </div>
        )}
      </nav>

      {/* ── Bottom section — matches HTML exactly ── */}
      <div className="shrink-0 px-4 pt-4 pb-4 border-t border-slate-200/50 space-y-3">
        {/* Add Task CTA — green with shadow, exactly as HTML */}
        {!isCollapsed && (
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="w-full flex items-center justify-center gap-2 py-2 bg-green-600 hover:bg-green-500 text-white rounded-xl font-semibold text-sm transition-all shadow-lg shadow-green-600/20"
          >
            <Plus className="w-4 h-4" />
            <span>Add Task</span>
          </motion.button>
        )}

        {isCollapsed && (
          <button className="w-full flex items-center justify-center py-2 bg-green-600 hover:bg-green-500 text-white rounded-xl transition-all shadow-lg shadow-green-600/20">
            <Plus className="w-4 h-4" />
          </button>
        )}

        {/* User profile card — matches HTML bg-slate-100/50 style */}
        <div className={cn(
          "flex items-center gap-3 rounded-xl transition-colors",
          isCollapsed ? "justify-center p-1" : "p-2 bg-slate-100/50"
        )}>
          {/* Avatar */}
          <div className="relative shrink-0">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center text-white text-xs font-bold border-2 border-white shadow-sm">
              AR
            </div>
            {/* Online dot */}
            <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-white" />
          </div>

          {!isCollapsed && (
            <>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-slate-900 truncate">Alex Rivera</p>
                <p className="text-[10px] text-slate-500 truncate">Admin Account</p>
              </div>
              <button className="p-1 rounded-md hover:bg-slate-200/60 transition-colors">
                <MoreVertical className="w-4 h-4 text-slate-400" />
              </button>
            </>
          )}
        </div>
      </div>
    </motion.aside>
  )
}
