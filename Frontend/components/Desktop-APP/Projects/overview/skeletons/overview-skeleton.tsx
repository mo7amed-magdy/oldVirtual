"use client"

import { Skeleton } from "@/components/Desktop-APP/ui/skeleton"
import { cn } from "@/lib/utils"

interface OverviewSkeletonProps {
  isDark?: boolean
}

/** Loading placeholder matching the Project Management Overview layout. */
export function OverviewSkeleton({ isDark = false }: OverviewSkeletonProps) {
  const bone = isDark ? "bg-[#2e3447]" : "bg-slate-200"
  const border = isDark ? "border-[#3d4a3d]/40" : "border-slate-100"
  const panelBg = isDark ? "bg-[#0c1324]" : "bg-white"

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden">
      <div className="flex min-h-0 flex-1 flex-col px-4 pb-4 pt-2 overflow-auto scrollbar-hide">
        <div className="space-y-6">

          {/* Summary Stats - 4 cards grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className={cn("rounded-2xl p-5 border shadow-sm", panelBg, border)}
              >
                <div className="flex items-start justify-between mb-3">
                  <Skeleton className={cn("w-10 h-10 rounded-xl", bone)} />
                  <Skeleton className={cn("w-4 h-4 rounded", bone)} />
                </div>
                <Skeleton className={cn("h-7 w-20 rounded mb-2", bone)} />
                <Skeleton className={cn("h-4 w-24 rounded mb-1", bone)} />
                <Skeleton className={cn("h-3 w-16 rounded", bone)} />
              </div>
            ))}
          </div>

          {/* Projects Health Grid */}
          <div className={cn("rounded-2xl border shadow-sm overflow-hidden", panelBg, border)}>
            <div className={cn("flex items-center justify-between px-6 py-4 border-b", border)}>
              <div className="flex items-center gap-2">
                <Skeleton className={cn("w-4 h-4 rounded", bone)} />
                <Skeleton className={cn("h-4 w-32 rounded", bone)} />
                <Skeleton className={cn("h-4 w-6 rounded-full", bone)} />
              </div>
              <Skeleton className={cn("h-3 w-20 rounded", bone)} />
            </div>
            <table className="w-full">
              <thead className={cn("border-b border-slate-50 bg-slate-50/50")}>
                <tr>
                  {["Project", "Health", "Progress", "Budget", "Members"].map((label) => (
                    <th key={label} className="text-left text-[10px] font-semibold text-slate-400 uppercase tracking-wider px-4 py-2.5 first:px-6">
                      <Skeleton className={cn("h-3 w-16 rounded", bone)} />
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}>
                    <td className="px-6 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <Skeleton className={cn("w-2 h-2 rounded-full shrink-0", bone)} />
                        <Skeleton className={cn("h-4 w-28 rounded", bone)} />
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <Skeleton className={cn("h-5 w-16 rounded-full", bone)} />
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2">
                        <Skeleton className={cn("w-20 h-1.5 rounded-full", bone)} />
                        <Skeleton className={cn("h-3 w-6 rounded", bone)} />
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <Skeleton className={cn("w-16 h-1.5 rounded-full", bone)} />
                    </td>
                    <td className="px-4 py-3.5">
                      <Skeleton className={cn("h-4 w-10 rounded", bone)} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Tasks + Activity side by side */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Tasks Breakdown */}
            <div className={cn("lg:col-span-2 rounded-2xl border shadow-sm overflow-hidden h-full flex flex-col", panelBg, border)}>
              <div className={cn("flex items-center justify-between px-6 py-4 border-b", border)}>
                <div className="flex items-center gap-2">
                  <Skeleton className={cn("w-4 h-4 rounded", bone)} />
                  <Skeleton className={cn("h-4 w-32 rounded", bone)} />
                  <Skeleton className={cn("h-4 w-6 rounded-full", bone)} />
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5">
                    {Array.from({ length: 4 }).map((_, i) => (
                      <Skeleton key={i} className={cn("h-6 w-12 rounded-full", bone)} />
                    ))}
                  </div>
                  <Skeleton className={cn("h-3 w-16 rounded", bone)} />
                </div>
              </div>
              <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-2 flex-1 overflow-auto scrollbar-hide">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className={cn("flex items-start gap-3 p-3 rounded-xl border border-transparent", isDark ? "bg-[#2e3447]" : "bg-slate-50")}>
                    <Skeleton className={cn("w-3 h-3 rounded-full mt-0.5", bone)} />
                    <div className="flex-1 min-w-0 space-y-2">
                      <Skeleton className={cn("h-4 w-full rounded", bone)} />
                      <div className="flex items-center gap-2">
                        <Skeleton className={cn("h-3 w-16 rounded", bone)} />
                        <Skeleton className={cn("h-3 w-3 rounded-full", bone)} />
                        <Skeleton className={cn("h-3 w-12 rounded", bone)} />
                      </div>
                    </div>
                    <Skeleton className={cn("h-3 w-12 rounded mt-0.5", bone)} />
                  </div>
                ))}
              </div>
            </div>

            {/* Activity Summary */}
            <div className={cn("rounded-2xl border shadow-sm overflow-hidden h-full flex flex-col", panelBg, border)}>
              <div className={cn("flex items-center gap-2 px-6 py-4 border-b", border)}>
                <Skeleton className={cn("w-4 h-4 rounded", bone)} />
                <Skeleton className={cn("h-4 w-32 rounded", bone)} />
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div className="flex flex-col justify-evenly flex-1 space-y-4">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i}>
                      <div className="flex items-center justify-between mb-1.5">
                        <div className="flex items-center gap-2">
                          <Skeleton className={cn("w-2 h-2 rounded-full shrink-0", bone)} />
                          <Skeleton className={cn("h-3 w-24 rounded", bone)} />
                        </div>
                        <div className="flex items-center gap-2">
                          <Skeleton className={cn("h-3 w-8 rounded", bone)} />
                          <Skeleton className={cn("h-3 w-2 rounded-full", bone)} />
                          <Skeleton className={cn("h-3 w-10 rounded", bone)} />
                        </div>
                      </div>
                      <Skeleton className={cn("h-2 w-full rounded-full", bone)} />
                    </div>
                  ))}
                </div>
                {/* Legend */}
                <div className="flex items-center gap-4 pt-3 mt-auto">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="flex items-center gap-1.5">
                      <Skeleton className={cn("w-2 h-2 rounded-full", bone)} />
                      <Skeleton className={cn("h-3 w-12 rounded", bone)} />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Client Budgets */}
          <div className={cn("rounded-2xl border shadow-sm overflow-hidden", panelBg, border)}>
            <div className={cn("flex items-center justify-between px-6 py-4 border-b", border)}>
              <div className="flex items-center gap-2">
                <Skeleton className={cn("w-4 h-4 rounded", bone)} />
                <Skeleton className={cn("h-4 w-32 rounded", bone)} />
              </div>
              <Skeleton className={cn("h-3 w-16 rounded", bone)} />
            </div>
            <div className="divide-y divide-slate-50">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="px-6 py-4">
                  <div className="flex items-start justify-between mb-2.5">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <Skeleton className={cn("h-4 w-32 rounded", bone)} />
                        <Skeleton className={cn("h-4 w-12 rounded-full", bone)} />
                      </div>
                      <Skeleton className={cn("h-3 w-40 rounded", bone)} />
                    </div>
                    <div className="text-right space-y-1">
                      <Skeleton className={cn("h-4 w-16 rounded", bone)} />
                      <Skeleton className={cn("h-3 w-12 rounded", bone)} />
                    </div>
                  </div>
                  <Skeleton className={cn("w-full h-1.5 rounded-full", bone)} />
                  <div className="flex justify-between mt-1.5">
                    <Skeleton className={cn("h-3 w-12 rounded", bone)} />
                    <Skeleton className={cn("h-3 w-16 rounded", bone)} />
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}