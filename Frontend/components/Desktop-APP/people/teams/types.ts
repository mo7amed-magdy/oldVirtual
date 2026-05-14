// Backend schema types
export interface Team {
  id: string
  name: string
  schedule_weekly_report?: boolean
  created_at?: string
  created_by?: string
  updated_by?: string
}

export interface TeamMemberRelation {
  id: string
  team_id: string
  member_id: string
  is_lead: boolean
  joined_at?: string
  assigned_by?: string
  updated_by?: string
}

export interface TeamProjectRelation {
  id: string
  team_id: string
  project_id: string
  assigned_at?: string
  assigned_by?: string
}

// Frontend composite type (joined data)
export interface TeamMember {
  id: string
  name: string
  avatar?: string
  color?: string
  is_lead?: boolean
}

export interface TeamProject {
  id: string
  name: string
}

export interface TeamWithRelations extends Team {
  members: TeamMember[]
  projects: TeamProject[]
  leads: string[]
}

// UI state types
export interface AddTeamState {
  step: number
  teamName: string
  selectedMembers: string[]  // member_ids
  selectedLeads: string[]    // member_ids
  selectedProjects: string[] // project_ids
  scheduleReport: boolean
}
