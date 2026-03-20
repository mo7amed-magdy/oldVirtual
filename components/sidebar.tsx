"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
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
  type LucideIcon,
} from "lucide-react"
import { cn } from "@/lib/utils"

interface NavItem {
  label: string
  icon: LucideIcon
  subItems: string[] | null
  isFavorite: boolean
}

const navItems: NavItem[] = [
  { label: "Favorites", icon: Star, subItems: null, isFavorite: true },
  { label: "Dashboard", icon: LayoutDashboard, subItems: null, isFavorite: false },
  { label: "Timesheets", icon: Clock, subItems: ["View & edit", "Approvals"], isFavorite: false },
  { label: "Activity", icon: Zap, subItems: ["Screenshots", "Apps", "URLs"], isFavorite: false },
  {
    label: "Insights",
    icon: TrendingUp,
    subItems: ["Highlights", "Performance", "Timeline", "Unusual activity", "Smart notifications", "Output"],
    isFavorite: false,
  },
  { label: "Project Management", icon: Folder, subItems: ["Projects", "Tasks", "Clients"], isFavorite: false },
  { label: "Calendar", icon: Calendar, subItems: ["Schedules", "Time off requests"], isFavorite: false },
  {
    label: "Reports",
    icon: BarChart3,
    subItems: [
      "Time & activity",
      "Time & activity (Legacy)",
      "Daily totals (Weekly)",
      "Amounts owed",
      "Payments",
      "All reports",
      "Customized reports",
    ],
    isFavorite: false,
  },
  { label: "People", icon: Users, subItems: ["Members", "Teams"], isFavorite: false },
  {
    label: "Financials",
    icon: DollarSign,
    subItems: ["Overview", "Manage payroll", "Create payments", "Payment records", "Invoices", "Expenses"],
    isFavorite: false,
  },
  { label: "Silent App", icon: Ghost, subItems: ["How it works"], isFavorite: false },
  {
    label: "Settings",
    icon: Settings,
    subItems: ["All settings", "Activity & tracking", "Integrations", "Billing"],
    isFavorite: false,
  },
]

interface SidebarProps {
  isCollapsed: boolean
  onToggleCollapse: () => void
}

export function Sidebar({ isCollapsed, onToggleCollapse }: SidebarProps) {
  const [activeItem, setActiveItem] = useState<string>("Dashboard")
  const [expandedItems, setExpandedItems] = useState<string[]>([])

  const toggleExpand = (label: string) => {
    setExpandedItems((prev) => (prev.includes(label) ? prev.filter((item) => item !== label) : [...prev, label]))
  }

  const handleItemClick = (item: NavItem) => {
    if (item.subItems) {
      toggleExpand(item.label)
    } else {
      setActiveItem(item.label)
    }
  }

  const handleSubItemClick = (parentLabel: string, subItem: string) => {
    setActiveItem(`${parentLabel}-${subItem}`)
  }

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
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = activeItem === item.label || activeItem.startsWith(`${item.label}-`)
            const isExpanded = expandedItems.includes(item.label)
            const hasSubItems = item.subItems && item.subItems.length > 0

            return (
              <li key={item.label}>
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
                </button>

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
                        const isSubActive = activeItem === `${item.label}-${subItem}`
                        return (
                          <li key={subItem}>
                            <button
                              onClick={() => handleSubItemClick(item.label, subItem)}
                              className={cn(
                                "w-full text-left pl-11 pr-3 py-2 text-sm transition-colors rounded-md",
                                isSubActive
                                  ? "text-[#22C55E] bg-slate-700/30"
                                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-700/20"
                              )}
                            >
                              {subItem}
                            </button>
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
      </nav>
    </motion.aside>
  )
}
