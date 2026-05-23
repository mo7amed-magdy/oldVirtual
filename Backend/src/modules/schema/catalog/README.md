# Schema Catalog Map

This catalog is organized by ERD domain while preserving exact table coverage.

## Domain Files

- `members/index.js`
  - `members`
  - `roles`
  - `member_roles`
  - `member_onboarding`
  - `invites`
  - `invite_projects`

- `employment/index.js`
  - `job_titles`
  - `departments`
  - `job_types`
  - `tax_types`
  - `employment`
  - `pay_rates`
  - `time_settings`
  - `limits`

- `clients/index.js`
  - `clients`
  - `client_budgets`
  - `client_invoicing`
  - `client_projects`

- `projects/index.js`
  - `projects`
  - `project_members`
  - `project_budgets`
  - `project_member_limits`

- `tasks/index.js`
  - `tasks`
  - `task_comments`
  - `task_attachments`

- `teams/index.js`
  - `teams`
  - `team_members`
  - `team_projects`

- `activity/index.js`
  - `activity_sessions`
  - `activity_screenshots`
  - `activity_app_logs`
  - `activity_url_logs`

## Composition

- `index.js`
  - Aggregates all domain schema arrays into `schemaEntities`
  - Builds `schemaByKey`
  - Defines `foreignKeyCollectionByField`
  - Exposes utility helpers (`generateUUID`, `now`)

- `rules.js`
  - Required-on-create rules
  - Business validation rules

## ERD Conformance Notes

- Field names are canonical `snake_case` to match the backend schema.
- API layer supports both `snake_case` and `camelCase` inputs for compatibility.
- Firestore stores FK references as IDs; FK existence is validated at API/service layer.
