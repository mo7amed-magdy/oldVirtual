"use client"

import { motion } from "framer-motion"
import { widgetItemMotion } from "../_shared/motion"

export function WeeklyActivityWidget() {
  const days = [
    { label: "MON", active: false },
    { label: "TUE", active: false },
    { label: "WED", active: true },
    { label: "THU", active: false },
    { label: "FRI", active: false },
    { label: "SAT", active: false },
    { label: "SUN", active: false },
  ]

  return (
    <motion.div variants={widgetItemMotion} className="bg-white rounded-xl p-6 shadow-sm border border-slate-100 col-span-2 min-h-[400px] flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-base font-bold tracking-tight text-slate-900">Weekly Productivity Trends</h3>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-green-700 shrink-0" />
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">Active</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-slate-200 shrink-0" />
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">Idle</span>
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col justify-between">
        <div className="relative h-72 w-full">
          <svg className="w-full h-full" viewBox="0 0 800 300" preserveAspectRatio="none">
            <defs>
              <linearGradient id="weeklyGradient" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="#22c55e" stopOpacity="0.25" />
                <stop offset="100%" stopColor="#22c55e" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d="M0,220 Q100,120 200,180 T400,90 T600,150 T800,60 V300 H0 Z"
              fill="url(#weeklyGradient)"
            />
            <path
              d="M0,220 Q100,120 200,180 T400,90 T600,150 T800,60"
              fill="none"
              stroke="#006e2f"
              strokeWidth="4"
              strokeLinecap="round"
            />
          </svg>
        </div>

        <div className="flex justify-between mt-4 px-2">
          {days.map(day => (
            <span
              key={day.label}
              className={
                day.active
                  ? "text-xs font-bold text-green-700 underline underline-offset-4"
                  : "text-xs font-bold text-slate-400"
              }
            >
              {day.label}
            </span>
          ))}
        </div>
      </div>
    </motion.div>
  )
}
