//components/activity/screenshots.tsx
"use client"

import { useState, useMemo } from "react"
import { useActivityFeed } from "@/hooks/use-activity-feed"
import { ActivityEmptyState } from "./activity-empty-state"
import { motion, AnimatePresence } from "framer-motion"
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Download,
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
import { usePageSearch } from "@/components/Desktop-APP/page-search-context"

export interface Screenshot {
  id: string
  member: string
  avatar: string
  project: string
  timestamp: string
  time: string
  activityLevel: number
  activeApp: string
  imageData?: string
  pageTitle?: string
  memberId?: string
}

const CORE_APPS = ["VS Code", "IntelliJ IDEA", "Xcode", "Terminal", "Postman"]
const PRODUCTIVE_APPS = ["Figma", "Adobe XD", "Chrome DevTools"]
const SUSPICIOUS_APPS = ["Chrome", "Firefox", "Safari", "YouTube", "Netflix"]
const FOCUS_THRESHOLD = 75
const HIGH_ACTIVITY_THRESHOLD = 90
const LOW_ACTIVITY_THRESHOLD = 50

/** @deprecated Use API feed; kept empty so dashboard widget does not show demo rows */
export const activityScreenshotsData: Screenshot[] = []

export const getScreenshotActivityColor = (level: number) => {
  if (level >= 80) return "bg-emerald-500"
  if (level >= 60) return "bg-amber-500"
  return "bg-red-500"
}

const getActivityTextColor = (level: number) => {
  if (level >= 80) return "text-emerald-600"
  if (level >= 60) return "text-amber-600"
  return "text-red-600"
}

function TopPersonRow({ avatar, name, value, accent }: { avatar: string; name: string; value: string; accent?: "green" | "amber" | "red" }) {
  const accents = { green: "text-emerald-600", amber: "text-amber-600", red: "text-red-500" }
  return (
    <div className="flex items-center gap-2 py-0.5">
      <div className="w-5 h-5 rounded-full bg-slate-100 flex items-center justify-center text-[9px] font-semibold text-slate-500 shrink-0">
        {avatar}
      </div>
      <span className="text-xs text-slate-500 truncate flex-1">{name}</span>
      <span className={cn("text-xs font-semibold shrink-0", accent ? accents[accent] : "text-slate-700")}>{value}</span>
    </div>
  )
}

function WorkTimeSection({ data }: { data: Screenshot[] }) {
  const { totals, topCore, topUnproductive } = useMemo(() => {
    const map: Record<string, { avatar: string; core: number; nonCore: number; unproductive: number; total: number }> = {}
    data.forEach((s) => {
      if (!map[s.member]) map[s.member] = { avatar: s.avatar, core: 0, nonCore: 0, unproductive: 0, total: 0 }
      const e = map[s.member]
      e.total++
      if (CORE_APPS.includes(s.activeApp)) e.core++
      else if (PRODUCTIVE_APPS.includes(s.activeApp)) e.nonCore++
      else e.unproductive++
    })
    let core = 0, nonCore = 0, unproductive = 0
    Object.values(map).forEach((m) => { core += m.core; nonCore += m.nonCore; unproductive += m.unproductive })
    const total = core + nonCore + unproductive || 1
    const sorted = Object.entries(map)
    return {
      totals: { core: Math.round((core / total) * 100), nonCore: Math.round((nonCore / total) * 100), unproductive: Math.round((unproductive / total) * 100) },
      topCore: sorted.sort((a, b) => b[1].core / (b[1].total || 1) - a[1].core / (a[1].total || 1))[0],
      topUnproductive: sorted.sort((a, b) => b[1].unproductive / (b[1].total || 1) - a[1].unproductive / (a[1].total || 1))[0],
    }
  }, [data])

  return (
    <div className="space-y-2.5">
      <div className="flex gap-0.5 h-2 rounded-full overflow-hidden">
        <div className="bg-emerald-400 transition-all" style={{ width: `${totals.core}%` }} />
        <div className="bg-amber-400 transition-all" style={{ width: `${totals.nonCore}%` }} />
        <div className="bg-red-400 transition-all flex-1" />
      </div>
      <div className="flex gap-3 flex-wrap">
        {[
          { label: "Core", value: totals.core, color: "text-emerald-600", dot: "bg-emerald-400" },
          { label: "Non-core", value: totals.nonCore, color: "text-amber-600", dot: "bg-amber-400" },
          { label: "Unprod.", value: totals.unproductive, color: "text-red-500", dot: "bg-red-400" },
        ].map((item) => (
          <div key={item.label} className="flex items-center gap-1">
            <div className={cn("w-1.5 h-1.5 rounded-full", item.dot)} />
            <span className="text-[10px] text-slate-400">{item.label}</span>
            <span className={cn("text-[10px] font-semibold", item.color)}>{item.value}%</span>
          </div>
        ))}
      </div>
      <div className="border-t border-slate-100 pt-2 space-y-0.5">
        {topCore && (
          <TopPersonRow
            avatar={topCore[1].avatar}
            name={topCore[0].split(" ")[0]}
            value={`${Math.round((topCore[1].core / topCore[1].total) * 100)}% core`}
            accent="green"
          />
        )}
        {topUnproductive && topUnproductive[1].unproductive > 0 && (
          <TopPersonRow
            avatar={topUnproductive[1].avatar}
            name={topUnproductive[0].split(" ")[0]}
            value={`${Math.round((topUnproductive[1].unproductive / topUnproductive[1].total) * 100)}% unprod.`}
            accent="red"
          />
        )}
      </div>
    </div>
  )
}

