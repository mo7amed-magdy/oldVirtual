"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { useActivityFeed } from "@/hooks/use-activity-feed"
import { ActivityEmptyState } from "./activity-empty-state"
import { motion } from "framer-motion"
import { Search, Globe, ExternalLink, Clock, TrendingUp, TrendingDown, Eye, EyeOff, Shield } from "lucide-react"
import { useStandardReportLayout } from "@/components/Desktop-APP/reports/standard-report-layout"
import { cn } from "@/lib/utils"
import { usePageSearch } from "@/components/Desktop-APP/page-search-context"

interface URLUsage {
  id: string
  domain: string
  url: string
  category: "productive" | "neutral" | "unproductive"
  totalTime: string
  visits: number
  avgTime: string
  lastVisit: string
}

const urlData: URLUsage[] = [
  {
    id: "1",
    domain: "github.com",
    url: "github.com/organization/project",
    category: "productive",
    totalTime: "8h 45m",
    visits: 234,
    avgTime: "2m 15s",
    lastVisit: "5 min ago",
  },
  {
    id: "2",
    domain: "stackoverflow.com",
    url: "stackoverflow.com/questions",
    category: "productive",
    totalTime: "4h 30m",
    visits: 156,
    avgTime: "1m 45s",
    lastVisit: "12 min ago",
  },
  {
    id: "3",
    domain: "docs.google.com",
    url: "docs.google.com/document",
    category: "productive",
    totalTime: "3h 15m",
    visits: 89,
    avgTime: "2m 10s",
    lastVisit: "1 hour ago",
  },
  {
    id: "4",
    domain: "slack.com",
    url: "app.slack.com/client",
    category: "neutral",
    totalTime: "2h 50m",
    visits: 312,
    avgTime: "35s",
    lastVisit: "2 min ago",
  },
  {
    id: "5",
    domain: "notion.so",
    url: "notion.so/workspace",
    category: "productive",
    totalTime: "2h 20m",
    visits: 67,
    avgTime: "2m 05s",
    lastVisit: "30 min ago",
  },
  {
    id: "6",
    domain: "youtube.com",
    url: "youtube.com/watch",
    category: "unproductive",
    totalTime: "1h 45m",
    visits: 23,
    avgTime: "4m 30s",
    lastVisit: "2 hours ago",
  },
  {
    id: "7",
    domain: "twitter.com",
    url: "twitter.com/home",
    category: "unproductive",
    totalTime: "1h 10m",
    visits: 45,
    avgTime: "1m 30s",
    lastVisit: "45 min ago",
  },
  {
    id: "8",
    domain: "figma.com",
    url: "figma.com/file",
    category: "productive",
    totalTime: "5h 30m",
    visits: 78,
    avgTime: "4m 15s",
    lastVisit: "15 min ago",
  },
]

interface MemberURLUsage {
  member: string
  avatar: string
  productiveSites: number
  unproductiveSites: number
  topDomain: string
  totalTime: string
  productivity: number
}

const memberURLUsage: MemberURLUsage[] = [
  {
    member: "Sarah Johnson",
    avatar: "SJ",
    productiveSites: 12,
    unproductiveSites: 2,
    topDomain: "github.com",
    totalTime: "6h 30m",
    productivity: 89,
  },
  {
    member: "Mike Chen",
    avatar: "MC",
    productiveSites: 15,
    unproductiveSites: 3,
    topDomain: "stackoverflow.com",
    totalTime: "5h 45m",
    productivity: 82,
  },
  {
    member: "Emily Davis",
    avatar: "ED",
    productiveSites: 8,
    unproductiveSites: 1,
    topDomain: "figma.com",
    totalTime: "5h 15m",
    productivity: 91,
  },
  {
    member: "Alex Thompson",
    avatar: "AT",
    productiveSites: 10,
    unproductiveSites: 4,
    topDomain: "docs.google.com",
    totalTime: "4h 50m",
    productivity: 75,
  },
  {
    member: "Lisa Wang",
    avatar: "LW",
    productiveSites: 14,
    unproductiveSites: 1,
    topDomain: "github.com",
    totalTime: "6h 00m",
    productivity: 94,
  },
]

const getCategoryColor = (category: string) => {
  if (category === "productive") return "bg-emerald-500"
  if (category === "neutral") return "bg-slate-400"
  return "bg-red-500"
}

const getCategoryBadge = (category: string) => {
  if (category === "productive") return "bg-emerald-100 text-emerald-700"
  if (category === "neutral") return "bg-slate-100 text-slate-700"
  return "bg-red-100 text-red-700"
}

