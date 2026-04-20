/**
 * Employment Schema Definitions
 */

export const jobTitlesSchema = {
  id: 'string',
  name: 'string',
  list_ranking: 'string',
  created_at: 'timestamp',
  created_by: 'string',
  updated_by: 'string',
};

export const departmentsSchema = {
  id: 'string',
  name: 'string',
  list_ranking: 'string',
  created_at: 'timestamp',
  created_by: 'string',
  updated_by: 'string',
};

export const jobTypesSchema = {
  id: 'string',
  name: 'string',
  list_ranking: 'string',
  created_at: 'timestamp',
  created_by: 'string',
  updated_by: 'string',
};

export const taxTypesSchema = {
  id: 'string',
  name: 'string',
  list_ranking: 'string',
  created_at: 'timestamp',
  created_by: 'string',
  updated_by: 'string',
};

export const employmentSchema = {
  id: 'string',
  member_id: 'string',
  job_title_id: 'string',
  department_id: 'string',
  job_type_id: 'string',
  tax_type_id: 'string',
  work_address: 'string',
  mailing_address: 'boolean',
  employment_type: 'string',
  employed_through: 'string',
  workplace_model: 'string',
  pct_in_office: 'number',
  pct_remote: 'number',
  tax_info: 'string',
  account_code: 'string',
  currency: 'string',
  start_date: 'timestamp',
  end_date: 'timestamp',
  termination_reason: 'string',
  employment_comments: 'string',
  created_by: 'string',
  updated_by: 'string',
  updated_at: 'timestamp',
};

export const payRatesSchema = {
  id: 'string',
  member_id: 'string',
  type: 'string',
  rate: 'number',
  currency: 'string',
  pay_period: 'string',
  require_timesheet_approval: 'boolean',
  effective_date: 'timestamp',
  status: 'string',
  note: 'string',
  created_by: 'string',
  updated_by: 'string',
};

export const timeSettingsSchema = {
  id: 'string',
  member_id: 'string',
  able_to_track_time: 'boolean',
  keep_idle_time: 'string',
  idle_timeout: 'string',
  modify_time: 'string',
  require_approval: 'boolean',
  updated_by: 'string',
};

export const limitsSchema = {
  id: 'string',
  member_id: 'string',
  limit_type: 'string',
  value: 'number',
  updated_by: 'string',
};
