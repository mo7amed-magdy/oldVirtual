"use client"

import { useAuth } from "@/components/providers/auth-context"
import { useTheme } from "@/components/providers/theme-context"
import { ShapeLoader } from "@/components/ui/loading-carousel"
import { AlertCircle, RefreshCw } from "lucide-react"
import { cn } from "@/lib/utils"

export function InitializationScreen() {
  const { appInitProgress, appInitError, retryInit } = useAuth()
  const { isDark } = useTheme()

  return (
    <div className={cn("fixed inset-0 z-50 flex flex-col items-center justify-center", isDark ? "bg-[#101417] text-white" : "bg-slate-50 text-slate-900")}>
      <div className="w-full max-w-md p-6 text-center">
        {appInitError ? (
          <div className="flex flex-col items-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400">
              <AlertCircle className="h-8 w-8" />
            </div>
            <h2 className="mb-2 text-xl font-semibold">Initialization Failed</h2>
            <p className="mb-6 text-sm text-slate-500 dark:text-slate-400">
              {appInitError}
            </p>
            <button
              onClick={() => retryInit()}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600"
            >
              <RefreshCw className="h-4 w-4" />
              Retry
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center">
            <div className="mb-8 scale-150">
              <ShapeLoader isDark={isDark} />
            </div>
            <h2 className="mb-2 text-lg font-medium">Setting up your workspace</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 animate-pulse">
              {appInitProgress}
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
