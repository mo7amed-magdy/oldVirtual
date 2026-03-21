"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Download,
  Filter,
  Grid3X3,
  List,
  Monitor,
  Search,
  Maximize2,
  X,
  Clock,
  User,
  Trash2,
  BarChart2,
  Focus,
  AlertTriangle,
  Target,
} from "lucide-react"
import { cn } from "@/lib/utils"

interface Screenshot {
  id: string
  member: string
  avatar: string
  project: string
  timestamp: string
  time: string
  activityLevel: number
  activeApp: string
}

interface InsightSection {
  id: string
  icon: React.ReactNode
  title: string
  points: string[]
  description?: string
}

const screenshots: Screenshot[] = [
  {
    id: "1",
    member: "Sarah Johnson",
    avatar: "SJ",
    project: "Frontend Architecture",
    timestamp: "Jan 15, 2024",
    time: "09:15 AM",
    activityLevel: 87,
    activeApp: "VS Code",
  },
  {
    id: "2",
    member: "Mike Chen",
    avatar: "MC",
    project: "API Development",
    timestamp: "Jan 15, 2024",
    time: "10:30 AM",
    activityLevel: 92,
    activeApp: "IntelliJ IDEA",
  },
  {
    id: "3",
    member: "Emily Davis",
    avatar: "ED",
    project: "UI/UX Design",
    timestamp: "Jan 15, 2024",
    time: "11:45 AM",
    activityLevel: 78,
    activeApp: "Figma",
  },
  {
    id: "4",
    member: "Alex Thompson",
    avatar: "AT",
    project: "Backend Services",
    timestamp: "Jan 15, 2024",
    time: "02:00 PM",
    activityLevel: 65,
    activeApp: "Terminal",
  },
  {
    id: "5",
    member: "Lisa Wang",
    avatar: "LW",
    project: "Mobile App",
    timestamp: "Jan 15, 2024",
    time: "03:15 PM",
    activityLevel: 94,
    activeApp: "Xcode",
  },
  {
    id: "6",
    member: "Sarah Johnson",
    avatar: "SJ",
    project: "Frontend Architecture",
    timestamp: "Jan 15, 2024",
    time: "04:30 PM",
    activityLevel: 81,
    activeApp: "Chrome DevTools",
  },
  {
    id: "7",
    member: "Mike Chen",
    avatar: "MC",
    project: "API Development",
    timestamp: "Jan 15, 2024",
    time: "05:00 PM",
    activityLevel: 73,
    activeApp: "Postman",
  },
  {
    id: "8",
    member: "Emily Davis",
    avatar: "ED",
    project: "UI/UX Design",
    timestamp: "Jan 15, 2024",
    time: "05:45 PM",
    activityLevel: 88,
    activeApp: "Adobe XD",
  },
]

const insightSections: InsightSection[] = [
  {
    id: "work-time",
    icon: <BarChart2 className="w-4 h-4" />,
    title: "WORK TIME CLASSIFICATION",
    points: ["Core work", "Non-core work", "Unproductive"],
  },
  {
    id: "focus-time",
    icon: <Focus className="w-4 h-4" />,
    title: "FOCUS TIME",
    description: "Learn about distractions keeping your team from completing tasks",
    points: [],
  },
  {
    id: "unusual-activity",
    icon: <AlertTriangle className="w-4 h-4" />,
    title: "UNUSUAL ACTIVITY INSTANCES",
    points: ["Suspicious app / URL", "Unusually high activity", "Low single input activity"],
  },
  {
    id: "activity-benchmarks",
    icon: <Target className="w-4 h-4" />,
    title: "ACTIVITY BENCHMARKS",
    points: ["Worked time", "Avg. activity"],
  },
]

const getActivityColor = (level: number) => {
  if (level >= 80) return "bg-emerald-500"
  if (level >= 60) return "bg-amber-500"
  return "bg-red-500"
}

const getActivityTextColor = (level: number) => {
  if (level >= 80) return "text-emerald-600"
  if (level >= 60) return "text-amber-600"
  return "text-red-600"
}

