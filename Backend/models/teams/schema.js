/**
 * Team Schema Definitions
 */

export const teamsSchema = {
  id: 'string',
  name: 'string',
  schedule_weekly_report: 'boolean',
  created_at: 'timestamp',
  created_by: 'string',
  updated_by: 'string',
};

export const teamMembersSchema = {
  id: 'string',
  team_id: 'string',
  member_id: 'string',
  is_lead: 'boolean',
  joined_at: 'timestamp',
  assigned_by: 'string',
  updated_by: 'string',
};

export const teamProjectsSchema = {
  id: 'string',
  team_id: 'string',
  project_id: 'string',
  assigned_at: 'timestamp',
  assigned_by: 'string',
};
