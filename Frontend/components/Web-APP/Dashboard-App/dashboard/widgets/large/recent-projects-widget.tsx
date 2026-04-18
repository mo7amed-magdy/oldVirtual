"use client"

import { motion } from "framer-motion"
import { Folder, ExternalLink } from "lucide-react"
import { widgetItemMotion } from "../_shared/motion"

export function RecentProjectsWidget() {
  const projects = [
    { name: "E-commerce Platform", progress: 78, members: 5, color: "bg-blue-500" },
    { name: "Mobile Banking App", progress: 45, members: 3, color: "bg-purple-500" },
    { name: "CRM Dashboard", progress: 92, members: 4, color: "bg-emerald-500" },
    { name: "API Integration", progress: 60, members: 2, color: "bg-orange-500" },
  ]

  return (
    <motion.div variants={widgetItemMotion} className="bg-white rounded-xl p-6 shadow-[0_8px_24px_-4px_rgba(0,0,0,0.18),0_4px_8px_-2px_rgba(0,0,0,0.12)] border border-slate-100 col-span-2 flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-violet-500 flex items-center justify-center">
            <Folder className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-800">Recent Projects</h3>
            <p className="text-xs text-slate-500">Active project progress</p>
          </div>
        </div>
        <button className="text-sm text-emerald-600 hover:text-emerald-700 font-medium flex items-center gap-1">
          All projects <ExternalLink className="w-3.5 h-3.5" />
        </button>
      </div>
      <div className="flex-1 flex flex-col items-center justify-center">
        <div className="w-full space-y-3">
        {projects.map((project, i) => (
          <div key={i} className="flex items-center gap-3">
            <div className={`w-2 h-10 rounded-full ${project.color}`} />
            <div className="flex-1">
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-medium text-slate-700">{project.name}</span>
                <span className="text-xs text-slate-500">{project.progress}%</span>
              </div>
              <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${project.progress}%` }}
                  transition={{ duration: 0.6, delay: i * 0.1 }}
                  className={`h-full rounded-full ${project.color}`}
                />
              </div>
            </div>
            <div className="flex -space-x-2">
              {Array.from({ length: Math.min(project.members, 3) }).map((_, j) => (
                <div key={j} className="w-6 h-6 rounded-full bg-slate-200 border-2 border-white text-[10px] flex items-center justify-center font-medium text-slate-500">
                  {j + 1}
                </div>
              ))}
              {project.members > 3 && (
                <div className="w-6 h-6 rounded-full bg-slate-100 border-2 border-white text-[10px] flex items-center justify-center font-medium text-slate-500">
                  +{project.members - 3}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
        </div>
    </motion.div>
  )
}

