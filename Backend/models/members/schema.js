/**
 * Member Schema Definitions
 */

export const membersSchema = {
  id: 'string',
  first_name: 'string',
  last_name: 'string',
  work_email: 'string',
  personal_email: 'string',
  employee_id: 'string',
  ip_address: 'string',
  status: 'string',
  date_added: 'timestamp',
  created_by: 'string',
  updated_by: 'string',
  updated_at: 'timestamp',
};

export const rolesSchema = {
  id: 'string',
  name: 'string',
  description: 'string',
  created_at: 'timestamp',
  created_by: 'string',
  updated_by: 'string',
};

export const memberRolesSchema = {
  id: 'string',
  member_id: 'string',
  role_id: 'string',
  assigned_at: 'timestamp',
  assigned_by: 'string',
};

export const memberOnboardingSchema = {
  id: 'string',
  member_id: 'string',
  created_account: 'boolean',
  created_account_at: 'timestamp',
  downloaded_app: 'boolean',
  downloaded_app_at: 'timestamp',
  tracked_time: 'boolean',
  tracked_time_at: 'timestamp',
  last_reminder_sent_at: 'timestamp',
  last_reminder_sent_by: 'string',
  created_at: 'timestamp',
  created_by: 'string',
  updated_by: 'string',
  updated_at: 'timestamp',
};

export const invitesSchema = {
  id: 'string',
  email: 'string',
  role_id: 'string',
  pay_rate: 'number',
  currency: 'string',
  status: 'string',
  sent_at: 'timestamp',
  accepted_at: 'timestamp',
  created_by: 'string',
  updated_by: 'string',
};

export const inviteProjectsSchema = {
  id: 'string',
  invite_id: 'string',
  project_id: 'string',
  created_by: 'string',
};
