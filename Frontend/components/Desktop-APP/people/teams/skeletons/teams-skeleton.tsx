"use client"

import { Skeleton } from "@/components/Desktop-APP/ui/skeleton"
import { cn } from "@/lib/utils"

interface TeamsSkeletonProps {
  isDark?: boolean
  rowCount?: number
  fillHeight?: boolean
}

export function TeamsSkeleton({ isDark = false, rowCount = 4, fillHeight = false }: TeamsSkeletonProps) {
  if (fillHeight) {
    return (
      <div className={cn("flex min-h-0 flex-1 flex-col rounded-lg border", isDark ? "border-[#3d4a3d]/40 bg-[#0c1324]" : "border-slate-200 bg-white")}>
        <table className="w-full shrink-0">
          <thead className={cn("border-b", isDark ? "border-[#3d4a3d]/40" : "border-slate-200")}>
            <tr>
              <th className="px-4 py-3 text-left"><Skeleton className={cn("h-3 w-16 rounded", isDark ? "bg-[#2e3447]" : "bg-slate-200")} /></th>
              <th className="px-4 py-3 text-left"><Skeleton className={cn("h-3 w-20 rounded", isDark ? "bg-[#2e3447]" : "bg-slate-200")} /></th>
              <th className="px-4 py-3 text-left"><Skeleton className={cn("h-3 w-16 rounded", isDark ? "bg-[#2e3447]" : "bg-slate-200")} /></th>
              <th className="w-10 px-2" />
            </tr>
          </thead>
          <tbody className={cn("divide-y", isDark ? "divide-[#3d4a3d]/40" : "divide-slate-200")}>
            {Array.from({ length: rowCount }).map((_, i) => (
              <tr key={i}>
                <td className="px-4 py-3"><Skeleton className={cn("h-8 w-48 rounded", isDark ? "bg-[#2e3447]" : "bg-slate-200")} /></td>
                <td className="px-4 py-3"><Skeleton className={cn("h-6 w-20 rounded", isDark ? "bg-[#2e3447]" : "bg-slate-200")} /></td>
                <td className="px-4 py-3"><Skeleton className={cn("h-4 w-24 rounded", isDark ? "bg-[#2e3447]" : "bg-slate-200")} /></td>
                <td className="px-2"><Skeleton className={cn("h-6 w-6 rounded", isDark ? "bg-[#2e3447]" : "bg-slate-200")} /></td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="min-h-0 flex-1" aria-hidden="true" />
      </div>
    )
  }

  return (
    <div className="relative">
      {/* Header skeleton */}
      <div className="px-4 py-6">
        <div className="mb-4 flex items-center justify-between gap-4">
          <div className="flex flex-1 items-center gap-3">
            <Skeleton className={cn("h-9 w-28 rounded-lg", isDark ? "bg-[#2e3447]" : "bg-slate-200")} />
            <Skeleton className={cn("h-10 w-64 rounded-lg", isDark ? "bg-[#2e3447]" : "bg-slate-200")} />
          </div>
          <div className="flex items-center gap-2">
            <Skeleton className={cn("h-9 w-28 rounded-lg", isDark ? "bg-[#2e3447]" : "bg-slate-200")} />
            <Skeleton className={cn("h-9 w-28 rounded-lg", isDark ? "bg-[#2e3447]" : "bg-slate-200")} />
          </div>
        </div>

        <div className="py-4" />

        {/* Table skeleton */}
        <div className={cn("rounded-lg border", isDark ? "border-[#3d4a3d]/40 bg-[#0c1324]" : "border-slate-200 bg-white")}>
          <table className="w-full">
            <thead className={cn("border-b", isDark ? "border-[#3d4a3d]/40" : "border-slate-200")}>
              <tr>
                <th className="px-4 py-3 text-left">
                  <Skeleton className={cn("h-3 w-16 rounded", isDark ? "bg-[#2e3447]" : "bg-slate-200")} />
                </th>
                <th className="px-4 py-3 text-left">
                  <Skeleton className={cn("h-3 w-20 rounded", isDark ? "bg-[#2e3447]" : "bg-slate-200")} />
                </th>
                <th className="px-4 py-3 text-left">
                  <Skeleton className={cn("h-3 w-16 rounded", isDark ? "bg-[#2e3447]" : "bg-slate-200")} />
                </th>
                <th className="w-10 px-2" />
              </tr>
            </thead>
            <tbody className={cn("divide-y", isDark ? "divide-[#3d4a3d]/40" : "divide-slate-200")}>
              {Array.from({ length: rowCount }).map((_, i) => (
                <tr key={i}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <Skeleton className={cn("h-8 w-8 rounded-lg", isDark ? "bg-[#2e3447]" : "bg-slate-200")} />
                      <Skeleton className={cn("h-4 w-32 rounded", isDark ? "bg-[#2e3447]" : "bg-slate-200")} />
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Skeleton className={cn("h-6 w-6 rounded-full", isDark ? "bg-[#2e3447]" : "bg-slate-200")} />
                      <Skeleton className={cn("h-6 w-6 rounded-full", isDark ? "bg-[#2e3447]" : "bg-slate-200")} />
                      <Skeleton className={cn("h-4 w-8 rounded", isDark ? "bg-[#2e3447]" : "bg-slate-200")} />
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <Skeleton className={cn("h-4 w-24 rounded", isDark ? "bg-[#2e3447]" : "bg-slate-200")} />
                  </td>
                  <td className="px-2">
                    <Skeleton className={cn("h-6 w-6 rounded", isDark ? "bg-[#2e3447]" : "bg-slate-200")} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
