"use client"

import { Skeleton } from "@/components/Desktop-APP/ui/skeleton"
import { cn } from "@/lib/utils"

interface ClientsSkeletonProps {
  isDark?: boolean
  rowCount?: number
  fillHeight?: boolean
}

/** Loading placeholder matching the Clients page layout (tabs, search, table). */
export function ClientsSkeleton({ isDark = false, rowCount = 5, fillHeight = false }: ClientsSkeletonProps) {
  const bone = isDark ? "bg-[#2e3447]" : "bg-slate-200"
  const border = isDark ? "border-[#3d4a3d]/40" : "border-slate-200"
  const panelBg = isDark ? "bg-[#0c1324]" : "bg-white"

  return (
    <div className={cn("flex flex-col", fillHeight && "min-h-0 flex-1")}>
      {/* Toolbar — Active / Archived tabs, search, actions */}
      <div className="mb-3 flex shrink-0 items-center justify-between gap-4">
        <div className="flex flex-1 items-center gap-3">
          <Skeleton className={cn("h-9 w-28 rounded-lg", bone)} />
          <Skeleton className={cn("h-9 w-32 rounded-lg", bone)} />
          <Skeleton className={cn("h-9 max-w-md flex-1 rounded-lg", bone)} />
        </div>
        <div className="flex items-center gap-2">
          <Skeleton className={cn("h-9 w-32 rounded-lg", bone)} />
          <Skeleton className={cn("h-9 w-28 rounded-lg", bone)} />
        </div>
      </div>

      {/* Table card */}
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
              {["Name", "Budget", "Auto-invoicing"].map((label) => (
                <th key={label} className="px-4 py-3 text-left">
                  <Skeleton className={cn("h-3 w-24 rounded", bone)} />
                </th>
              ))}
              <th className="w-10 px-2" />
            </tr>
          </thead>
          <tbody className={cn("divide-y", isDark ? "divide-[#3d4a3d]/40" : "divide-slate-200")}>
            {Array.from({ length: rowCount }).map((_, i) => (
              <tr key={i}>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <Skeleton className={cn("h-9 w-9 shrink-0 rounded-xl", bone)} />
                    <div className="space-y-1.5">
                      <Skeleton className={cn("h-4 w-36 rounded", bone)} />
                      <Skeleton className={cn("h-3 w-28 rounded", bone)} />
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <Skeleton className={cn("h-4 w-28 rounded", bone)} />
                </td>
                <td className="px-4 py-3">
                  <Skeleton className={cn("h-6 w-24 rounded-full", bone)} />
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