export function ActivityURLsContent() {
  const { dateLabel, rangeStart, registerExportHandler } = useStandardReportLayout()
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [selectedMemberId, setSelectedMemberId] = useState("all")
  const [showBlocked, setShowBlocked] = useState(false)
  const { data: liveUrls, loading } = useActivityFeed<URLUsage[]>("urls", selectedMemberId)

  const urlsSource = liveUrls ?? []

  const categoryFiltered =
    selectedCategory === "all" ? urlsSource : urlsSource.filter((url) => url.category === selectedCategory)
  const searchLower = searchQuery.trim().toLowerCase()
  const filteredURLs = searchLower
    ? categoryFiltered.filter(
        (url) =>
          url.domain.toLowerCase().includes(searchLower) ||
          url.url.toLowerCase().includes(searchLower) ||
          url.category.toLowerCase().includes(searchLower),
      )
    : categoryFiltered
  const hasData = urlsSource.length > 0

  const totalVisits = urlsSource.reduce((acc, url) => acc + url.visits, 0)
  const productiveTime = "24h 20m"
  const neutralTime = "2h 50m"
  const unproductiveTime = "2h 55m"

  const handleExport = useCallback(async () => {
    const ExcelJS = await import("exceljs")
    const workbook = new ExcelJS.Workbook()
    
    // URLs sheet
    const urlsSheet = workbook.addWorksheet("URLs")
    urlsSheet.columns = [
      { header: "Domain", key: "domain", width: 25 },
      { header: "URL", key: "url", width: 40 },
      { header: "Category", key: "category", width: 15 },
      { header: "Total Time", key: "totalTime", width: 15 },
      { header: "Visits", key: "visits", width: 10 },
      { header: "Avg Time", key: "avgTime", width: 12 },
      { header: "Last Visit", key: "lastVisit", width: 20 },
    ]
    
    const urlRows = filteredURLs.map((url) => ({
      domain: url.domain,
      url: url.url,
      category: url.category,
      totalTime: url.totalTime,
      visits: url.visits,
      avgTime: url.avgTime,
      lastVisit: url.lastVisit,
    }))
    
    urlRows.forEach(row => urlsSheet.addRow(row))
    
    // Add metadata to URLs sheet
    urlsSheet.addRow({})
    urlsSheet.addRow(["Period", dateLabel])
    urlsSheet.addRow(["Category Filter", selectedCategory])
    urlsSheet.addRow(["Exported At", new Date().toLocaleString()])
    
    // Members sheet
    const membersSheet = workbook.addWorksheet("Members")
    membersSheet.columns = [
      { header: "Member", key: "member", width: 20 },
      { header: "Productivity", key: "productivity", width: 15 },
      { header: "Total Time", key: "totalTime", width: 15 },
      { header: "Top Domain", key: "topDomain", width: 25 },
      { header: "Productive Sites", key: "productiveSites", width: 18 },
      { header: "Unproductive Sites", key: "unproductiveSites", width: 20 },
    ]
    
    const memberRows = memberURLUsage.map((member) => ({
      member: member.member,
      productivity: `${member.productivity}%`,
      totalTime: member.totalTime,
      topDomain: member.topDomain,
      productiveSites: member.productiveSites,
      unproductiveSites: member.unproductiveSites,
    }))
    
    memberRows.forEach(row => membersSheet.addRow(row))
    
    const buffer = await workbook.xlsx.writeBuffer()
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `url-usage-${rangeStart.toISOString().slice(0, 10)}.xlsx`
    a.click()
    URL.revokeObjectURL(url)
  }, [dateLabel, filteredURLs, rangeStart, selectedCategory])

  useEffect(() => {
    registerExportHandler(() => {
      void handleExport()
    })
    return () => registerExportHandler(null)
  }, [handleExport, registerExportHandler])

  if (!loading && !hasData) {
    return (
      <ActivityEmptyState
        title="No URL activity yet"
        description="Browser URLs are captured by the desktop agent while your timer is Active (Chrome/Edge on Windows)."
      />
    )
  }

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="flex flex-wrap items-center gap-3"
      >
        <button
          type="button"
          onClick={() => setShowBlocked(!showBlocked)}
          className={cn(
            "flex items-center gap-2 px-4 py-2 text-sm font-medium border rounded-lg transition-colors",
            showBlocked
              ? "bg-red-50 border-red-200 text-red-700"
              : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
          )}
        >
          <Shield className="w-4 h-4" />
          Blocked Sites
        </button>
        <div className="relative min-w-0 max-w-md flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search URLs or domains..."
            className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#22C55E]/20 focus:border-[#22C55E]"
          />
        </div>

        <div className="flex items-center bg-white border border-slate-200 rounded-lg p-1">
          {["all", "productive", "neutral", "unproductive"].map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={cn(
                "px-3 py-1.5 text-xs font-medium rounded-md transition-colors capitalize",
                selectedCategory === cat ? "bg-slate-100 text-slate-800" : "text-slate-500"
              )}
            >
              {cat === "all" ? "All" : cat}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Summary Cards */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <p className="text-sm text-slate-500">Productive</p>
              <p className="text-xl font-bold text-slate-800">{productiveTime}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center">
              <Globe className="w-5 h-5 text-slate-600" />
            </div>
            <div>
              <p className="text-sm text-slate-500">Neutral</p>
              <p className="text-xl font-bold text-slate-800">{neutralTime}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-red-100 flex items-center justify-center">
              <TrendingDown className="w-5 h-5 text-red-600" />
            </div>
            <div>
              <p className="text-sm text-slate-500">Unproductive</p>
              <p className="text-xl font-bold text-slate-800">{unproductiveTime}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
              <Eye className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-slate-500">Total Visits</p>
              <p className="text-xl font-bold text-slate-800">{totalVisits}</p>
            </div>
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* URL List */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="lg:col-span-2 bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden"
        >
          <div className="p-5 border-b border-slate-100">
            <h2 className="text-lg font-semibold text-slate-800">Top Websites</h2>
            <p className="text-sm text-slate-500">Most visited domains this week</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-50">
                  <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-5 py-3">
                    Domain
                  </th>
                  <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-5 py-3">
                    Time
                  </th>
                  <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-5 py-3">
                    Visits
                  </th>
                  <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-5 py-3">
                    Category
                  </th>
                  <th className="text-right text-xs font-medium text-slate-500 uppercase tracking-wider px-5 py-3">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredURLs.map((url, index) => (
                  <motion.tr
                    key={url.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4 + index * 0.05 }}
                    className="hover:bg-slate-50 transition-colors"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div
                          className={cn(
                            "w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-bold",
                            getCategoryColor(url.category)
                          )}
                        >
                          <Globe className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-slate-800">{url.domain}</p>
                          <p className="text-xs text-slate-500 truncate max-w-[200px]">{url.url}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <div>
                        <p className="text-sm font-semibold text-slate-700">{url.totalTime}</p>
                        <p className="text-xs text-slate-500">Avg: {url.avgTime}</p>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <span className="text-sm text-slate-600">{url.visits}</span>
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={cn(
                          "inline-flex px-2.5 py-1 rounded-full text-xs font-medium capitalize",
                          getCategoryBadge(url.category)
                        )}
                      >
                        {url.category}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-1">
                        <button className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
                          <ExternalLink className="w-4 h-4 text-slate-500" />
                        </button>
                        <button className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
                          <EyeOff className="w-4 h-4 text-slate-500" />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>

        {/* Member URL Usage */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white rounded-xl border border-slate-100 shadow-sm"
        >
          <div className="p-5 border-b border-slate-100">
            <h2 className="text-lg font-semibold text-slate-800">By Member</h2>
            <p className="text-sm text-slate-500">Web productivity per person</p>
          </div>
          <div className="divide-y divide-slate-100">
            {memberURLUsage.map((member, index) => (
              <motion.div
                key={member.member}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 + index * 0.05 }}
                className="p-4 hover:bg-slate-50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-linear-to-br from-slate-200 to-slate-300 flex items-center justify-center text-sm font-semibold text-slate-600">
                    {member.avatar}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-slate-800">{member.member}</p>
                      <span
                        className={cn(
                          "text-xs font-semibold",
                          member.productivity >= 85
                            ? "text-emerald-600"
                            : member.productivity >= 70
                              ? "text-amber-600"
                              : "text-red-600"
                        )}
                      >
                        {member.productivity}%
                      </span>
                    </div>
                    <div className="mt-1.5 flex items-center gap-2">
                      <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${member.productivity}%` }}
                          transition={{ delay: 0.6, duration: 0.5 }}
                          className={cn(
                            "h-full rounded-full",
                            member.productivity >= 85
                              ? "bg-emerald-500"
                              : member.productivity >= 70
                                ? "bg-amber-500"
                                : "bg-red-500"
                          )}
                        />
                      </div>
                    </div>
                    <div className="mt-2 flex items-center gap-3 text-xs text-slate-500">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {member.totalTime}
                      </span>
                      <span className="truncate">Top: {member.topDomain}</span>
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