function InsightCard({ section }: { section: InsightSection }) {
  return (
    <div className="flex-1 min-w-0 bg-white rounded-xl border border-slate-100 shadow-sm p-5 flex flex-col gap-3">
      <div className="flex items-center gap-2 text-slate-400">
        {section.icon}
        <span className="text-[10px] font-semibold tracking-widest uppercase text-slate-400">
          {section.title}
        </span>
      </div>

      {section.description ? (
        <p className="text-sm text-slate-500 leading-relaxed">{section.description}</p>
      ) : null}

      {section.points.length > 0 && (
        <div className="flex flex-col gap-2 mt-auto">
          {section.points.map((point) => (
            <div key={point} className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-slate-300 shrink-0" />
              <span className="text-sm text-slate-500">{point}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export function ActivityScreenshots() {
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid")
  const [selectedScreenshot, setSelectedScreenshot] = useState<Screenshot | null>(null)
  const [selectedMember, setSelectedMember] = useState("all")

  const members = ["all", ...new Set(screenshots.map((s) => s.member))]
  const filteredScreenshots =
    selectedMember === "all" ? screenshots : screenshots.filter((s) => s.member === selectedMember)

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
      >
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Screenshots</h1>
          <p className="text-slate-500 mt-1">View activity screenshots from your team</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors">
            <Download className="w-4 h-4" />
            Export
          </button>
        </div>
      </motion.div>

      {/* Insight Sections */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="flex gap-4 overflow-x-auto pb-1"
      >
        {insightSections.map((section, i) => (
          <motion.div
            key={section.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 + i * 0.07 }}
            className="flex-1 min-w-[200px]"
          >
            <InsightCard section={section} />
          </motion.div>
        ))}
      </motion.div>

      {/* Filters Bar */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white rounded-xl border border-slate-100 shadow-sm p-4"
      >
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex items-center gap-2">
            <button className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
              <ChevronLeft className="w-5 h-5 text-slate-600" />
            </button>
            <button className="flex items-center gap-2 px-3 py-2 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors">
              <Calendar className="w-4 h-4 text-slate-600" />
              <span className="text-sm font-medium text-slate-700">January 15, 2024</span>
            </button>
            <button className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
              <ChevronRight className="w-5 h-5 text-slate-600" />
            </button>
          </div>

          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by project or app..."
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#22C55E]/20 focus:border-[#22C55E]"
            />
          </div>

          <select
            value={selectedMember}
            onChange={(e) => setSelectedMember(e.target.value)}
            className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#22C55E]/20 focus:border-[#22C55E]"
          >
            <option value="all">All Members</option>
            {members.slice(1).map((member) => (
              <option key={member} value={member}>
                {member}
              </option>
            ))}
          </select>

          <div className="flex items-center bg-slate-100 rounded-lg p-1">
            <button
              onClick={() => setViewMode("grid")}
              className={cn(
                "p-2 rounded-md transition-colors",
                viewMode === "grid" ? "bg-white shadow-sm text-slate-800" : "text-slate-500"
              )}
            >
              <Grid3X3 className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={cn(
                "p-2 rounded-md transition-colors",
                viewMode === "list" ? "bg-white shadow-sm text-slate-800" : "text-slate-500"
              )}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </motion.div>

      {/* Screenshots Grid/List */}
      {viewMode === "grid" ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
        >
          {filteredScreenshots.map((screenshot, index) => (
            <motion.div
              key={screenshot.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 + index * 0.05 }}
              whileHover={{ y: -4 }}
              className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden group cursor-pointer"
              onClick={() => setSelectedScreenshot(screenshot)}
            >
              <div className="relative aspect-video bg-gradient-to-br from-slate-100 to-slate-200">
                <div className="absolute inset-0 flex items-center justify-center">
                  <Monitor className="w-12 h-12 text-slate-300" />
                </div>
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <Maximize2 className="w-8 h-8 text-white" />
                </div>
                <div className="absolute top-2 right-2">
                  <span
                    className={cn(
                      "inline-flex items-center px-2 py-1 rounded-full text-xs font-bold text-white",
                      getActivityColor(screenshot.activityLevel)
                    )}
                  >
                    {screenshot.activityLevel}%
                  </span>
                </div>
              </div>

              <div className="p-4">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-slate-200 to-slate-300 flex items-center justify-center text-xs font-semibold text-slate-600">
                    {screenshot.avatar}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-800 truncate">{screenshot.member}</p>
                    <p className="text-xs text-slate-500">{screenshot.time}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-500 truncate">{screenshot.project}</span>
                  <span className="text-xs font-medium text-slate-600">{screenshot.activeApp}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden"
        >
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-5 py-3">Member</th>
                <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-5 py-3">Time</th>
                <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-5 py-3">Project</th>
                <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-5 py-3">App</th>
                <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-5 py-3">Activity</th>
                <th className="text-right text-xs font-medium text-slate-500 uppercase tracking-wider px-5 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredScreenshots.map((screenshot) => (
                <tr
                  key={screenshot.id}
                  className="hover:bg-slate-50 transition-colors cursor-pointer"
                  onClick={() => setSelectedScreenshot(screenshot)}
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-slate-200 to-slate-300 flex items-center justify-center text-xs font-semibold text-slate-600">
                        {screenshot.avatar}
                      </div>
                      <span className="text-sm font-medium text-slate-700">{screenshot.member}</span>
                    </div>
                  </td>
                  <td className="px-5 py-4"><span className="text-sm text-slate-600">{screenshot.time}</span></td>
                  <td className="px-5 py-4"><span className="text-sm text-slate-600">{screenshot.project}</span></td>
                  <td className="px-5 py-4"><span className="text-sm text-slate-600">{screenshot.activeApp}</span></td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={cn("h-full rounded-full", getActivityColor(screenshot.activityLevel))}
                          style={{ width: `${screenshot.activityLevel}%` }}
                        />
                      </div>
                      <span className={cn("text-sm font-medium", getActivityTextColor(screenshot.activityLevel))}>
                        {screenshot.activityLevel}%
                      </span>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={(e) => { e.stopPropagation(); setSelectedScreenshot(screenshot) }}
                        className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                      >
                        <Maximize2 className="w-4 h-4 text-slate-500" />
                      </button>
                      <button
                        onClick={(e) => e.stopPropagation()}
                        className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4 text-slate-500" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </motion.div>
      )}

      {/* Screenshot Modal */}
      <AnimatePresence>
        {selectedScreenshot && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
            onClick={() => setSelectedScreenshot(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-xl max-w-4xl w-full overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between p-4 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-slate-200 to-slate-300 flex items-center justify-center font-semibold text-slate-600">
                    {selectedScreenshot.avatar}
                  </div>
                  <div>
                    <p className="font-semibold text-slate-800">{selectedScreenshot.member}</p>
                    <p className="text-sm text-slate-500">
                      {selectedScreenshot.timestamp} at {selectedScreenshot.time}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedScreenshot(null)}
                  className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-slate-500" />
                </button>
              </div>

              <div className="aspect-video bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center">
                <Monitor className="w-24 h-24 text-slate-300" />
              </div>

              <div className="p-4 bg-slate-50 flex items-center justify-between">
                <div className="flex items-center gap-6">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-slate-500" />
                    <span className="text-sm text-slate-600">Activity: {selectedScreenshot.activityLevel}%</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Monitor className="w-4 h-4 text-slate-500" />
                    <span className="text-sm text-slate-600">{selectedScreenshot.activeApp}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-slate-500" />
                    <span className="text-sm text-slate-600">{selectedScreenshot.project}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button className="flex items-center gap-2 px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-200 rounded-lg transition-colors">
                    <Download className="w-4 h-4" />
                    Download
                  </button>
                  <button className="flex items-center gap-2 px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                    <Trash2 className="w-4 h-4" />
                    Delete
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
