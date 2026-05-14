// Stepper configuration for add team modal
export const TEAM_STEPS = [
  { n: 1, label: "CREATE TEAM" },
  { n: 2, label: "ADD MEMBERS" },
  { n: 3, label: "ADD PROJECTS" },
] as const

// LocalStorage key for banner dismissed state
export const TEAM_BANNER_DISMISSED_KEY = "vt-teams-banner-dismissed-v1"

// Session storage key for teams cache
export const TEAMS_SESSION_KEY = "vt-teams-cache-v1"
