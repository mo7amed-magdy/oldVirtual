export const taskSchemas = [
  {
    key: "tasks",
    collection: "tasks",
    fields: {
      id: "uuid",
      project_id: "uuid",
      title: "string",
      description: "text",
      status: "string",
      order_index: "int",
      assigned_to: "uuid",
      due_date: "timestamp",
      created_at: "timestamp",
      created_by: "uuid",
      updated_by: "uuid",
    },
  },
  {
    key: "task-comments",
    collection: "task_comments",
    fields: {
      id: "uuid",
      task_id: "uuid",
      body: "text",
      created_at: "timestamp",
      created_by: "uuid",
      updated_by: "uuid",
    },
  },
  {
    key: "task-attachments",
    collection: "task_attachments",
    fields: {
      id: "uuid",
      task_id: "uuid",
      file_url: "string",
      file_name: "string",
      uploaded_at: "timestamp",
      uploaded_by: "uuid",
    },
  },
];