function FocusTimeSection({ data }: { data: Screenshot[] }) {
  const { teamFocus, mostFocused, mostDistracted } = useMemo(() => {
    const map: Record<string, { avatar: string; focused: number; distracted: number; total: number }> = {}
    data.forEach((s) => {
      if (!map[s.member]) map[s.member] = { avatar: s.avatar, focused: 0, distracted: 0, total: 0 }
      map[s.member].total++
      if (s.activityLevel >= FOCUS_THRESHOLD) map[s.member].focused++
      else map[s.member].distracted++
    })
    const all = Object.values(map)
    const total = all.reduce((a, m) => a + m.total, 0) || 1
    const focused = all.reduce((a, m) => a + m.focused, 0)
    const entries = Object.entries(map)
    return {
      teamFocus: Math.round((focused / total) * 100),
      mostFocused: [...entries].sort((a, b) => b[1].focused / (b[1].total || 1) - a[1].focused / (a[1].total || 1))[0],
      mostDistracted: [...entries].sort((a, b) => b[1].distracted / (b[1].total || 1) - a[1].distracted / (a[1].total || 1))[0],
    }
  }, [data])

  return (
    <div className="space-y-2.5">
      <div className="flex items-end gap-2">
        <span className="text-2xl font-bold text-slate-800">{teamFocus}%</span>
        <span className="text-xs text-slate-400 mb-1">team focus rate</span>
      </div>
      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
        <div className="h-full bg-blue-400 rounded-full transition-all" style={{ width: `${teamFocus}%` }} />
      </div>
      <div className="border-t border-slate-100 pt-2 space-y-0.5">
        {mostFocused && (
          <TopPersonRow
            avatar={mostFocused[1].avatar}
            name={mostFocused[0].split(" ")[0]}
            value={`${Math.round((mostFocused[1].focused / mostFocused[1].total) * 100)}% focused`}
            accent="green"
          />
        )}
        {mostDistracted && (
          <TopPersonRow
            avatar={mostDistracted[1].avatar}
            name={mostDistracted[0].split(" ")[0]}
            value={`${Math.round((mostDistracted[1].distracted / mostDistracted[1].total) * 100)}% distracted`}
            accent="amber"
          />
        )}
      </div>
    </div>
  )
}

