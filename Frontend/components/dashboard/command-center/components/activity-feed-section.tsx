"use client"

import { MoreHorizontal } from "lucide-react"
import type { ProjectData } from "../data"
import { SectionCard } from "./section-card"

interface ActivityFeedSectionProps {
  project: ProjectData
  onNavigate?: (id: string, state?: Record<string, unknown>) => void
}

export function ActivityFeedSection({ project, onNavigate }: ActivityFeedSectionProps) {
  const d = project
  return (
    <SectionCard className="lg:col-span-2">
      <div className="flex justify-between items-center mb-8">
        <h3 className="text-xl font-bold tracking-tight text-slate-900">Recent Activity Feed</h3>
        <button
          onClick={() => onNavigate?.("activity-screenshots")}
          className="text-green-700 text-xs font-bold hover:underline uppercase tracking-wide"
        >
          View All Feed
        </button>
      </div>
      <div className="space-y-6">
        {d.feed.map((item, i) => (
          <div key={i}>
            {i > 0 && <div className="h-px bg-slate-50 mb-6" />}
            <div className="flex gap-6 items-start group">
              <div className="flex-shrink-0 relative">
                <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center text-xl">{item.avatar}</div>
                <div className={`absolute -bottom-1 -right-1 w-5 h-5 ${item.type === "screenshot" ? "bg-green-700" : "bg-indigo-600"} border-2 border-white rounded-full flex items-center justify-center`}>
                  <span className="text-white text-[8px] font-bold">{item.type === "screenshot" ? "📷" : "✓"}</span>
                </div>
              </div>
              <div className="flex-1">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      {item.person}{" "}
                      <span className="text-slate-500 font-normal">{item.action}</span>
                      {item.task && <span className="text-slate-900 font-semibold"> {item.task}</span>}
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5">Project: {item.project} • {item.time}</p>
                  </div>
                  {item.activityBadge
                    ? <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md self-start shrink-0">{item.activityBadge}</span>
                    : <button className="text-slate-400 hover:text-green-700 transition-colors shrink-0"><MoreHorizontal className="w-5 h-5" /></button>
                  }
                </div>
                {item.type === "screenshot" && (
                  <div className="mt-3 rounded-2xl overflow-hidden bg-slate-100 aspect-video w-64 border border-slate-200 group-hover:border-green-700/20 transition-colors flex items-center justify-center">
                    <div className="text-center text-slate-300 space-y-1">
                      <div className="text-3xl">🖥</div>
                      <p className="text-[10px] font-medium">Screenshot preview</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </SectionCard>
  )
}
