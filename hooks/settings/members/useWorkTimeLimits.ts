import { useState } from "react"

interface WorkTimeLimit {
  id: string
  day: string
  maxHours: number
  enabled: boolean
}

interface UseWorkTimeLimitsReturn {
  limits: WorkTimeLimit[]
  updateLimit: (id: string, updates: Partial<WorkTimeLimit>) => void
  resetToDefaults: () => void
}

const DEFAULT_LIMITS: WorkTimeLimit[] = [
  { id: "1", day: "Monday", maxHours: 8, enabled: true },
  { id: "2", day: "Tuesday", maxHours: 8, enabled: true },
  { id: "3", day: "Wednesday", maxHours: 8, enabled: true },
  { id: "4", day: "Thursday", maxHours: 8, enabled: true },
  { id: "5", day: "Friday", maxHours: 8, enabled: true },
  { id: "6", day: "Saturday", maxHours: 0, enabled: false },
  { id: "7", day: "Sunday", maxHours: 0, enabled: false },
]

export function useWorkTimeLimits(): UseWorkTimeLimitsReturn {
  const [limits, setLimits] = useState<WorkTimeLimit[]>(DEFAULT_LIMITS)

  const updateLimit = (id: string, updates: Partial<WorkTimeLimit>) => {
    setLimits(prev => prev.map(l => l.id === id ? { ...l, ...updates } : l))
  }

  const resetToDefaults = () => {
    setLimits(DEFAULT_LIMITS)
  }

  return {
    limits,
    updateLimit,
    resetToDefaults,
  }
}
