"use client"

import { motion } from "framer-motion"
import { ExternalLink } from "lucide-react"
import { widgetItemMotion } from "../_shared/motion"

export function ScreenshotsWidget() {
  const screenshotsByUser = [
    {
      userId: "alex-m",
      userName: "Alex M.",
      screenshots: [
        { id: 1, timestamp: "10:32 AM", activity: 85 },
        { id: 2, timestamp: "10:42 AM", activity: 92 },
        { id: 3, timestamp: "10:52 AM", activity: 78 },
        { id: 4, timestamp: "11:02 AM", activity: 88 },
        { id: 5, timestamp: "11:12 AM", activity: 95 },
      ],
    },
    {
      userId: "sarah-k",
      userName: "Sarah K.",
      screenshots: [
        { id: 6, timestamp: "10:35 AM", activity: 72 },
        { id: 7, timestamp: "10:45 AM", activity: 68 },
        { id: 8, timestamp: "10:55 AM", activity: 80 },
        { id: 9, timestamp: "11:05 AM", activity: 75 },
      ],
    },
    {
      userId: "john-d",
      userName: "John D.",
      screenshots: [
        { id: 10, timestamp: "09:15 AM", activity: 90 },
        { id: 11, timestamp: "09:25 AM", activity: 85 },
        { id: 12, timestamp: "09:35 AM", activity: 88 },
      ],
    },
  ]

  return (
    <motion.div variants={widgetItemMotion} className="bg-white rounded-xl p-6 shadow-[0_8px_24px_-4px_rgba(0,0,0,0.18),0_4px_8px_-2px_rgba(0,0,0,0.12)] border border-slate-100 col-span-2 flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-pink-500 flex items-center justify-center">
            <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
              <circle cx="8.5" cy="8.5" r="1.5" />
              <polyline points="21 15 16 10 5 21" />
            </svg>
          </div>
          <div>
            <h3 className="font-semibold text-slate-800">Team Activity</h3>
            <p className="text-xs text-slate-500">Screenshots grouped by member</p>
          </div>
        </div>
        <button className="text-sm text-emerald-600 hover:text-emerald-700 font-medium flex items-center gap-1">
          View all <ExternalLink className="w-3.5 h-3.5" />
        </button>
      </div>
      <div className="flex-1 flex flex-col items-center justify-center">
        <div className="w-full space-y-4">
        {screenshotsByUser.map(user => (
          <div key={user.userId} className="space-y-2">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-slate-200 to-slate-300 flex items-center justify-center text-xs font-medium text-slate-600">
                {user.userName.split(" ").map(n => n[0]).join("")}
              </div>
              <span className="text-sm font-medium text-slate-700">{user.userName}</span>
              <span className="text-xs text-slate-400">{user.screenshots.length} screenshots</span>
            </div>
            <div className="flex gap-2 overflow-x-auto pb-2 -mx-1 px-1 scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent">
              {user.screenshots.map((screenshot, i) => (
                <motion.div
                  key={screenshot.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.05 }}
                  className="flex-shrink-0 group cursor-pointer"
                >
                  <div className="relative w-28 h-20 rounded-lg bg-gradient-to-br from-slate-100 to-slate-200 overflow-hidden">
                    <div className="absolute inset-0 opacity-30">
                      <div className="absolute top-2 left-2 w-16 h-1 bg-slate-400 rounded" />
                      <div className="absolute top-5 left-2 w-12 h-1 bg-slate-400 rounded" />
                      <div className="absolute top-8 left-2 w-20 h-1 bg-slate-400 rounded" />
                      <div className="absolute bottom-4 right-2 w-8 h-8 bg-slate-400 rounded" />
                    </div>
                    <div className={`absolute top-1 right-1 px-1.5 py-0.5 rounded text-[10px] font-medium ${
                      screenshot.activity >= 80 ? "bg-emerald-500/90 text-white"
                      : screenshot.activity >= 60 ? "bg-amber-500/90 text-white"
                      : "bg-red-500/90 text-white"
                    }`}>
                      {screenshot.activity}%
                    </div>
                    <div className="absolute inset-0 bg-slate-900/0 group-hover:bg-slate-900/40 transition-colors flex items-center justify-center">
                      <svg className="w-6 h-6 text-white opacity-0 group-hover:opacity-100 transition-opacity" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                        <circle cx="11" cy="11" r="8" />
                        <line x1="21" y1="21" x2="16.65" y2="16.65" />
                        <line x1="11" y1="8" x2="11" y2="14" />
                        <line x1="8" y1="11" x2="14" y2="11" />
                      </svg>
                    </div>
                  </div>
                  <p className="text-[10px] text-slate-500 mt-1 text-center">{screenshot.timestamp}</p>
                </motion.div>
              ))}
            </div>
          </div>
        ))}
      </div>
        </div>
    </motion.div>
  )
}