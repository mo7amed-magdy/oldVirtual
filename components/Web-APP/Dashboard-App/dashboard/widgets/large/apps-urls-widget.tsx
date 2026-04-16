"use client"

import { motion } from "framer-motion"
import { Globe, ExternalLink } from "lucide-react"
import { widgetItemMotion } from "../_shared/motion"

export function AppsUrlsWidget({ view }: { view: "me" | "all" }) {
  const apps = view === "me"
    ? [
        { name: "VS Code", time: "4h 32m", percent: 45 },
        { name: "Chrome", time: "2h 15m", percent: 28 },
        { name: "Slack", time: "1h 10m", percent: 15 },
        { name: "Figma", time: "45m", percent: 12 },
      ]
    : [
        { name: "VS Code", time: "124h 32m", percent: 42 },
        { name: "Chrome", time: "87h 15m", percent: 29 },
        { name: "Slack", time: "45h 10m", percent: 15 },
        { name: "Figma", time: "42h 45m", percent: 14 },
      ]

  return (
    <motion.div variants={widgetItemMotion} className="bg-white rounded-xl p-6 shadow-[0_8px_24px_-4px_rgba(0,0,0,0.18),0_4px_8px_-2px_rgba(0,0,0,0.12)] border border-slate-100 col-span-2 flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-purple-500 flex items-center justify-center">
            <Globe className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-800">Apps & URLs</h3>
            <p className="text-xs text-slate-500">Top applications used</p>
          </div>
        </div>
        <button className="text-sm text-emerald-600 hover:text-emerald-700 font-medium flex items-center gap-1">
          View all <ExternalLink className="w-3.5 h-3.5" />
        </button>
      </div>
      <div className="flex-1 flex flex-col items-center justify-center">
        <div className="w-full space-y-3">
        {apps.map((app, i) => (
          <div key={i} className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-600">
              {app.name.charAt(0)}
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-medium text-slate-700">{app.name}</span>
                <span className="text-xs text-slate-500">{app.time}</span>
              </div>
              <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${app.percent}%` }}
                  transition={{ duration: 0.6, delay: i * 0.1 }}
                  className="h-full bg-purple-500 rounded-full"
                />
              </div>
            </div>
          </div>
        ))}
      </div>
        </div>
    </motion.div>
  )
}

