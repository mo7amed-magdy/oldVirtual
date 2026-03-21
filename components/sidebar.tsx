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
  Ghost,
  Settings,
  ChevronDown,
  ChevronLeft,
  ExternalLink,
  Eye,
  EyeOff,
  type LucideIcon,
} from "lucide-react"
import { cn } from "@/lib/utils"

interface NavItem {
  label: string
  icon: LucideIcon
  subItems: { label: string; id: string }[] | null
  isFavorite: boolean
  id: string
}

const defaultNavItems: NavItem[] = [
  { label: "Favorites", icon: Star, subItems: null, isFavorite: true, id: "favorites" },
  { label: "Dashboard", icon: LayoutDashboard, subItems: null, isFavorite: false, id: "dashboard" },
  {
    label: "Timesheets",
    icon: Clock,
    subItems: [
      { label: "View & edit", id: "timesheets-view" },
      { label: "Approvals", id: "timesheets-approvals" },
    ],
    isFavorite: false,
    id: "timesheets",
  },
  {
    label: "Activity",
    icon: Zap,
    subItems: [
      { label: "Screenshots", id: "activity-screenshots" },
      { label: "Apps", id: "activity-apps" },
      { label: "URLs", id: "activity-urls" },
    ],
    isFavorite: false,
    id: "activity",
  },
  {
    label: "Insights",
    icon: TrendingUp,
    subItems: [
      { label: "Highlights", id: "insights-highlights" },
      { label: "Performance", id: "insights-performance" },
      { label: "Timeline", id: "insights-timeline" },
      { label: "Unusual activity", id: "insights-unusual" },
      { label: "Smart notifications", id: "insights-notifications" },
      { label: "Output", id: "insights-output" },
    ],
    isFavorite: false,
    id: "insights",
  },
  {
    label: "Project Management",
    icon: Folder,
    subItems: [
      { label: "Projects", id: "pm-projects" },
      { label: "Tasks", id: "pm-tasks" },
      { label: "Clients", id: "pm-clients" },
    ],
    isFavorite: false,
    id: "project-management",
  },
  {
    label: "Calendar",
    icon: Calendar,
    subItems: [
      { label: "Schedules", id: "calendar-schedules" },
      { label: "Time off requests", id: "calendar-timeoff" },
    ],
    isFavorite: false,
    id: "calendar",
  },
  {
    label: "Reports",
    icon: BarChart3,
    subItems: [
      { label: "Time & activity", id: "reports-time" },
      { label: "Time & activity (Legacy)", id: "reports-time-legacy" },
      { label: "Daily totals (Weekly)", id: "reports-daily" },
      { label: "Amounts owed", id: "reports-amounts" },
      { label: "Payments", id: "reports-payments" },
      { label: "All reports", id: "reports-all" },
      { label: "Customized reports", id: "reports-custom" },
    ],
    isFavorite: false,
    id: "reports",
  },
  {
    label: "People",
    icon: Users,
    subItems: [
      { label: "Members", id: "people-members" },
      { label: "Teams", id: "people-teams" },
    ],
    isFavorite: false,
    id: "people",
  },
  {
    label: "Financials",
    icon: DollarSign,
    subItems: [
      { label: "Overview", id: "financials-overview" },
      { label: "Manage payroll", id: "financials-payroll" },
      { label: "Create payments", id: "financials-create" },
      { label: "Payment records", id: "financials-records" },
      { label: "Invoices", id: "financials-invoices" },
      { label: "Expenses", id: "financials-expenses" },
    ],
    isFavorite: false,
    id: "financials",
  },
  {
    label: "Silent App",
    icon: Ghost,
    subItems: [{ label: "How it works", id: "silent-how" }],
    isFavorite: false,
    id: "silent",
  },
  {
    label: "Settings",
    icon: Settings,
    subItems: [
      { label: "All settings", id: "settings-all" },
      { label: "Activity & tracking", id: "settings-activity" },
      { label: "Integrations", id: "settings-integrations" },
      { label: "Billing", id: "settings-billing" },
    ],
    isFavorite: false,
    id: "settings",
  },
]

interface SidebarProps {
  isCollapsed: boolean
  onToggleCollapse: () => void
  activeItem: string
  onNavigate: (id: string) => void
}

