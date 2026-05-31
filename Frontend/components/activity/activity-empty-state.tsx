"use client"

import { Monitor } from "lucide-react"

interface ActivityEmptyStateProps {
  title: string
  description: string
  showAgentHint?: boolean
}

export function ActivityEmptyState({ title, description, showAgentHint = true }: ActivityEmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50 px-8 py-16 text-center">
      <Monitor className="mb-4 h-12 w-12 text-slate-300" />
      <h3 className="text-lg font-semibold text-slate-700">{title}</h3>
      <p className="mt-2 max-w-md text-sm text-slate-500">{description}</p>
      {showAgentHint ? (
        <div className="mt-6 space-y-2 text-sm text-slate-600">
          <p>1. Select a task in the sidebar, then click <strong>Start timer</strong></p>
          <p>2. Keep this browser tab open while you work — URLs and activity are captured automatically</p>
          <p className="text-xs text-slate-400">
            Optional: install the desktop agent for system-wide app and screen capture outside the browser.
          </p>
        </div>
      ) : null}
    </div>
  )
}
