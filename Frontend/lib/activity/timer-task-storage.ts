const STORAGE_KEY = "vt-timer-task"

export type TimerTaskRef = {
  id: string
  title: string
}

export function setTimerTask(task: TimerTaskRef | null): void {
  if (typeof window === "undefined") return
  try {
    if (!task) {
      sessionStorage.removeItem(STORAGE_KEY)
      return
    }
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(task))
  } catch {
    /* ignore quota */
  }
}

export function getTimerTask(): TimerTaskRef | null {
  if (typeof window === "undefined") return null
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as TimerTaskRef
    if (!parsed?.id || !parsed?.title) return null
    return parsed
  } catch {
    return null
  }
}
