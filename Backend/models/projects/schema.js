/**
 * Project Schema Definitions
 */

export const projectsSchema = {
  id: 'string',
  name: 'string',
  billable: 'boolean',
  disable_activity: 'boolean',
  allow_project_tracking: 'boolean',
  disable_idle_time: 'boolean',
  client_id: 'string',
  status: 'string',
  created_at: 'timestamp',
  created_by: 'string',
  updated_by: 'string',
  archived_by: 'string',
  archived_at: 'timestamp',
};

export const projectMembersSchema = {
  id: 'string',
  project_id: 'string',
  member_id: 'string',
  project_role: 'string',
  assigned_at: 'timestamp',
  assigned_by: 'string',
  updated_by: 'string',
};

export const projectBudgetsSchema = {
  id: 'string',
  project_id: 'string',
  type: 'string',
  based_on: 'string',
  cost: 'number',
  notify_project_members: 'boolean',
  notify_at_pct: 'number',
  who_to_notify: 'string',
  stop_timers_when_reached: 'boolean',
  stop_timers_at_pct: 'number',
  resets: 'string',
  start_date: 'timestamp',
  include_non_billable_time: 'boolean',
  created_at: 'timestamp',
  created_by: 'string',
  updated_by: 'string',
};

export const projectMemberLimitsSchema = {
  id: 'string',
  project_id: 'string',
  member_id: 'string',
  type: 'string',
  based_on: 'string',
  cost: 'number',
  resets: 'string',
  start_date: 'timestamp',
  notify_at_pct: 'number',
  notify_project_members: 'boolean',
  created_at: 'timestamp',
  created_by: 'string',
  updated_by: 'string',
};
