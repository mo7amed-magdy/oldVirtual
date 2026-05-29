"use client"

import { Monitor } from "lucide-react"
import Link from "next/link"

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
          <p>1. Start the desktop agent: <code className="rounded bg-slate-200 px-1.5 py-0.5 text-xs">cd Desktop-Agent && npm start</code></p>
          <p>2. Click <strong>Start timer</strong> in the app while you work</p>
          <Link href="/agent-auth" className="inline-block text-emerald-600 font-medium hover:underline">
            Link desktop agent
          </Link>
        </div>
      ) : null}
    </div>
  )
}
