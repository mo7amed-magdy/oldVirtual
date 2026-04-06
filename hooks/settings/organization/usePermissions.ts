import { useState } from "react"

interface Permission {
  id: string
  name: string
  description: string
  enabled: boolean
}

interface UsePermissionsReturn {
  permissions: Permission[]
  togglePermission: (id: string) => void
  searchQuery: string
  setSearchQuery: (value: string) => void
  filteredPermissions: Permission[]
}

const DEFAULT_PERMISSIONS: Permission[] = [
  { id: "time_tracking", name: "Time Tracking", description: "Allow tracking work hours", enabled: true },
  { id: "screenshots", name: "Screenshots", description: "Enable screenshot capture", enabled: true },
  { id: "apps_tracking", name: "App Tracking", description: "Track application usage", enabled: true },
  { id: "url_tracking", name: "URL Tracking", description: "Monitor visited websites", enabled: true },
  { id: "weekly_reports", name: "Weekly Reports", description: "Receive weekly summaries", enabled: true },
  { id: "manual_time", name: "Manual Time Entry", description: "Allow adding time manually", enabled: true },
  { id: "see_screenshots", name: "View Screenshots", description: "View team member screenshots", enabled: false },
  { id: "see_activity", name: "View Activity Levels", description: "See productivity metrics", enabled: false },
]

export function usePermissions(): UsePermissionsReturn {
  const [permissions, setPermissions] = useState<Permission[]>(DEFAULT_PERMISSIONS)
  const [searchQuery, setSearchQuery] = useState("")

  const togglePermission = (id: string) => {
    setPermissions(prev => prev.map(p => 
      p.id === id ? { ...p, enabled: !p.enabled } : p
    ))
  }

  const filteredPermissions = permissions.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.description.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return {
    permissions,
    togglePermission,
    searchQuery,
    setSearchQuery,
    filteredPermissions,
  }
}
