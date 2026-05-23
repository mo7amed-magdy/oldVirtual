"use client"

import { useEffect, useMemo, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import {
  Clock,
  Download,
  ExternalLink,
  Maximize2,
  Monitor,
  Trash2,
  User,
  X,
} from "lucide-react"
import { getScreenshotActivityColor, type Screenshot } from "@/components/Desktop-APP/activity/screenshots"
import { useActivityFeed } from "@/hooks/use-activity-feed"
import { cn } from "@/lib/utils"
import { widgetItemMotion } from "../_shared/motion"

const ACTIVITY_SCREENSHOTS_ROUTE = "activity-screenshots"
const WIDGET_PREVIEW_COUNT = 9

function shuffle<T>(items: T[]): T[] {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j]!, copy[i]!]
  }
  return copy
}

function pickWidgetScreenshots(rows: Screenshot[]): Screenshot[] {
  const seen = new Set<string>()
  const out: Screenshot[] = []
  for (const s of shuffle(rows)) {
    if (seen.has(s.member)) continue
    seen.add(s.member)
    out.push(s)
    if (out.length >= WIDGET_PREVIEW_COUNT) break
  }
  return out
}

export function ScreenshotsWidget({
  onNavigate,
}: {
  onNavigate?: (id: string) => void
}) {
  const { data, loading } = useActivityFeed<Screenshot[]>("screenshots")
  const previews = useMemo(() => pickWidgetScreenshots(data ?? []), [data])
  const [selected, setSelected] = useState<Screenshot | null>(null)

  useEffect(() => {
    if (!selected) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelected(null)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [selected])

  return (
    <>
      <motion.div
        variants={widgetItemMotion}
        className="bg-white rounded-xl p-6 shadow-[0_8px_24px_-4px_rgba(0,0,0,0.18),0_4px_8px_-2px_rgba(0,0,0,0.12)] border border-slate-100 col-span-2 flex flex-col"
      >
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-pink-500">
              <svg
                className="h-5 w-5 text-white"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
              >
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                <circle cx="8.5" cy="8.5" r="1.5" />
                <polyline points="21 15 16 10 5 21" />
              </svg>
            </div>
            <div>
              <h3 className="font-semibold text-slate-800">Screenshots</h3>
              <p className="text-xs text-slate-500">
                Team captures — tap to open
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate?.(ACTIVITY_SCREENSHOTS_ROUTE)}
            className="flex items-center gap-1 text-sm font-medium text-emerald-600 hover:text-emerald-700"
          >
            View all <ExternalLink className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="flex min-h-0 flex-1 flex-col justify-center">
          {!loading && previews.length === 0 ? (
            <p className="text-center text-sm text-slate-500 py-8">
              No captures yet. Start the desktop agent and timer.
            </p>
          ) : null}
          <div className="grid grid-cols-3 gap-4">
            {previews.map((shot, index) => (
              <motion.button
                key={shot.id}
                type="button"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.05 }}
                onClick={() => setSelected(shot)}
                className="group overflow-hidden rounded-xl border border-slate-100 bg-white text-left shadow-sm transition-shadow hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/40"
              >
                <div className="relative aspect-video bg-gradient-to-br from-slate-100 to-slate-200">
                  {shot.imageData ? (
                    <img src={shot.imageData} alt="" className="absolute inset-0 h-full w-full object-cover object-top" />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Monitor className="h-8 w-8 text-slate-300" />
                    </div>
                  )}
                  <div className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                    <Maximize2 className="h-6 w-6 text-white" />
                  </div>
                  <div className="absolute top-2 right-2">
                    <span
                      className={cn(
                        "inline-flex items-center rounded-full px-2 py-1 text-xs font-bold text-white",
                        getScreenshotActivityColor(shot.activityLevel),
                      )}
                    >
                      {shot.activityLevel}%
                    </span>
                  </div>
                </div>
                <div className="p-3">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-slate-200 to-slate-300 text-xs font-semibold text-slate-600">
                      {shot.avatar}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-slate-800">
                        {shot.member}
                      </p>
                      <p className="truncate text-xs text-slate-500">
                        {shot.time}
                      </p>
                    </div>
                  </div>
                  <p className="truncate text-xs text-slate-500">{shot.project}</p>
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      </motion.div>

      <AnimatePresence>
        {selected ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-100 flex items-center justify-center bg-black/80 p-4"
            role="presentation"
            onClick={() => setSelected(null)}
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              className="max-h-[90vh] w-full max-w-2xl overflow-hidden rounded-xl bg-white shadow-xl"
              role="dialog"
              aria-modal="true"
              aria-labelledby="screenshot-widget-dialog-title"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-slate-100 p-4">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-slate-200 to-slate-300 font-semibold text-slate-600">
                    {selected.avatar}
                  </div>
                  <div className="min-w-0">
                    <p
                      id="screenshot-widget-dialog-title"
                      className="font-semibold text-slate-800"
                    >
                      {selected.member}
                    </p>
                    <p className="text-sm text-slate-500">
                      {selected.timestamp} at {selected.time}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="rounded-lg p-2 transition-colors hover:bg-slate-100"
                  aria-label="Close"
                >
                  <X className="h-5 w-5 text-slate-500" />
                </button>
              </div>
              <div className="flex aspect-video items-center justify-center bg-linear-to-br from-slate-100 to-slate-200">
                <Monitor className="h-20 w-20 text-slate-300" />
              </div>
              <div className="flex flex-col gap-3 border-t border-slate-100 bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 shrink-0 text-slate-500" />
                    <span className="text-sm text-slate-600">
                      Activity: {selected.activityLevel}%
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Monitor className="h-4 w-4 shrink-0 text-slate-500" />
                    <span className="text-sm text-slate-600">
                      {selected.activeApp}
                    </span>
                  </div>
                  <div className="flex min-w-0 items-center gap-2">
                    <User className="h-4 w-4 shrink-0 text-slate-500" />
                    <span className="truncate text-sm text-slate-600">
                      {selected.project}
                    </span>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    className="flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm text-slate-600 transition-colors hover:bg-slate-200"
                  >
                    <Download className="h-4 w-4" />
                    Download
                  </button>
                  <button
                    type="button"
                    className="flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm text-red-600 transition-colors hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                    Delete
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  )
}

