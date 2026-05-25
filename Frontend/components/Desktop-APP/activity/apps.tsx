"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { useActivityFeed } from "@/hooks/use-activity-feed"
import { ActivityEmptyState } from "./activity-empty-state"
import { motion } from "framer-motion"
import { Search, TrendingUp, TrendingDown, Clock, Minus } from "lucide-react"
import { useStandardReportLayout } from "@/components/Desktop-APP/reports/standard-report-layout"
import { cn } from "@/lib/utils"
import { usePageSearch } from "@/components/Desktop-APP/page-search-context"

interface AppUsage {
  id: string
  name: string
  category: "productive" | "neutral" | "unproductive"
  totalTime: string
  percentage: number
  trend: "up" | "down" | "neutral"
  trendValue: string
  sessions: number
}

const DEMO_APP_USAGE: AppUsage[] = [
  {
    id: "1",
    name: "VS Code",
    category: "productive",
    totalTime: "24h 35m",
    percentage: 32,
    trend: "up",
    trendValue: "+12%",
    sessions: 156,
  },
  {
    id: "2",
    name: "Chrome",
    category: "neutral",
    totalTime: "18h 20m",
    percentage: 24,
    trend: "down",
    trendValue: "-5%",
    sessions: 234,
  },
  {
    id: "3",
    name: "Figma",
    category: "productive",
    totalTime: "12h 45m",
    percentage: 17,
    trend: "up",
    trendValue: "+8%",
    sessions: 89,
  },
  {
    id: "4",
    name: "Slack",
    category: "neutral",
    totalTime: "8h 10m",
    percentage: 11,
    trend: "neutral",
    trendValue: "0%",
    sessions: 312,
  },
  {
    id: "5",
    name: "Terminal",
    category: "productive",
    totalTime: "6h 50m",
    percentage: 9,
    trend: "up",
    trendValue: "+15%",
    sessions: 78,
  },
  {
    id: "6",
    name: "Notion",
    category: "productive",
    totalTime: "3h 25m",
    percentage: 4,
    trend: "down",
    trendValue: "-3%",
    sessions: 45,
  },
  {
    id: "7",
    name: "Spotify",
    category: "unproductive",
    totalTime: "2h 15m",
    percentage: 3,
    trend: "neutral",
    trendValue: "0%",
    sessions: 12,
  },
]

interface MemberAppUsage {
  member: string
  avatar: string
  productiveTime: string
  productivePercent: number
  neutralTime: string
  unproductiveTime: string
  topApp: string
}

const DEMO_MEMBER_APP_USAGE: MemberAppUsage[] = [
  {
    member: "Sarah Johnson",
    avatar: "SJ",
    productiveTime: "6h 30m",
    productivePercent: 85,
    neutralTime: "1h 00m",
    unproductiveTime: "15m",
    topApp: "VS Code",
  },
  {
    member: "Mike Chen",
    avatar: "MC",
    productiveTime: "5h 45m",
    productivePercent: 78,
    neutralTime: "1h 30m",
    unproductiveTime: "30m",
    topApp: "IntelliJ IDEA",
  },
  {
    member: "Emily Davis",
    avatar: "ED",
    productiveTime: "5h 15m",
    productivePercent: 82,
    neutralTime: "1h 15m",
    unproductiveTime: "10m",
    topApp: "Figma",
  },
  {
    member: "Alex Thompson",
    avatar: "AT",
    productiveTime: "4h 50m",
    productivePercent: 72,
    neutralTime: "1h 45m",
    unproductiveTime: "45m",
    topApp: "Terminal",
  },
  {
    member: "Lisa Wang",
    avatar: "LW",
    productiveTime: "6h 00m",
    productivePercent: 88,
    neutralTime: "45m",
    unproductiveTime: "5m",
    topApp: "Xcode",
  },
]

const getCategoryColor = (category: string) => {
  if (category === "productive") return "bg-emerald-500"
  if (category === "neutral") return "bg-slate-400"
  return "bg-red-500"
}

const getCategoryBgColor = (category: string) => {
  if (category === "productive") return "bg-emerald-100 text-emerald-700"
  if (category === "neutral") return "bg-slate-100 text-slate-700"
  return "bg-red-100 text-red-700"
}

type AppsFeed = { apps: AppUsage[]; members: MemberAppUsage[] }

