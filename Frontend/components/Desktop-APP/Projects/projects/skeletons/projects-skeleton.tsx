"use client"

import { Skeleton } from "@/components/Desktop-APP/ui/skeleton"
import { cn } from "@/lib/utils"

interface ProjectsSkeletonProps {
  isDark?: boolean
  rowCount?: number
  fillHeight?: boolean
}

/** Loading placeholder matching the Projects page layout (tabs, search, table). */
export function ProjectsSkeleton({ isDark = false, rowCount = 5, fillHeight = false }: ProjectsSkeletonProps) {
  const bone = isDark ? "bg-[#2e3447]" : "bg-slate-200"
  const border = isDark ? "border-[#3d4a3d]/40" : "border-slate-200"
  const panelBg = isDark ? "bg-[#0c1324]" : "bg-white"

  return (
    <div className={cn("flex flex-col", fillHeight && "min-h-0 flex-1")}>
      <div className="mb-3 flex shrink-0 items-center justify-between gap-4">
        <div className="flex flex-1 items-center gap-3">
          <Skeleton className={cn("h-9 w-28 rounded-lg", bone)} />
          <Skeleton className={cn("h-9 w-32 rounded-lg", bone)} />
          <Skeleton className={cn("max-w-md flex-1 h-9 rounded-lg", bone)} />
        </div>
        <div className="flex items-center gap-2">
          <Skeleton className={cn("h-9 w-28 rounded-lg", bone)} />
          <Skeleton className={cn("h-9 w-32 rounded-lg", bone)} />
          <Skeleton className={cn("h-9 w-28 rounded-lg", bone)} />
        </div>
      </div>

      <div
        className={cn(
          "overflow-hidden rounded-lg border",
          fillHeight && "flex min-h-0 flex-1 flex-col",
          border,
          panelBg,
        )}
      >
        <table className="w-full">
          <thead className={cn("border-b", border)}>
            <tr>
              <th className="w-10 px-4 py-3">
                <Skeleton className={cn("h-4 w-4 rounded", bone)} />
              </th>
              {["Name", "Teams", "Members", "To-dos", "Budget", "Limits"].map((label) => (
                <th key={label} className="px-4 py-3 text-left">
                  <Skeleton className={cn("h-3 w-20 rounded", bone)} />
                </th>
              ))}
              <th className="w-10 px-2" />
            </tr>
          </thead>
          <tbody className={cn("divide-y", isDark ? "divide-[#3d4a3d]/40" : "divide-slate-200")}>
            {Array.from({ length: rowCount }).map((_, i) => (
              <tr key={i}>
                <td className="px-4 py-3">
                  <Skeleton className={cn("h-4 w-4 rounded", bone)} />
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <Skeleton className={cn("h-2 w-2 shrink-0 rounded-full", bone)} />
                    <Skeleton className={cn("h-4 w-36 rounded", bone)} />
                  </div>
                </td>
                <td className="px-4 py-3">
                  <Skeleton className={cn("h-5 w-20 rounded-full", bone)} />
                </td>
                <td className="px-4 py-3">
                  <Skeleton className={cn("h-4 w-10 rounded", bone)} />
                </td>
                <td className="px-4 py-3">
                  <Skeleton className={cn("h-4 w-16 rounded", bone)} />
                </td>
                <td className="px-4 py-3">
                  <Skeleton className={cn("h-4 w-24 rounded", bone)} />
                </td>
                <td className="px-4 py-3">
                  <Skeleton className={cn("h-4 w-12 rounded", bone)} />
                </td>
                <td className="px-2 py-3">
                  <Skeleton className={cn("ml-auto h-5 w-5 rounded", bone)} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {fillHeight ? <div className="min-h-0 flex-1" aria-hidden="true" /> : null}

        <div className={cn("flex items-center justify-between border-t px-4 py-3", border)}>
          <Skeleton className={cn("h-4 w-40 rounded", bone)} />
          <div className="flex items-center gap-2">
            <Skeleton className={cn("h-8 w-8 rounded-lg", bone)} />
            <Skeleton className={cn("h-8 w-8 rounded-lg", bone)} />
            <Skeleton className={cn("h-8 w-8 rounded-lg", bone)} />
          </div>
        </div>
      </div>
    </div>
  )
}
