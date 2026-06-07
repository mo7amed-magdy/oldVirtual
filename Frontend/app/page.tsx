"use client"

import { Suspense, useCallback, useEffect, useState } from "react"
import { useAppShellReady } from "@/hooks/use-app-shell-ready"
import { useSearchParams, useRouter } from "next/navigation"
import { useTheme, useAuth } from "@/components/providers"
import { coerceNavItemForRole } from "@/lib/auth/member-role-access"
import { CompleteRegistrationGate } from "@/components/auth/complete-registration-gate"
import { useBodyScrollLock } from "@/components/auth/use-body-scroll-lock"
import { InviteAcceptForm } from "@/components/people"
import { AuthPage } from "@/components/auth"
import { InitializationScreen } from "@/components/auth/initialization-screen"
import { cn } from "@/lib/utils"
import { Sidebar, Topbar, PageSearchProvider } from "@/components/layout"
import {
  isFullBleedPage,
  PageContent,
  prefetchAppRoutesForRole,
} from "@/components/app"
import { ShapeLoader } from "@/components/ui/loading-carousel"
import { useActivityTracking, TASK_TIMER_LIMIT_EVENT } from "@/components/activity/activity-tracking-context"
import { AGENT_TIMER_BLOCKED_EVENT } from "@/lib/activity/agent-timer-gate"
import { getTimerTask } from "@/lib/activity/timer-task-storage"
import { NotifyToastHost } from "@/components/layout/toasts/notify-toast-host"

function HomeClient() {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false)
  const [selectedTaskForTimer, setSelectedTaskForTimer] = useState<any>(null)
  const [timerNotice, setTimerNotice] = useState<string | null>(null)
  const { setCurrentTask } = useActivityTracking()
  const { isDark } = useTheme()
  const { isLoggedIn, sessionReady, profile, memberRole, appInitialized } = useAuth()
  const { activeItem, setActiveItem: setActiveItemRaw, shellReady, showBootstrapLoader } =
    useAppShellReady({ sessionReady, isLoggedIn, memberRole })

  const setActiveItem = useCallback(
    (id: string) => {
      setActiveItemRaw(coerceNavItemForRole(id, memberRole))
    },
    [memberRole, setActiveItemRaw],
  )

  useEffect(() => {
    const savedTask = getTimerTask()
    if (savedTask) {
      setSelectedTaskForTimer(savedTask)
    }
  }, [])

  useEffect(() => {
    setCurrentTask(selectedTaskForTimer)
  }, [selectedTaskForTimer, setCurrentTask])

  useEffect(() => {
    function onLimitReached(e: Event) {
      const detail = (e as CustomEvent<{ taskTitle?: string }>).detail
      const title = detail?.taskTitle ?? "Task"
      setTimerNotice(`${title} reached its planned active time. Timer paused and moved to In Review.`)
    }
    function onAgentBlocked(e: Event) {
      const message = (e as CustomEvent<{ message: string }>).detail?.message
      if (message) setTimerNotice(message)
    }
    window.addEventListener(TASK_TIMER_LIMIT_EVENT, onLimitReached)
    window.addEventListener(AGENT_TIMER_BLOCKED_EVENT, onAgentBlocked)
    return () => {
      window.removeEventListener(TASK_TIMER_LIMIT_EVENT, onLimitReached)
      window.removeEventListener(AGENT_TIMER_BLOCKED_EVENT, onAgentBlocked)
    }
  }, [])

  useEffect(() => {
    if (!shellReady || !isLoggedIn) return
    prefetchAppRoutesForRole(memberRole)
  }, [shellReady, isLoggedIn, memberRole])

  const searchParams = useSearchParams()
  const router = useRouter()
  const inviteToken = searchParams.get("inviteToken")?.trim() ?? ""
  const showPasswordOverlay = isLoggedIn && Boolean(profile?.mustChangePassword) && shellReady
  const blockScroll = showPasswordOverlay || (!isLoggedIn && Boolean(inviteToken) && sessionReady)

  useBodyScrollLock(blockScroll)

  useEffect(() => {
    if (!isLoggedIn || !inviteToken) return
    router.replace("/")
  }, [isLoggedIn, inviteToken, router])

  if (showBootstrapLoader) {
    return <ShapeLoader isDark={isDark} />
  }

  if (!isLoggedIn) {
    if (inviteToken) {
      return (
        <div
          className="fixed inset-0 z-500 flex min-h-dvh items-center justify-center overflow-y-auto bg-slate-100 p-6"
          aria-modal="true"
          role="dialog"
          aria-label="Complete your invitation"
        >
          <div className="w-full max-w-md">
            <InviteAcceptForm token={inviteToken} />
          </div>
        </div>
      )
    }
    return <AuthPage />
  }

  if (!appInitialized) {
    return <InitializationScreen />
  }

  return (
    <PageSearchProvider activePageId={activeItem}>
      <div
        className={cn(
          "relative flex h-screen overflow-hidden transition-colors duration-300",
          isDark ? "bg-[#151b2d]" : "bg-[#f0f4f8]",
        )}
      >
        <Sidebar
          isCollapsed={isSidebarCollapsed}
          onToggleCollapse={() => setIsSidebarCollapsed((p) => !p)}
          activeItem={activeItem}
          onNavigate={setActiveItem}
          selectedTaskForTimer={selectedTaskForTimer}
          setSelectedTaskForTimer={setSelectedTaskForTimer}
        />
        <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
          <Topbar activeItem={activeItem} onNavigate={setActiveItem} isCollapsed={!isSidebarCollapsed} selectedTaskForTimer={selectedTaskForTimer} />
          <main className="w-full flex-1 overflow-hidden p-8">
            <div
              className={cn(
                "scrollbar-hide h-full w-full max-w-full rounded-3xl p-8 transition-colors duration-300",
                isFullBleedPage(activeItem) ? "overflow-hidden" : "overflow-y-auto",
                isDark
                  ? "bg-[#101417] shadow-[0_8px_40px_0_rgba(75,226,119,0.04)]"
                  : "bg-[#ffffff] shadow-lg",
              )}
            >
              <PageContent activeItem={activeItem} onNavigate={setActiveItem} />
            </div>
          </main>
        </div>
        {showPasswordOverlay && (
          <div
            className="fixed inset-0 z-500 flex items-center justify-center overflow-y-auto bg-black/50 p-6 backdrop-blur-sm"
            aria-modal="true"
            role="dialog"
            aria-labelledby="vt-must-password-title"
          >
            <div className="w-full max-w-md">
              <CompleteRegistrationGate />
            </div>
          </div>
        )}
        <NotifyToastHost
          message={timerNotice}
          onDismiss={() => setTimerNotice(null)}
          title="Timer"
          tone="info"
        />
      </div>
    </PageSearchProvider>
  )
}

function HomeLoading() {
  const { isDark } = useTheme()
  return <ShapeLoader isDark={isDark} />
}

export default function Home() {
  return (
    <Suspense fallback={<HomeLoading />}>
      <HomeClient />
    </Suspense>
  )
}
