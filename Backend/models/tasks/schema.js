/**
 * Task Schema Definitions
 */

export const tasksSchema = {
  id: 'string',
  project_id: 'string',
  title: 'string',
  description: 'string',
  status: 'string',
  order_index: 'number',
  assigned_to: 'string',
  due_date: 'timestamp',
  created_at: 'timestamp',
  created_by: 'string',
  updated_by: 'string',
};

export const taskCommentsSchema = {
  id: 'string',
  task_id: 'string',
  body: 'string',
  created_at: 'timestamp',
  created_by: 'string',
  updated_by: 'string',
};

export const taskAttachmentsSchema = {
  id: 'string',
  task_id: 'string',
  file_url: 'string',
  file_name: 'string',
  uploaded_at: 'timestamp',
  uploaded_by: 'string',
};
