"use client"

import { useEffect, useState, useRef } from "react"
import { Bell, Check, Trash2, ExternalLink } from "lucide-react"
import { cn } from "@/lib/utils"
import { getApiBaseUrl } from "@/lib/api/url"
import { fetchJsonWithRetry } from "@/lib/api/http"

type Notification = {
  id: string
  recipient_id: string
  type: string
  title: string
  message: string
  link?: string
  read: boolean
  created_at: number | string | Date
}

export function NotificationsBell() {
  const [open, setOpen] = useState(false)
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  useEffect(() => {
    fetchNotifications()
    // Simple polling every 30 seconds for demo/test purposes
    const interval = setInterval(fetchNotifications, 30000)
    return () => clearInterval(interval)
  }, [])

  async function fetchNotifications() {
    try {
      const { res, json } = await fetchJsonWithRetry<{ success: boolean, data: Notification[] }>(
        `${getApiBaseUrl()}/api/schema/notifications`,
        {},
        { retries: 1 }
      )
      if (res.ok && json?.success && json.data) {
        setNotifications(json.data)
        setUnreadCount(json.data.filter(n => !n.read).length)
      }
    } catch (e) {
      console.error("Failed to fetch notifications", e)
    }
  }

  async function markAsRead(id: string) {
    try {
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n))
      setUnreadCount(prev => Math.max(0, prev - 1))
      await fetchJsonWithRetry(
        `${getApiBaseUrl()}/api/notifications/${id}/read`,
        { method: "POST" }
      )
    } catch (e) {
      console.error("Failed to mark as read", e)
    }
  }

  async function markAllAsRead() {
    try {
      setNotifications(prev => prev.map(n => ({ ...n, read: true })))
      setUnreadCount(0)
      await fetchJsonWithRetry(
        `${getApiBaseUrl()}/api/notifications/read-all`,
        { method: "POST" }
      )
    } catch (e) {
      console.error("Failed to mark all as read", e)
    }
  }

  return (
    <div className="relative" ref={containerRef}>
      <button
        onClick={() => setOpen(!open)}
        className="relative flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-[#2e3447] dark:hover:text-[#bccbb9] transition-colors"
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <span className="absolute right-2 top-2 flex h-2 w-2 rounded-full bg-red-500 ring-2 ring-white dark:ring-[#161a27]" />
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 origin-top-right overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#1e2335] z-50 flex flex-col max-h-[85vh]">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 dark:border-slate-800">
            <h3 className="font-semibold text-slate-800 dark:text-[#dce1fb]">Notifications</h3>
            {unreadCount > 0 && (
              <button
                onClick={markAllAsRead}
                className="text-xs font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 transition-colors"
              >
                Mark all read
              </button>
            )}
          </div>

          <div className="flex-1 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 px-4 text-center">
                <div className="rounded-full bg-slate-50 p-3 mb-3 dark:bg-[#2e3447]">
                  <Bell className="h-6 w-6 text-slate-400 dark:text-slate-500" />
                </div>
                <p className="text-sm font-medium text-slate-800 dark:text-[#dce1fb]">All caught up!</p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">You don't have any notifications right now.</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {notifications.map(n => (
                  <div
                    key={n.id}
                    className={cn(
                      "group flex gap-3 p-4 transition-colors hover:bg-slate-50 dark:hover:bg-[#2e3447]/50",
                      !n.read ? "bg-blue-50/50 dark:bg-blue-900/10" : ""
                    )}
                  >
                    {!n.read && (
                      <div className="mt-1.5 flex h-2 w-2 shrink-0 rounded-full bg-blue-500" />
                    )}
                    <div className={cn("flex-1 space-y-1", n.read && "pl-5")}>
                      <p className={cn("text-sm font-medium", !n.read ? "text-slate-900 dark:text-[#dce1fb]" : "text-slate-700 dark:text-[#bccbb9]")}>
                        {n.title}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                        {n.message}
                      </p>
                      <div className="flex items-center gap-4 pt-1">
                        <span className="text-[10px] font-medium text-slate-400">
                          {new Date(n.created_at).toLocaleDateString()}
                        </span>
                        {!n.read && (
                          <button
                            onClick={() => markAsRead(n.id)}
                            className="text-[10px] font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 opacity-0 transition-opacity group-hover:opacity-100"
                          >
                            Mark as read
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
