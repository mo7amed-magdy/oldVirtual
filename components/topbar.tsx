"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  HelpCircle,
  Bell,
  Sparkles,
  UserCircle,
  ChevronDown,
  Building2,
  Square,
  Play,
} from "lucide-react"
import { cn } from "@/lib/utils"

interface TopbarRightItem {
  label: string
  icon: React.ElementType
  hasBadge: boolean
}

const topbarRightItems: TopbarRightItem[] = [
  { label: "Help", icon: HelpCircle, hasBadge: false },
  { label: "Notifications", icon: Bell, hasBadge: true },
  { label: "What's new?", icon: Sparkles, hasBadge: false },
  { label: "Profile", icon: UserCircle, hasBadge: false },
]

export function Topbar() {
  const [isTimerActive, setIsTimerActive] = useState(true)
  const [time, setTime] = useState(8085) // 02:14:45 in seconds
  const [isOrgDropdownOpen, setIsOrgDropdownOpen] = useState(false)

  useEffect(() => {
    if (!isTimerActive) return

    const interval = setInterval(() => {
      setTime((prev) => prev + 1)
    }, 1000)

    return () => clearInterval(interval)
  }, [isTimerActive])

  const formatTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600)
    const mins = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60
    return `${hrs.toString().padStart(2, "0")}:${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
  }

  const toggleTimer = () => {
    setIsTimerActive((prev) => !prev)
  }

  return (
    <header className="h-16 bg-white border-b border-[#E2E8F0] flex items-center justify-between px-4 shrink-0">
      {/* Left: Org Switcher */}
      <div className="relative">
        <button
          onClick={() => setIsOrgDropdownOpen(!isOrgDropdownOpen)}
          className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-100 transition-colors"
        >
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#22C55E] to-emerald-600 flex items-center justify-center">
            <Building2 className="w-4 h-4 text-white" />
          </div>
          <span className="text-sm font-medium text-slate-700">My Organization</span>
          <ChevronDown className="w-4 h-4 text-slate-500" />
        </button>

        <AnimatePresence>
          {isOrgDropdownOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-10"
                onClick={() => setIsOrgDropdownOpen(false)}
              />
              <motion.div
                initial={{ opacity: 0, y: -10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.95 }}
                transition={{ duration: 0.15, ease: "easeOut" }}
                className="absolute top-full left-0 mt-2 w-64 bg-white rounded-xl shadow-lg border border-slate-200 py-2 z-20"
              >
                <div className="px-3 py-2 border-b border-slate-100">
                  <p className="text-xs text-slate-500 uppercase tracking-wider">Switch organization</p>
                </div>
                <div className="py-1">
                  <button className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-slate-50 transition-colors">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#22C55E] to-emerald-600 flex items-center justify-center">
                      <Building2 className="w-4 h-4 text-white" />
                    </div>
                    <div className="text-left">
                      <p className="text-sm font-medium text-slate-700">My Organization</p>
                      <p className="text-xs text-slate-500">12 members</p>
                    </div>
                  </button>
                  <button className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-slate-50 transition-colors">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
                      <Building2 className="w-4 h-4 text-white" />
                    </div>
                    <div className="text-left">
                      <p className="text-sm font-medium text-slate-700">Acme Corp</p>
                      <p className="text-xs text-slate-500">5 members</p>
                    </div>
                  </button>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>

      {/* Center: Timer Widget */}
      <div className="flex items-center gap-3 bg-slate-50 rounded-full px-4 py-2">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-slate-600">Frontend Architecture</span>
          <span className="text-slate-300">›</span>
        </div>
        <motion.span
          key={time}
          initial={{ opacity: 0.5 }}
          animate={{ opacity: 1 }}
          className="text-lg font-mono font-semibold text-slate-800 tabular-nums"
        >
          {formatTime(time)}
        </motion.span>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={toggleTimer}
          className={cn(
            "w-10 h-10 rounded-full flex items-center justify-center transition-colors",
            isTimerActive ? "bg-[#EF4444] hover:bg-red-600" : "bg-[#22C55E] hover:bg-emerald-600"
          )}
        >
          {isTimerActive ? (
            <Square className="w-4 h-4 text-white fill-white" />
          ) : (
            <Play className="w-4 h-4 text-white fill-white ml-0.5" />
          )}
        </motion.button>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-1">
        {topbarRightItems.map((item) => {
          const Icon = item.icon
          const isProfile = item.label === "Profile"

          return (
            <motion.button
              key={item.label}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className={cn(
                "relative flex items-center justify-center transition-colors",
                isProfile
                  ? "w-8 h-8 rounded-full border-2 border-slate-200 bg-gradient-to-br from-slate-100 to-slate-200"
                  : "w-10 h-10 rounded-lg hover:bg-slate-100"
              )}
              title={item.label}
            >
              <Icon className={cn("text-slate-600", isProfile ? "w-5 h-5" : "w-5 h-5")} />
              {item.hasBadge && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full"
                />
              )}
            </motion.button>
          )
        })}
      </div>
    </header>
  )
}