export function Sidebar({ isCollapsed, onToggleCollapse, activeItem, onNavigate }: SidebarProps) {
  const [expandedItems, setExpandedItems] = useState<string[]>(["timesheets", "activity"])
  const [navItems, setNavItems] = useState<NavItem[]>(defaultNavItems)
  const [hiddenItems, setHiddenItems] = useState<Set<string>>(new Set())

  const toggleExpand = (label: string) => {
    setExpandedItems((prev) => (prev.includes(label) ? prev.filter((item) => item !== label) : [...prev, label]))
  }

  const handleItemClick = (item: NavItem) => {
    if (item.subItems) {
      toggleExpand(item.label)
    } else {
      onNavigate(item.id)
    }
  }

  const handleSubItemClick = (subItemId: string) => {
    onNavigate(subItemId)
  }

  const isItemActive = (item: NavItem) => {
    if (activeItem === item.id) return true
    if (item.subItems) {
      return item.subItems.some((sub) => sub.id === activeItem)
    }
    return false
  }

  const toggleFavorite = (itemId: string) => {
    setNavItems((prev) =>
      prev.map((item) =>
        item.id === itemId ? { ...item, isFavorite: !item.isFavorite } : item
      )
    )
  }

  const toggleHidden = (itemId: string) => {
    setHiddenItems((prev) => {
      const newSet = new Set(prev)
      if (newSet.has(itemId)) {
        newSet.delete(itemId)
      } else {
        newSet.add(itemId)
      }
      return newSet
    })
  }

  const openInNewTab = (itemId: string) => {
    // In a real app, this would open the route in a new tab
    window.open(`/${itemId.replace("-", "/")}`, "_blank")
  }

  const visibleNavItems = navItems.filter((item) => !hiddenItems.has(item.id))

  return (
    <motion.aside
      initial={false}
      animate={{ width: isCollapsed ? 64 : 256 }}
      transition={{ duration: 0.2, ease: "easeInOut" }}
      className="h-screen bg-[#1E293B] flex flex-col overflow-hidden shrink-0"
    >
      {/* Logo Section */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-slate-700">
        <AnimatePresence mode="wait">
          {!isCollapsed && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="flex items-center gap-2"
            >
              <div className="w-8 h-8 rounded-lg bg-[#22C55E] flex items-center justify-center">
                <Clock className="w-5 h-5 text-white" />
              </div>
              <span className="text-white font-semibold text-lg">Hubstaff</span>
            </motion.div>
          )}
        </AnimatePresence>
        <button
          onClick={onToggleCollapse}
          className="w-8 h-8 flex items-center justify-center rounded-md hover:bg-slate-700 transition-colors"
        >
          <motion.div animate={{ rotate: isCollapsed ? 180 : 0 }} transition={{ duration: 0.2 }}>
            <ChevronLeft className="w-5 h-5 text-slate-400" />
          </motion.div>
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent">
        <ul className="space-y-1 px-2">
          {visibleNavItems.map((item) => {
            const Icon = item.icon
            const isActive = isItemActive(item)
            const isExpanded = expandedItems.includes(item.label)
            const hasSubItems = item.subItems && item.subItems.length > 0

            return (
              <li key={item.label}>
                <ContextMenu.Root>
                  <ContextMenu.Trigger asChild>
                    <button
                      onClick={() => handleItemClick(item)}
                      className={cn(
                        "w-full flex items-center gap-3 px-3 py-2.5 rounded-md transition-all duration-150 group relative",
                        isActive
                          ? "bg-slate-700/50 text-white"
                          : "text-slate-400 hover:bg-slate-700/30 hover:text-slate-200"
                      )}
                    >
                      {/* Active indicator */}
                      {isActive && (
                        <motion.div
                          layoutId="activeIndicator"
                          className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-[#22C55E] rounded-r-full"
                          transition={{ type: "spring", stiffness: 300, damping: 30 }}
                        />
                      )}

                      <Icon className={cn("w-5 h-5 shrink-0", item.isFavorite && "text-yellow-400")} />

                      <AnimatePresence mode="wait">
                        {!isCollapsed && (
                          <motion.span
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -10 }}
                            transition={{ duration: 0.15 }}
                            className="flex-1 text-left text-sm font-medium truncate"
                          >
                            {item.label}
                          </motion.span>
                        )}
                      </AnimatePresence>

                      {!isCollapsed && hasSubItems && (
                        <motion.div animate={{ rotate: isExpanded ? 180 : 0 }} transition={{ duration: 0.2 }}>
                          <ChevronDown className="w-4 h-4 text-slate-500" />
                        </motion.div>
                      )}

                      {/* Favorite indicator */}
                      {!isCollapsed && item.isFavorite && item.id !== "favorites" && (
                        <Star className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
                      )}
                    </button>
                  </ContextMenu.Trigger>

                  <ContextMenu.Portal>
                    <ContextMenu.Content
                      className="min-w-[180px] bg-white rounded-lg shadow-xl border border-slate-200 p-1.5 z-50 animate-in fade-in-0 zoom-in-95"
                      sideOffset={5}
                    >
                      <ContextMenu.Item
                        onClick={() => toggleFavorite(item.id)}
                        className="flex items-center gap-2 px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 rounded-md cursor-pointer outline-none"
                      >
                        <Star
                          className={cn(
                            "w-4 h-4",
                            item.isFavorite ? "text-yellow-500 fill-yellow-500" : "text-slate-500"
                          )}
                        />
                        {item.isFavorite ? "Remove from Favorites" : "Add to Favorites"}
                      </ContextMenu.Item>

                      <ContextMenu.Item
                        onClick={() => openInNewTab(item.id)}
                        className="flex items-center gap-2 px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 rounded-md cursor-pointer outline-none"
                      >
                        <ExternalLink className="w-4 h-4 text-slate-500" />
                        Open in New Tab
                      </ContextMenu.Item>

                      <ContextMenu.Separator className="h-px bg-slate-200 my-1" />

                      <ContextMenu.Item
                        onClick={() => toggleHidden(item.id)}
                        className="flex items-center gap-2 px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 rounded-md cursor-pointer outline-none"
                      >
                        <EyeOff className="w-4 h-4 text-slate-500" />
                        Hide from Sidebar
                      </ContextMenu.Item>
                    </ContextMenu.Content>
                  </ContextMenu.Portal>
                </ContextMenu.Root>

                {/* Sub Items */}
                <AnimatePresence>
                  {!isCollapsed && hasSubItems && isExpanded && (
                    <motion.ul
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2, ease: "easeInOut" }}
                      className="overflow-hidden"
                    >
                      {item.subItems?.map((subItem) => {
                        const isSubActive = activeItem === subItem.id
                        return (
                          <li key={subItem.id}>
                            <ContextMenu.Root>
                              <ContextMenu.Trigger asChild>
                                <button
                                  onClick={() => handleSubItemClick(subItem.id)}
                                  className={cn(
                                    "w-full text-left pl-11 pr-3 py-2 text-sm transition-colors rounded-md",
                                    isSubActive
                                      ? "text-[#22C55E] bg-slate-700/30"
                                      : "text-slate-400 hover:text-slate-200 hover:bg-slate-700/20"
                                  )}
                                >
                                  {subItem.label}
                                </button>
                              </ContextMenu.Trigger>

                              <ContextMenu.Portal>
                                <ContextMenu.Content
                                  className="min-w-[180px] bg-white rounded-lg shadow-xl border border-slate-200 p-1.5 z-50 animate-in fade-in-0 zoom-in-95"
                                  sideOffset={5}
                                >
                                  <ContextMenu.Item
                                    onClick={() => openInNewTab(subItem.id)}
                                    className="flex items-center gap-2 px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 rounded-md cursor-pointer outline-none"
                                  >
                                    <ExternalLink className="w-4 h-4 text-slate-500" />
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
              </li>
            )
          })}
        </ul>

        {/* Hidden Items Recovery */}
        {hiddenItems.size > 0 && !isCollapsed && (
          <div className="px-2 mt-4 pt-4 border-t border-slate-700">
            <p className="text-xs text-slate-500 px-3 mb-2">Hidden Items</p>
            <ul className="space-y-1">
              {Array.from(hiddenItems).map((itemId) => {
                const item = navItems.find((n) => n.id === itemId)
                if (!item) return null
                const Icon = item.icon
                return (
                  <li key={itemId}>
                    <button
                      onClick={() => toggleHidden(itemId)}
                      className="w-full flex items-center gap-3 px-3 py-2 rounded-md text-slate-500 hover:bg-slate-700/30 hover:text-slate-300 transition-colors"
                    >
                      <Icon className="w-4 h-4" />
                      <span className="flex-1 text-left text-sm truncate">{item.label}</span>
                      <Eye className="w-4 h-4" />
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>
        )}
      </nav>
    </motion.aside>
  )
}
