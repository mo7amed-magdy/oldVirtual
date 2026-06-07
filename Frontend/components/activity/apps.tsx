"use client"

import { useCallback, useMemo } from "react"
import { useActivityFeed } from "@/hooks/use-activity-feed"
import { useActivityShell, useActivityShellRegistration } from "./activity-shell-context"
import { motion } from "framer-motion"
import { Clock, Monitor, Search, TrendingUp, TrendingDown, Minus } from "lucide-react"
import { cn } from "@/lib/utils"
import { formatActivityAppName } from "@/lib/activity/display-names"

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

interface MemberAppUsage {
  member: string
  avatar: string
  productiveTime: string
  productivePercent: number
  neutralTime: string
  unproductiveTime: string
  topApp: string
}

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
  const { day, searchQuery, selectedCategory, setSelectedCategory } = useActivityShell()
  const { data: feed, loading, reload } = useActivityFeed<AppsFeed>("apps", { day: day.dayKey })

  const appsSource = useMemo(
    () =>
      (feed?.apps ?? [])
        .map((app) => {
          const friendly = formatActivityAppName(app.name)
          return friendly ? { ...app, name: friendly } : null
        })
        .filter((app): app is AppUsage => app !== null),
    [feed?.apps],
  )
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
  const showDayEmpty = !loading && !hasData
  const showSearchEmpty = !loading && hasData && filteredApps.length === 0
  const showMainContent = !loading && hasData && !showSearchEmpty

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
    appsSheet.addRow(["Period", day.selectedDayLabel])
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
    a.download = `app-usage-${day.dayKey}.xlsx`
    a.click()
    URL.revokeObjectURL(url)
  }, [day.dayKey, day.selectedDayLabel, filteredApps, membersSource, selectedCategory])

  useActivityShellRegistration({
    onRefresh: () => {
      void reload()
    },
    onExport: () => {
      void handleExport()
    },
  })

  return (
    <>
      {showDayEmpty ? (
        <div className="flex flex-col items-center justify-center rounded-xl bg-slate-50 py-24 text-center">
          <Monitor className="mb-4 h-14 w-14 text-slate-300" strokeWidth={1.25} />
          <p className="text-base font-medium text-slate-600">No app activity for this day</p>
        </div>
      ) : null}

      {showSearchEmpty ? (
        <div className="flex flex-col items-center justify-center rounded-xl bg-slate-50 py-16 text-center">
          <Search className="mb-3 h-10 w-10 text-slate-300" />
          <p className="text-sm font-medium text-slate-600">No apps match your search</p>
        </div>
      ) : null}

      {!showMainContent ? null : (
        <>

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
        </>
      )}
    </>
  )
}

