const STORAGE_KEY = "vt-timer-task"
const TIMERS_KEY = "vt-task-timers"

export type TimerTaskRef = {
  id: string
  title: string
  durationHoursPerDay?: number | null
  durationDays?: number | null
}

export type TaskTimerState = {
  activeSeconds: number
  idleSeconds: number
}

const EMPTY_TIMER: TaskTimerState = { activeSeconds: 0, idleSeconds: 0 }

function readStorage(key: string): string | null {
  if (typeof window === "undefined") return null
  try {
    return localStorage.getItem(key) ?? sessionStorage.getItem(key)
  } catch {
    return null
  }
}

function writeStorage(key: string, value: string): void {
  if (typeof window === "undefined") return
  try {
    localStorage.setItem(key, value)
    sessionStorage.setItem(key, value)
  } catch {
    /* ignore quota */
  }
}

function removeStorage(key: string): void {
  if (typeof window === "undefined") return
  try {
    localStorage.removeItem(key)
    sessionStorage.removeItem(key)
  } catch {
    /* ignore */
  }
}

function readTimersMap(): Record<string, TaskTimerState> {
  try {
    const raw = readStorage(TIMERS_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as Record<string, TaskTimerState>
    return parsed && typeof parsed === "object" ? parsed : {}
  } catch {
    return {}
  }
}

function writeTimersMap(map: Record<string, TaskTimerState>): void {
  writeStorage(TIMERS_KEY, JSON.stringify(map))
}

export function getTaskTimerLimitSeconds(task: TimerTaskRef | null | undefined): number | null {
  if (!task) return null
  const hoursPerDay = task.durationHoursPerDay
  const days = task.durationDays
  if (hoursPerDay != null && hoursPerDay > 0 && days != null && days > 0) {
    return Math.floor(days * hoursPerDay * 3600)
  }
  if (hoursPerDay != null && hoursPerDay > 0) {
    return Math.floor(hoursPerDay * 3600)
  }
  return null
}

export function getTaskTimerState(taskId: string): TaskTimerState {
  const map = readTimersMap()
  const entry = map[taskId]
  if (!entry) return { ...EMPTY_TIMER }
  return {
    activeSeconds: Math.max(0, Math.floor(entry.activeSeconds ?? 0)),
    idleSeconds: Math.max(0, Math.floor(entry.idleSeconds ?? 0)),
  }
}

export function setTaskTimerState(taskId: string, state: TaskTimerState): void {
  const map = readTimersMap()
  map[taskId] = {
    activeSeconds: Math.max(0, Math.floor(state.activeSeconds)),
    idleSeconds: Math.max(0, Math.floor(state.idleSeconds)),
  }
  writeTimersMap(map)
}

export function resetTaskTimerState(taskId: string): void {
  const map = readTimersMap()
  delete map[taskId]
  writeTimersMap(map)
}

export function setTimerTask(task: TimerTaskRef | null): void {
  if (typeof window === "undefined") return
  try {
    if (!task) {
      removeStorage(STORAGE_KEY)
      return
    }
    writeStorage(
      STORAGE_KEY,
      JSON.stringify({
        id: task.id,
        title: task.title,
        durationHoursPerDay: task.durationHoursPerDay ?? null,
        durationDays: task.durationDays ?? null,
      } satisfies TimerTaskRef),
    )
  } catch {
    /* ignore quota */
  }
}

export function getTimerTask(): TimerTaskRef | null {
  try {
    const raw = readStorage(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as TimerTaskRef
    if (!parsed?.id || !parsed?.title) return null
    return parsed
  } catch {
    return null
  }
}

export function applyBackendTaskTimerState(
  taskId: string,
  state: TaskTimerState,
): TaskTimerState {
  const local = getTaskTimerState(taskId)
  const merged: TaskTimerState = {
    activeSeconds: Math.max(local.activeSeconds, state.activeSeconds),
    idleSeconds: Math.max(local.idleSeconds, state.idleSeconds),
  }
  setTaskTimerState(taskId, merged)
  return merged
}
