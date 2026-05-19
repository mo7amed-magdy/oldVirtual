"use client"

import { Skeleton } from "@/components/Desktop-APP/ui/skeleton"
import { cn } from "@/lib/utils"

interface MembersSkeletonProps {
  isDark?: boolean
  rowCount?: number
  fillHeight?: boolean
}

export function MembersSkeleton({ isDark = false, rowCount = 5, fillHeight = false }: MembersSkeletonProps) {
  return (
    <div className={cn("rounded-lg border", fillHeight && "flex min-h-0 flex-1 flex-col", isDark ? "border-[#3d4a3d]/40 bg-[#0c1324]" : "border-slate-200 bg-white")}>
      <div className={cn("border-b px-4 py-3", isDark ? "border-[#3d4a3d]/40" : "border-slate-200")}>
        <div className="flex items-center gap-4">
          <Skeleton className={cn("h-4 w-4 rounded", isDark ? "bg-[#2e3447]" : "bg-slate-200")} />
          <div className="flex items-center gap-2">
            <Skeleton className={cn("h-8 w-24 rounded-lg", isDark ? "bg-[#2e3447]" : "bg-slate-200")} />
            <Skeleton className={cn("h-8 w-24 rounded-lg", isDark ? "bg-[#2e3447]" : "bg-slate-200")} />
          </div>
          <div className="ml-auto flex items-center gap-2">
            <Skeleton className={cn("h-9 w-32 rounded-lg", isDark ? "bg-[#2e3447]" : "bg-slate-200")} />
            <Skeleton className={cn("h-9 w-24 rounded-lg", isDark ? "bg-[#2e3447]" : "bg-slate-200")} />
            <Skeleton className={cn("h-9 w-28 rounded-lg", isDark ? "bg-[#2e3447]" : "bg-slate-200")} />
          </div>
        </div>
      </div>
      <table className="w-full">
        <thead className={cn("border-b", isDark ? "border-[#3d4a3d]/40" : "border-slate-200")}>
          <tr>
            <th className="px-4 py-3">
              <Skeleton className={cn("h-4 w-4 rounded", isDark ? "bg-[#2e3447]" : "bg-slate-200")} />
            </th>
            <th className="px-4 py-3">
              <Skeleton className={cn("h-3 w-20 rounded", isDark ? "bg-[#2e3447]" : "bg-slate-200")} />
            </th>
            <th className="px-4 py-3">
              <Skeleton className={cn("h-3 w-12 rounded", isDark ? "bg-[#2e3447]" : "bg-slate-200")} />
            </th>
            <th className="px-4 py-3">
              <Skeleton className={cn("h-3 w-16 rounded", isDark ? "bg-[#2e3447]" : "bg-slate-200")} />
            </th>
            <th className="px-4 py-3">
              <Skeleton className={cn("h-3 w-20 rounded", isDark ? "bg-[#2e3447]" : "bg-slate-200")} />
            </th>
            <th className="px-4 py-3">
              <Skeleton className={cn("h-3 w-16 rounded", isDark ? "bg-[#2e3447]" : "bg-slate-200")} />
            </th>
            <th className="px-4 py-3">
              <Skeleton className={cn("h-3 w-20 rounded", isDark ? "bg-[#2e3447]" : "bg-slate-200")} />
            </th>
            <th className="w-10 px-2" />
          </tr>
        </thead>
        <tbody className={cn("divide-y", isDark ? "divide-[#3d4a3d]/40" : "divide-slate-200")}>
          {Array.from({ length: rowCount }).map((_, i) => (
            <tr key={i}>
              <td className="px-4 py-3">
                <Skeleton className={cn("h-4 w-4 rounded", isDark ? "bg-[#2e3447]" : "bg-slate-200")} />
              </td>
              <td className="px-4 py-3">
                <div className="flex items-center gap-3">
                  <Skeleton className={cn("h-8 w-8 rounded-full", isDark ? "bg-[#2e3447]" : "bg-slate-200")} />
                  <div className="space-y-1">
                    <Skeleton className={cn("h-4 w-32 rounded", isDark ? "bg-[#2e3447]" : "bg-slate-200")} />
                    <Skeleton className={cn("h-3 w-24 rounded", isDark ? "bg-[#2e3447]" : "bg-slate-200")} />
                  </div>
                </div>
              </td>
              <td className="px-4 py-3">
                <Skeleton className={cn("h-5 w-14 rounded-full", isDark ? "bg-[#2e3447]" : "bg-slate-200")} />
              </td>
              <td className="px-4 py-3">
                <Skeleton className={cn("h-4 w-20 rounded", isDark ? "bg-[#2e3447]" : "bg-slate-200")} />
              </td>
              <td className="px-4 py-3">
                <Skeleton className={cn("h-4 w-16 rounded", isDark ? "bg-[#2e3447]" : "bg-slate-200")} />
              </td>
              <td className="px-4 py-3">
                <Skeleton className={cn("h-4 w-12 rounded", isDark ? "bg-[#2e3447]" : "bg-slate-200")} />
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
      {fillHeight && <div className="min-h-0 flex-1" aria-hidden="true" />}
    </div>
  )
}

export function InvitesSkeleton({ isDark = false, rowCount = 3, fillHeight = false }: MembersSkeletonProps) {
  return (
    <div className={cn("rounded-lg border", fillHeight && "flex min-h-0 flex-1 flex-col", isDark ? "border-[#3d4a3d]/40 bg-[#0c1324]" : "border-slate-200 bg-white")}>
      <table className="w-full">
        <thead className={cn("border-b", isDark ? "border-[#3d4a3d]/40" : "border-slate-200")}>
          <tr>
            <th className="px-4 py-3">
              <Skeleton className={cn("h-4 w-4 rounded", isDark ? "bg-[#2e3447]" : "bg-slate-200")} />
            </th>
            <th className="px-4 py-3">
              <Skeleton className={cn("h-3 w-24 rounded", isDark ? "bg-[#2e3447]" : "bg-slate-200")} />
            </th>
            <th className="px-4 py-3">
              <Skeleton className={cn("h-3 w-12 rounded", isDark ? "bg-[#2e3447]" : "bg-slate-200")} />
            </th>
            <th className="px-4 py-3">
              <Skeleton className={cn("h-3 w-16 rounded", isDark ? "bg-[#2e3447]" : "bg-slate-200")} />
            </th>
            <th className="px-4 py-3">
              <Skeleton className={cn("h-3 w-20 rounded", isDark ? "bg-[#2e3447]" : "bg-slate-200")} />
            </th>
            <th className="w-10 px-2" />
          </tr>
        </thead>
        <tbody className={cn("divide-y", isDark ? "divide-[#3d4a3d]/40" : "divide-slate-200")}>
          {Array.from({ length: rowCount }).map((_, i) => (
            <tr key={i}>
              <td className="px-4 py-3">
                <Skeleton className={cn("h-4 w-4 rounded", isDark ? "bg-[#2e3447]" : "bg-slate-200")} />
              </td>
              <td className="px-4 py-3">
                <div className="space-y-1">
                  <Skeleton className={cn("h-4 w-40 rounded", isDark ? "bg-[#2e3447]" : "bg-slate-200")} />
                  <Skeleton className={cn("h-3 w-24 rounded", isDark ? "bg-[#2e3447]" : "bg-slate-200")} />
                </div>
              </td>
              <td className="px-4 py-3">
                <Skeleton className={cn("h-5 w-16 rounded-full", isDark ? "bg-[#2e3447]" : "bg-slate-200")} />
              </td>
              <td className="px-4 py-3">
                <Skeleton className={cn("h-4 w-20 rounded", isDark ? "bg-[#2e3447]" : "bg-slate-200")} />
              </td>
              <td className="px-4 py-3">
                <Skeleton className={cn("h-4 w-12 rounded", isDark ? "bg-[#2e3447]" : "bg-slate-200")} />
              </td>
              <td className="px-2">
                <Skeleton className={cn("h-6 w-6 rounded", isDark ? "bg-[#2e3447]" : "bg-slate-200")} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {fillHeight && <div className="min-h-0 flex-1" aria-hidden="true" />}
    </div>
  )
}
