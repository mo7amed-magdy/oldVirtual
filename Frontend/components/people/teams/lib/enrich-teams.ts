import { getMembers } from "@/lib/api/members"
import { getProjects } from "@/lib/api/projects"
import { getTeams, getTeamMembers, getTeamProjects } from "@/lib/api/teams"
import type { TeamWithRelations } from "../types"

export type EnrichedTeam = TeamWithRelations

export async function fetchEnrichedTeams(): Promise<EnrichedTeam[]> {
  const [teamsData, teamMembersData, teamProjectsData, membersData, projectsData] = await Promise.all([
    getTeams(),
    getTeamMembers(),
    getTeamProjects(),
    getMembers({ fields: ["id", "first_name", "last_name", "work_email"] }),
    getProjects({ fields: ["id", "name"] }),
  ])


  return teamsData.map((team) => {
    const memberRelations = teamMembersData.filter(
      (tm) => (tm.team_id || (tm as { teamId?: string }).teamId) === team.id,
    )
    const projectRelations = teamProjectsData.filter(
      (tp) => (tp.team_id || (tp as { teamId?: string }).teamId) === team.id,
    )

    const members = memberRelations.map((mr) => {
      const member = membersData.find((m) => m.id === mr.member_id)
      return {
        id: mr.member_id,
        name: member?.name || "Unknown",
        avatar: member?.avatar || member?.name?.slice(0, 2).toUpperCase() || "?",
        color: member?.avatarColor || "#6366f1",
        is_lead: mr.is_lead,
      }
    })

    const leads = members.filter((m) => m.is_lead).map((m) => m.name)

    const projects = projectRelations.map((pr) => {
      const project = projectsData.find((p) => p.id === pr.project_id)
      return {
        id: pr.project_id,
        name: project?.name || "Unknown Project",
      }
    })

    return {
      ...team,
      members,
      projects,
      leads,
    }
  })
}
