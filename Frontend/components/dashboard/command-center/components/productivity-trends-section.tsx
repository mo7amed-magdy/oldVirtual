"use client"

import type { ProjectData } from "../data"
import { SectionCard } from "./section-card"

interface ProductivityTrendsSectionProps {
  project: ProjectData
}

export function ProductivityTrendsSection({ project }: ProductivityTrendsSectionProps) {
  const d = project
  return (
    <SectionCard className="lg:col-span-2">
      <div className="flex justify-between items-center mb-10">
        <h3 className="text-xl font-bold tracking-tight text-slate-900">Weekly Productivity Trends</h3>
        <div className="flex gap-4">
          {[{ color: "bg-green-700", label: "Active" }, { color: "bg-slate-200", label: "Idle" }].map(({ color, label }) => (
            <div key={label} className="flex items-center gap-2">
              <div className={`w-3 h-3 rounded-full ${color}`} />
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">{label}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="relative h-64 w-full">
        <svg className="w-full h-full" viewBox="0 0 800 200" preserveAspectRatio="none">
          <defs>
            <linearGradient id="ccGrad" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%"   stopColor="#22c55e" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#22c55e" stopOpacity="0"   />
            </linearGradient>
          </defs>
          <path d={d.chartFill} fill="url(#ccGrad)" />
          <path d={d.chartPath} fill="none" stroke="#006e2f" strokeWidth="4" strokeLinecap="round" />
        </svg>
      </div>
      <div className="flex justify-between mt-6 px-2">
        {["MON","TUE","WED","THU","FRI","SAT","SUN"].map(day => (
          <span key={day} className={day === "WED" ? "text-xs font-bold text-green-700 underline underline-offset-8" : "text-xs font-bold text-slate-400"}>
            {day}
          </span>
        ))}
      </div>
    </SectionCard>
  )
}
