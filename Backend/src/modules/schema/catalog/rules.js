export const schemaRulesByKey = {
  members: {
    requiredOnCreate: ["first_name", "last_name", "work_email", "status"],
    validators: [
      { field: "work_email", validate: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), message: "work_email must be a valid email" },
      { field: "status", validate: (v) => ["active", "inactive", "paused"].includes(v), message: "status must be active|inactive|paused" },
    ],
  },
  invites: {
    requiredOnCreate: ["email", "role_id", "status"],
    validators: [
      { field: "email", validate: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), message: "email must be a valid email" },
      { field: "status", validate: (v) => ["pending", "accepted", "revoked"].includes(v.toLowerCase()), message: "status must be pending|accepted|revoked" },
    ],
  },
  tasks: {
    requiredOnCreate: ["project_id", "title", "status"],
    validators: [
      { field: "status", validate: (v) => ["todo", "in_progress", "in_review", "blocked", "done"].includes(v), message: "status must be todo|in_progress|in_review|blocked|done" },
      { field: "priority", validate: (v) => !v || ["low", "medium", "high", "urgent"].includes(v), message: "priority must be low|medium|high|urgent" },
      { field: "order_index", validate: (v) => v === undefined || (Number.isInteger(v) && v >= 0), message: "order_index must be a non-negative integer" },
    ],
  },
  "task-subtasks": {
    requiredOnCreate: ["task_id", "title"],
    validators: [
      { field: "completed", validate: (v) => v === undefined || typeof v === "boolean", message: "completed must be a boolean" },
      { field: "order_index", validate: (v) => v === undefined || (Number.isInteger(v) && v >= 0), message: "order_index must be a non-negative integer" },
    ],
  },
  projects: {
    requiredOnCreate: ["name", "status"],
    validators: [
      {
        field: "status",
        validate: (v) => ["active", "archived", "completed"].includes(String(v).toLowerCase()),
        message: "status must be active|archived|completed",
      },
    ],
  },
  "project-members": { requiredOnCreate: ["project_id", "member_id", "project_role"] },
  "client-budgets": {
    validators: [{ field: "notify_at_pct", validate: (v) => v >= 0 && v <= 100, message: "notify_at_pct must be between 0 and 100" }],
  },
  "project-budgets": {
    validators: [
      { field: "notify_at_pct", validate: (v) => v >= 0 && v <= 100, message: "notify_at_pct must be between 0 and 100" },
      { field: "stop_timers_at_pct", validate: (v) => v >= 0 && v <= 100, message: "stop_timers_at_pct must be between 0 and 100" },
    ],
  },
};