function UnusualActivitySection({ data }: { data: Screenshot[] }) {
  const flags = useMemo(() => {
    const suspicious: { avatar: string; name: string; app: string }[] = []
    const highActivity: { avatar: string; name: string; level: number }[] = []
    const lowInput: { avatar: string; name: string; level: number }[] = []
    data.forEach((s) => {
      if (SUSPICIOUS_APPS.some((a) => s.activeApp.toLowerCase().includes(a.toLowerCase()))) {
        suspicious.push({ avatar: s.avatar, name: s.member.split(" ")[0], app: s.activeApp })
      }
      if (s.activityLevel >= HIGH_ACTIVITY_THRESHOLD) {
        highActivity.push({ avatar: s.avatar, name: s.member.split(" ")[0], level: s.activityLevel })
      }
      if (s.activityLevel < LOW_ACTIVITY_THRESHOLD) {
        lowInput.push({ avatar: s.avatar, name: s.member.split(" ")[0], level: s.activityLevel })
      }
    })
    return {
      suspicious,
      highActivity: highActivity.sort((a, b) => b.level - a.level),
      lowInput: lowInput.sort((a, b) => a.level - b.level),
    }
  }, [data])

  return (
    <div className="space-y-2.5">
      <div className="grid grid-cols-3 gap-1.5">
        {[
          { label: "Suspicious", count: flags.suspicious.length, color: "text-red-500", bg: "bg-red-50" },
          { label: "High activity", count: flags.highActivity.length, color: "text-amber-600", bg: "bg-amber-50" },
          { label: "Low input", count: flags.lowInput.length, color: "text-slate-500", bg: "bg-slate-50" },
        ].map((item) => (
          <div key={item.label} className={cn("rounded-lg p-2 text-center", item.bg)}>
            <div className={cn("text-base font-bold leading-tight", item.color)}>{item.count}</div>
            <div className="text-[9px] text-slate-400 leading-tight mt-0.5">{item.label}</div>
          </div>
        ))}
      </div>
      <div className="border-t border-slate-100 pt-2 space-y-0.5">
        {flags.highActivity[0] && (
          <TopPersonRow
            avatar={flags.highActivity[0].avatar}
            name={flags.highActivity[0].name}
            value={`${flags.highActivity[0].level}% activity`}
            accent="amber"
          />
        )}
        {flags.suspicious[0] && (
          <TopPersonRow
            avatar={flags.suspicious[0].avatar}
            name={flags.suspicious[0].name}
            value={flags.suspicious[0].app}
            accent="red"
          />
        )}
        {flags.suspicious.length === 0 && flags.highActivity.length === 0 && flags.lowInput.length === 0 && (
          <p className="text-xs text-slate-400 py-1">No unusual instances detected</p>
        )}
      </div>
    </div>
  )
}

function BenchmarksSection({ data }: { data: Screenshot[] }) {
  const { teamAvgActivity, topWorked, topActivity, memberCount } = useMemo(() => {
    const map: Record<string, { avatar: string; count: number; totalActivity: number }> = {}
    data.forEach((s) => {
      if (!map[s.member]) map[s.member] = { avatar: s.avatar, count: 0, totalActivity: 0 }
      map[s.member].count++
      map[s.member].totalActivity += s.activityLevel
    })
    const members = Object.entries(map).map(([name, m]) => ({
      name,
      avatar: m.avatar,
      count: m.count,
      avgActivity: Math.round(m.totalActivity / m.count),
    }))
    return {
      memberCount: members.length,
      teamAvgActivity: Math.round(data.reduce((a, s) => a + s.activityLevel, 0) / (data.length || 1)),
      topWorked: [...members].sort((a, b) => b.count - a.count)[0],
      topActivity: [...members].sort((a, b) => b.avgActivity - a.avgActivity)[0],
    }
  }, [data])

  return (
    <div className="space-y-2.5">
      <div className="grid grid-cols-2 gap-2">
        <div className="bg-slate-50 rounded-lg p-2 text-center">
          <div className="text-base font-bold text-slate-700 leading-tight">{memberCount}</div>
          <div className="text-[9px] text-slate-400 mt-0.5">active members</div>
        </div>
        <div className="bg-slate-50 rounded-lg p-2 text-center">
          <div className={cn("text-base font-bold leading-tight", getActivityTextColor(teamAvgActivity))}>{teamAvgActivity}%</div>
          <div className="text-[9px] text-slate-400 mt-0.5">avg. activity</div>
        </div>
      </div>
      <div className="border-t border-slate-100 pt-2 space-y-0.5">
        {topWorked && (
          <TopPersonRow
            avatar={topWorked.avatar}
            name={topWorked.name.split(" ")[0]}
            value={`${topWorked.count} captures`}
            accent="green"
          />
        )}
        {topActivity && (
          <TopPersonRow
            avatar={topActivity.avatar}
            name={topActivity.name.split(" ")[0]}
            value={`${topActivity.avgActivity}% avg`}
            accent="green"
          />
        )}
      </div>
    </div>
  )
}

