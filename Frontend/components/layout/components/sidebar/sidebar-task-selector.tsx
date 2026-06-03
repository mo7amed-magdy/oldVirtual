"use client"

import { useState, useRef, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Clock, Check, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { useTheme } from "@/components/providers/theme-context"
import { useAuth } from "@/components/providers/auth-context"
import { getTasks } from "@/lib/api/tasks"
import { setTimerTask } from "@/lib/activity/timer-task-storage"
import { dark, light } from "@/constants/ui/sidebar"

interface SidebarTaskSelectorProps {
  isCollapsed: boolean
  selectedTaskForTimer: any
  setSelectedTaskForTimer: (task: any) => void
}

export function SidebarTaskSelector({
  isCollapsed,
  selectedTaskForTimer,
  setSelectedTaskForTimer,
}: SidebarTaskSelectorProps) {
  const { isDark } = useTheme()
  const { memberId } = useAuth()
  const t = isDark ? dark : light

  const [taskSelectorOpen, setTaskSelectorOpen] = useState(false)
  const [assignedTasks, setAssignedTasks] = useState<any[]>([])
  const taskSelectorRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function onDown(e: MouseEvent) {
      if (taskSelectorRef.current && !taskSelectorRef.current.contains(e.target as Node)) {
        setTaskSelectorOpen(false)
      }
    }
    if (taskSelectorOpen) document.addEventListener("mousedown", onDown)
    return () => document.removeEventListener("mousedown", onDown)
  }, [taskSelectorOpen])

  useEffect(() => {
    async function fetchAssignedTasks() {
      if (!memberId) {
        setAssignedTasks([])
        return
      }
      try {
        const tasks = await getTasks({ assignedTo: memberId })
        const openTasks = tasks.filter((task) => task.status !== "done")
        setAssignedTasks(openTasks)
      } catch (error) {
        console.error("Failed to fetch assigned tasks:", error)
        setAssignedTasks([])
      }
    }
    if (taskSelectorOpen || memberId) {
      void fetchAssignedTasks()
    }
  }, [memberId, taskSelectorOpen])

  return (
    <div ref={taskSelectorRef} className="relative">
      <button
        onClick={() => setTaskSelectorOpen(v => !v)}
        className={cn("relative w-full flex items-center justify-center py-2.5 rounded-xl text-sm font-bold transition-all duration-200 hover:scale-[1.02] active:scale-95 overflow-hidden group", t.addTaskText)}
        style={{ background: `linear-gradient(135deg, ${t.addTaskFrom}, ${t.addTaskTo})` }}
      >
        <span className="absolute inset-0 bg-white opacity-0 group-hover:opacity-[0.12] transition-opacity duration-200 rounded-xl pointer-events-none" />
        <Clock className="w-4 h-4 shrink-0 relative z-10" />
        {!isCollapsed && (
          <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.15 }} className="ml-2 whitespace-nowrap relative z-10">
            {selectedTaskForTimer ? selectedTaskForTimer.title : "Select Task"}
          </motion.span>
        )}
      </button>

      <AnimatePresence>
        {taskSelectorOpen && !isCollapsed && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 8 }}
            transition={{ duration: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className={cn("absolute bottom-full mb-2 left-0 right-0 rounded-xl overflow-hidden z-60 max-h-[300px] overflow-y-auto", t.userMenu)}
          >
            <div className={cn("p-1.5 space-y-0.5")}>
              {assignedTasks.length === 0 ? (
                <div className={cn("px-3 py-4 text-sm text-center", t.textMuted)}>
                  {!memberId ? "Member profile not linked yet" : "No open tasks assigned to you"}
                </div>
              ) : (
                <>
                  {selectedTaskForTimer && (
                    <button
                      onClick={() => {
                        setSelectedTaskForTimer(null)
                        setTimerTask(null)
                        setTaskSelectorOpen(false)
                      }}
                      className={cn(
                        "w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors text-left",
                        t.contextItem
                      )}
                    >
                      <X className="w-4 h-4 shrink-0" />
                      <span className="flex-1">Clear Selection</span>
                    </button>
                  )}
                  {assignedTasks.map((task: any) => (
                    <button
                      key={task.id}
                      onClick={() => {
                        setSelectedTaskForTimer(task)
                        setTimerTask(task)
                        setTaskSelectorOpen(false)
                      }}
                      className={cn(
                        "w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors text-left",
                        selectedTaskForTimer?.id === task.id ? t.themeActive : t.contextItem
                      )}
                    >
                      {selectedTaskForTimer?.id === task.id && <Check className="w-4 h-4 shrink-0" />}
                      <span className="flex-1 truncate">{task.title}</span>
                    </button>
                  ))}
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