export function ActivityAppsContent() {
  const { dateLabel, rangeStart, registerExportHandler } = useStandardReportLayout()
  const { query: searchQuery, setQuery: setSearchQuery } = usePageSearch()
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [selectedMemberId, setSelectedMemberId] = useState("all")
  const { data: feed, members: memberOpts, loading } = useActivityFeed<AppsFeed>("apps", selectedMemberId)

  const appsSource = feed?.apps ?? []
  const membersSource = feed?.members ?? []

  const categoryFiltered =
    selectedCategory === "all" ? appsSource : appsSource.filter((app) => app.category === selectedCategory)
  const searchLower = searchQuery.trim().toLowerCase()
  const filteredApps = searchLower
    ? categoryFiltered.filter(
        (app) =>
          app.name.toLowerCase().includes(searchLower) ||
          app.category.toLowerCase().includes(searchLower),
      )
    : categoryFiltered
  const hasData = appsSource.length > 0 || membersSource.length > 0

  const productiveTime = "28h 05m"
  const neutralTime = "26h 30m"
  const unproductiveTime = "2h 15m"

  const handleExport = useCallback(async () => {
    const ExcelJS = await import("exceljs")
    const workbook = new ExcelJS.Workbook()
    
    // Apps sheet
    const appsSheet = workbook.addWorksheet("Apps")
    appsSheet.columns = [
      { header: "App", key: "app", width: 20 },
      { header: "Category", key: "category", width: 15 },
      { header: "Total Time", key: "totalTime", width: 15 },
      { header: "Percentage", key: "percentage", width: 12 },
      { header: "Trend", key: "trend", width: 10 },
      { header: "Sessions", key: "sessions", width: 12 },
    ]
    
    const appRows = filteredApps.map((app) => ({
      app: app.name,
      category: app.category,
      totalTime: app.totalTime,
      percentage: `${app.percentage}%`,
      trend: app.trendValue,
      sessions: app.sessions,
    }))
    
    appRows.forEach(row => appsSheet.addRow(row))
    
    // Add metadata to apps sheet
    appsSheet.addRow({})
    appsSheet.addRow(["Period", dateLabel])
    appsSheet.addRow(["Category Filter", selectedCategory])
    appsSheet.addRow(["Exported At", new Date().toLocaleString()])
    
    // Members sheet
    const membersSheet = workbook.addWorksheet("Members")
    membersSheet.columns = [
      { header: "Member", key: "member", width: 20 },
      { header: "Top App", key: "topApp", width: 20 },
      { header: "Productive Time", key: "productiveTime", width: 15 },
      { header: "Productive %", key: "productivePercent", width: 15 },
      { header: "Neutral Time", key: "neutralTime", width: 15 },
      { header: "Unproductive Time", key: "unproductiveTime", width: 18 },
    ]
    
    const memberRows = membersSource.map((member) => ({
      member: member.member,
      topApp: member.topApp,
      productiveTime: member.productiveTime,
      productivePercent: `${member.productivePercent}%`,
      neutralTime: member.neutralTime,
      unproductiveTime: member.unproductiveTime,
    }))
    
    memberRows.forEach(row => membersSheet.addRow(row))
    
    const buffer = await workbook.xlsx.writeBuffer()
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `app-usage-${rangeStart.toISOString().slice(0, 10)}.xlsx`
    a.click()
    URL.revokeObjectURL(url)
  }, [dateLabel, filteredApps, rangeStart, selectedCategory])

  useEffect(() => {
    registerExportHandler(() => {
      void handleExport()
    })
    return () => registerExportHandler(null)
  }, [handleExport, registerExportHandler])

  if (!loading && !hasData) {
    return (
      <ActivityEmptyState
        title="No app activity yet"
        description="Desktop app usage is recorded while your timer is Active. Install and link the desktop agent, then start tracking."
      />
    )
  }

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="flex flex-wrap items-center gap-4"
      >
        <div className="relative min-w-0 max-w-md flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search apps..."
            className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#22C55E]/20 focus:border-[#22C55E]"
          />
        </div>
      </motion.div>

      {/* Summary Cards */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="grid grid-cols-1 md:grid-cols-3 gap-4"
      >
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Productive</p>
              <p className="text-2xl font-bold text-slate-800 mt-1">{productiveTime}</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-emerald-100 flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-emerald-600" />
            </div>
          </div>
          <div className="mt-4">
            <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
              <div className="h-full bg-emerald-500 rounded-full" style={{ width: "62%" }} />
            </div>
            <p className="text-xs text-slate-500 mt-2">62% of total time</p>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Neutral</p>
              <p className="text-2xl font-bold text-slate-800 mt-1">{neutralTime}</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center">
              <Minus className="w-6 h-6 text-slate-600" />
            </div>
          </div>
          <div className="mt-4">
            <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
              <div className="h-full bg-slate-400 rounded-full" style={{ width: "35%" }} />
            </div>
            <p className="text-xs text-slate-500 mt-2">35% of total time</p>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Unproductive</p>
              <p className="text-2xl font-bold text-slate-800 mt-1">{unproductiveTime}</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-red-100 flex items-center justify-center">
              <TrendingDown className="w-6 h-6 text-red-600" />
            </div>
          </div>
          <div className="mt-4">
            <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
              <div className="h-full bg-red-500 rounded-full" style={{ width: "3%" }} />
            </div>
            <p className="text-xs text-slate-500 mt-2">3% of total time</p>
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* App Usage List */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-xl border border-slate-100 shadow-sm"
        >
          <div className="p-5 border-b border-slate-100">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-slate-800">Top Applications</h2>
                <p className="text-sm text-slate-500">Usage by application</p>
              </div>
              <div className="flex items-center bg-slate-100 rounded-lg p-1">
                {["all", "productive", "neutral", "unproductive"].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={cn(
                      "px-2 py-1 text-xs font-medium rounded-md transition-colors capitalize",
                      selectedCategory === cat ? "bg-white shadow-sm text-slate-800" : "text-slate-500"
                    )}
                  >
                    {cat === "all" ? "All" : cat.charAt(0).toUpperCase() + cat.slice(1, 4)}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="divide-y divide-slate-100">
            {filteredApps.map((app, index) => (
              <motion.div
                key={app.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 + index * 0.05 }}
                className="p-4 hover:bg-slate-50 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div
                    className={cn(
                      "w-10 h-10 rounded-lg flex items-center justify-center text-white text-sm font-bold",
                      getCategoryColor(app.category)
                    )}
                  >
                    {app.name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="font-medium text-slate-800">{app.name}</p>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-slate-700">{app.totalTime}</span>
                        <span
                          className={cn(
                            "flex items-center text-xs font-medium",
                            app.trend === "up"
                              ? "text-emerald-600"
                              : app.trend === "down"
                                ? "text-red-600"
                                : "text-slate-500"
                          )}
                        >
                          {app.trend === "up" && <TrendingUp className="w-3 h-3 mr-0.5" />}
                          {app.trend === "down" && <TrendingDown className="w-3 h-3 mr-0.5" />}
                          {app.trendValue}
                        </span>
                      </div>
                    </div>
                    <div className="mt-2 flex items-center gap-3">
                      <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${app.percentage}%` }}
                          transition={{ delay: 0.5, duration: 0.5 }}
                          className={cn("h-full rounded-full", getCategoryColor(app.category))}
                        />
                      </div>
                      <span className="text-xs text-slate-500 w-10">{app.percentage}%</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Member Usage Table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white rounded-xl border border-slate-100 shadow-sm"
        >
          <div className="p-5 border-b border-slate-100">
            <h2 className="text-lg font-semibold text-slate-800">Usage by Member</h2>
            <p className="text-sm text-slate-500">Productivity breakdown per team member</p>
          </div>
          <div className="divide-y divide-slate-100">
            {membersSource.map((member, index) => (
              <motion.div
                key={member.member}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 + index * 0.05 }}
                className="p-4 hover:bg-slate-50 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-linear-to-br from-slate-200 to-slate-300 flex items-center justify-center text-sm font-semibold text-slate-600">
                    {member.avatar}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-2">
                      <p className="font-medium text-slate-800">{member.member}</p>
                      <span className="text-sm text-emerald-600 font-semibold">
                        {member.productivePercent}% productive
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden flex">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${member.productivePercent}%` }}
                          transition={{ delay: 0.6, duration: 0.5 }}
                          className="h-full bg-emerald-500"
                        />
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${100 - member.productivePercent - 5}%` }}
                          transition={{ delay: 0.7, duration: 0.5 }}
                          className="h-full bg-slate-400"
                        />
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: "5%" }}
                          transition={{ delay: 0.8, duration: 0.5 }}
                          className="h-full bg-red-500"
                        />
                      </div>
                    </div>
                    <div className="flex items-center gap-4 mt-2 text-xs text-slate-500">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {member.productiveTime} productive
                      </span>
                      <span>Top: {member.topApp}</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  )
}