const insightCards = [
  { id: "work-time", icon: <BarChart2 className="w-4 h-4" />, title: "WORK TIME CLASSIFICATION", Component: WorkTimeSection },
  { id: "focus-time", icon: <Focus className="w-4 h-4" />, title: "FOCUS TIME", Component: FocusTimeSection },
  { id: "unusual-activity", icon: <AlertTriangle className="w-4 h-4" />, title: "UNUSUAL ACTIVITY INSTANCES", Component: UnusualActivitySection },
  { id: "activity-benchmarks", icon: <Target className="w-4 h-4" />, title: "ACTIVITY BENCHMARKS", Component: BenchmarksSection },
]

export function ActivityScreenshots() {
  const { query: searchQuery, setQuery: setSearchQuery } = usePageSearch()
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid")
  const [selectedScreenshot, setSelectedScreenshot] = useState<Screenshot | null>(null)
  const [selectedMemberId, setSelectedMemberId] = useState("all")
  const { data: liveRows, members: liveMembers, loading, disabledReason } = useActivityFeed<Screenshot[]>(
    "screenshots",
    selectedMemberId,
  )

  const filteredScreenshots = liveRows ?? []
  const memberOptions = [
    { id: "all", name: "All members" },
    ...liveMembers.map((m) => ({ id: m.id, name: m.name })),
  ]
  const memberFiltered =
    selectedMemberId === "all"
      ? filteredScreenshots
      : filteredScreenshots.filter(
          (s) =>
            s.memberId === selectedMemberId ||
            s.member === liveMembers.find((m) => m.id === selectedMemberId)?.name,
        )

  const searchLower = searchQuery.trim().toLowerCase()
  const displayScreenshots = searchLower
    ? memberFiltered.filter(
        (s) =>
          s.project.toLowerCase().includes(searchLower) ||
          s.activeApp.toLowerCase().includes(searchLower) ||
          s.member.toLowerCase().includes(searchLower) ||
          (s.pageTitle?.toLowerCase().includes(searchLower) ?? false),
      )
    : memberFiltered

  return (
    <div className="p-6 space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
      >
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Screenshots</h1>
          <p className="text-slate-500 mt-1">
            Task-time screen capture (not enabled). Activity levels use presence in the app.
          </p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors self-start">
          <Download className="w-4 h-4" />
          Export
        </button>
      </motion.div>

      {/* Insight Sections */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
      >
        {insightCards.map(({ id, icon, title, Component }, i) => (
          <motion.div
            key={id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 + i * 0.07 }}
            className="bg-white rounded-xl border border-slate-100 shadow-sm p-4 flex flex-col gap-3"
          >
            <div className="flex items-center gap-2">
              <span className="text-slate-400">{icon}</span>
              <span className="text-[10px] font-semibold tracking-widest uppercase text-slate-400">{title}</span>
            </div>
            <Component data={displayScreenshots} />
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
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by project or app..."
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#22C55E]/20 focus:border-[#22C55E]"
            />
          </div>
          <select
            value={selectedMemberId}
            onChange={(e) => setSelectedMemberId(e.target.value)}
            className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#22C55E]/20 focus:border-[#22C55E]"
          >
            {memberOptions.map((m) => (
              <option key={m.id} value={m.id}>{m.name}</option>
            ))}
          </select>
          {loading ? <span className="text-xs text-slate-400 self-center">Loading…</span> : null}
          <div className="flex items-center bg-slate-100 rounded-lg p-1">
            <button
              onClick={() => setViewMode("grid")}
              className={cn("p-2 rounded-md transition-colors", viewMode === "grid" ? "bg-white shadow-sm text-slate-800" : "text-slate-500")}
            >
              <Grid3X3 className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={cn("p-2 rounded-md transition-colors", viewMode === "list" ? "bg-white shadow-sm text-slate-800" : "text-slate-500")}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </motion.div>

      {!loading && displayScreenshots.length === 0 ? (
        <ActivityEmptyState
          title="Screenshot capture is off"
          description={
            disabledReason ??
            "Screen captures will be tied to task tracking when that feature ships. For now, activity levels come from mouse and keyboard presence while you work in the app."
          }
        />
      ) : null}

      {/* Screenshots Grid/List */}
      {!loading && displayScreenshots.length > 0 && viewMode === "grid" ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
        >
          {displayScreenshots.map((screenshot, index) => (
            <motion.div
              key={screenshot.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 + index * 0.05 }}
              whileHover={{ y: -4 }}
              className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden group cursor-pointer"
              onClick={() => setSelectedScreenshot(screenshot)}
            >
              <div className="relative aspect-video bg-linear-to-br from-slate-100 to-slate-200">
                {screenshot.imageData ? (
                  <img
                    src={screenshot.imageData}
                    alt=""
                    className="absolute inset-0 h-full w-full object-cover object-top"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Monitor className="w-12 h-12 text-slate-300" />
                  </div>
                )}
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <Maximize2 className="w-8 h-8 text-white" />
                </div>
                <div className="absolute top-2 right-2">
                  <span className={cn("inline-flex items-center px-2 py-1 rounded-full text-xs font-bold text-white", getScreenshotActivityColor(screenshot.activityLevel))}>
                    {screenshot.activityLevel}%
                  </span>
                </div>
              </div>
              <div className="p-4">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-8 h-8 rounded-full bg-linear-to-br from-slate-200 to-slate-300 flex items-center justify-center text-xs font-semibold text-slate-600">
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
      ) : !loading && displayScreenshots.length > 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden"
        >
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                {["Member", "Time", "Project", "App", "Activity"].map((h) => (
                  <th key={h} className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-5 py-3">{h}</th>
                ))}
                <th className="text-right text-xs font-medium text-slate-500 uppercase tracking-wider px-5 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {displayScreenshots.map((screenshot) => (
                <tr
                  key={screenshot.id}
                  className="hover:bg-slate-50 transition-colors cursor-pointer"
                  onClick={() => setSelectedScreenshot(screenshot)}
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-linear-to-br from-slate-200 to-slate-300 flex items-center justify-center text-xs font-semibold text-slate-600">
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
                        <div className={cn("h-full rounded-full", getScreenshotActivityColor(screenshot.activityLevel))} style={{ width: `${screenshot.activityLevel}%` }} />
                      </div>
                      <span className={cn("text-sm font-medium", getActivityTextColor(screenshot.activityLevel))}>{screenshot.activityLevel}%</span>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center justify-end gap-1">
                      <button onClick={(e) => { e.stopPropagation(); setSelectedScreenshot(screenshot) }} className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
                        <Maximize2 className="w-4 h-4 text-slate-500" />
                      </button>
                      <button onClick={(e) => e.stopPropagation()} className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
                        <Trash2 className="w-4 h-4 text-slate-500" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </motion.div>
      ) : null}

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
                  <div className="w-10 h-10 rounded-full bg-linear-to-br from-slate-200 to-slate-300 flex items-center justify-center font-semibold text-slate-600">
                    {selectedScreenshot.avatar}
                  </div>
                  <div>
                    <p className="font-semibold text-slate-800">{selectedScreenshot.member}</p>
                    <p className="text-sm text-slate-500">{selectedScreenshot.timestamp} at {selectedScreenshot.time}</p>
                  </div>
                </div>
                <button onClick={() => setSelectedScreenshot(null)} className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
                  <X className="w-5 h-5 text-slate-500" />
                </button>
              </div>
              <div className="aspect-video bg-linear-to-br from-slate-100 to-slate-200 flex items-center justify-center">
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

