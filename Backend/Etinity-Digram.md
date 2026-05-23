erDiagram

  MEMBERS {
    uuid id PK
    string first_name
    string last_name
    string work_email
    string personal_email
    string employee_id
    string ip_address
    string status
    timestamp date_added
    uuid created_by FK
    uuid updated_by FK
    timestamp updated_at
  }

  ROLES {
    uuid id PK
    string name
    text description
    timestamp created_at
    uuid created_by FK
    uuid updated_by FK
  }

  MEMBER_ROLES {
    uuid id PK
    uuid member_id FK
    uuid role_id FK
    timestamp assigned_at
    uuid assigned_by FK
  }

  MEMBER_ONBOARDING {
    uuid id PK
    uuid member_id FK
    uuid invite_id FK
    boolean created_account
    timestamp created_account_at
    boolean downloaded_app
    timestamp downloaded_app_at
    boolean tracked_time
    timestamp tracked_time_at
    timestamp last_reminder_sent_at
    uuid last_reminder_sent_by FK
    timestamp created_at
    uuid created_by FK
    uuid updated_by FK
    timestamp updated_at
  }

  INVITES {
    uuid id PK
    string email
    uuid role_id FK
    decimal pay_rate
    string currency
    string status
    timestamp sent_at
    timestamp accepted_at
    uuid created_by FK
    uuid updated_by FK
  }

  INVITE_PROJECTS {
    uuid id PK
    uuid invite_id FK
    uuid project_id FK
    uuid created_by FK
  }

  JOB_TITLES {
    uuid id PK
    string name
    string list_ranking
    timestamp created_at
    uuid created_by FK
    uuid updated_by FK
  }

  DEPARTMENTS {
    uuid id PK
    string name
    string list_ranking
    timestamp created_at
    uuid created_by FK
    uuid updated_by FK
  }

  JOB_TYPES {
    uuid id PK
    string name
    string list_ranking
    timestamp created_at
    uuid created_by FK
    uuid updated_by FK
  }

  TAX_TYPES {
    uuid id PK
    string name
    string list_ranking
    timestamp created_at
    uuid created_by FK
    uuid updated_by FK
  }

  EMPLOYMENT {
    uuid id PK
    uuid member_id FK
    uuid job_title_id FK
    uuid department_id FK
    uuid job_type_id FK
    uuid tax_type_id FK
    string work_address
    boolean mailing_address
    string employment_type
    string employed_through
    string workplace_model
    decimal pct_in_office
    decimal pct_remote
    string tax_info
    string account_code
    string currency
    date start_date
    date end_date
    string termination_reason
    text employment_comments
    uuid created_by FK
    uuid updated_by FK
    timestamp updated_at
  }

  CLIENTS {
    uuid id PK
    uuid member_id FK
    string name
    string status
    string street_address
    string city
    string state
    string zip
    string country
    string phone_number
    text email_addresses
    uuid created_by FK
    uuid updated_by FK
    timestamp created_at
    timestamp updated_at
  }

  CLIENT_BUDGETS {
    uuid id PK
    uuid client_id FK
    string type
    string based_on
    decimal cost
    decimal notify_at_pct
    string resets
    date start_date
    uuid created_by FK
    uuid updated_by FK
    timestamp created_at
    timestamp updated_at
  }

  CLIENT_INVOICING {
    uuid id PK
    uuid client_id FK
    boolean custom_for_client
    text notes
    int net_terms_days
    decimal tax_rate
    boolean auto_invoicing
    string auto_invoice_amount_based_on
    decimal auto_fixed_amount
    string auto_invoice_frequency
    int auto_invoice_delay_days
    int auto_invoice_reminder_days
    string auto_invoice_line_items
    boolean include_non_billable_time
    boolean include_expenses
    uuid created_by FK
    uuid updated_by FK
    timestamp created_at
    timestamp updated_at
  }

  CLIENT_PROJECTS {
    uuid id PK
    uuid client_id FK
    uuid project_id FK
    uuid assigned_by FK
    timestamp assigned_at
  }

  PROJECTS {
    uuid id PK
    string name
    boolean billable
    boolean disable_activity
    boolean allow_project_tracking
    boolean disable_idle_time
    uuid client_id FK
    text managers_notes
    text users_notes
    text viewers_notes
    string status
    timestamp created_at
    uuid created_by FK
    uuid updated_by FK
    timestamp updated_at
    uuid archived_by FK
    timestamp archived_at
  }

  PROJECT_MEMBERS {
    uuid id PK
    uuid project_id FK
    uuid member_id FK
    string project_role
    timestamp assigned_at
    uuid assigned_by FK
    uuid updated_by FK
  }

  PROJECT_BUDGETS {
    uuid id PK
    uuid project_id FK
    string type
    string based_on
    decimal cost
    boolean notify_project_members
    decimal notify_at_pct
    string who_to_notify
    boolean stop_timers_when_reached
    decimal stop_timers_at_pct
    string resets
    date start_date
    boolean include_non_billable_time
    timestamp created_at
    uuid created_by FK
    uuid updated_by FK
  }

  PROJECT_MEMBER_LIMITS {
    uuid id PK
    uuid project_id FK
    uuid member_id FK
    string type
    string based_on
    decimal cost
    string resets
    date start_date
    decimal notify_at_pct
    boolean notify_project_members
    timestamp created_at
    uuid created_by FK
    uuid updated_by FK
  }

  TASKS {
    uuid id PK
    uuid project_id FK
    string title
    text description
    string status
    string priority
    int order_index
    uuid assigned_to FK
    timestamp due_date
    timestamp created_at
    timestamp updated_at
    uuid created_by FK
    uuid updated_by FK
  }

  TASK_SUBTASKS {
    uuid id PK
    uuid task_id FK
    string title
    boolean completed
    int order_index
    timestamp created_at
    uuid created_by FK
    uuid updated_by FK
  }

  TASK_COMMENTS {
    uuid id PK
    uuid task_id FK
    text body
    timestamp created_at
    uuid created_by FK
    uuid updated_by FK
  }

  TASK_ATTACHMENTS {
    uuid id PK
    uuid task_id FK
    string file_url
    string file_name
    timestamp uploaded_at
    uuid uploaded_by FK
  }

  TEAMS {
    uuid id PK
    string name
    boolean schedule_weekly_report
    timestamp created_at
    uuid created_by FK
    uuid updated_by FK
  }

  TEAM_MEMBERS {
    uuid id PK
    uuid team_id FK
    uuid member_id FK
    boolean is_lead
    timestamp joined_at
    uuid assigned_by FK
    uuid updated_by FK
  }

  TEAM_PROJECTS {
    uuid id PK
    uuid team_id FK
    uuid project_id FK
    timestamp assigned_at
    uuid assigned_by FK
  }

  PAY_RATES {
    uuid id PK
    uuid member_id FK
    string type
    decimal rate
    string currency
    string pay_period
    boolean require_timesheet_approval
    date effective_date
    string status
    text note
    uuid created_by FK
    uuid updated_by FK
  }

  TIME_SETTINGS {
    uuid id PK
    uuid member_id FK
    boolean able_to_track_time
    string keep_idle_time
    string idle_timeout
    string modify_time
    boolean require_approval
    uuid updated_by FK
  }

  LIMITS {
    uuid id PK
    uuid member_id FK
    string limit_type
    decimal value
    uuid updated_by FK
  }

  MEMBER_RELATIONSHIPS {
    uuid id PK
    uuid parent_member_id FK
    uuid child_member_id FK
    string relationship_type
    timestamp created_at
    uuid created_by FK
  }

  MEMBER_TREE_CACHE {
    uuid id PK
    array ancestors
    array descendants
    uuid root_id FK
    int depth
    timestamp updated_at
  }

  MEMBERS ||--o{ MEMBER_ROLES : has
  ROLES ||--o{ MEMBER_ROLES : assigned_via
  MEMBERS ||--o| MEMBER_ONBOARDING : tracks
  INVITES ||--o{ MEMBER_ONBOARDING : tracks_invite_flow
  MEMBERS ||--o| CLIENTS : profiled_as
  CLIENTS ||--o| CLIENT_BUDGETS : has
  CLIENTS ||--o| CLIENT_INVOICING : has
  CLIENTS ||--o{ CLIENT_PROJECTS : linked_to
  PROJECTS ||--o{ CLIENT_PROJECTS : linked_to
  PROJECTS }o--o| CLIENTS : belongs_to
  INVITES ||--|| ROLES : given
  INVITES ||--o{ INVITE_PROJECTS : includes
  PROJECTS ||--o{ INVITE_PROJECTS : pre_assigned_via
  MEMBERS ||--o{ INVITES : created_by
  MEMBERS ||--o{ PROJECT_MEMBERS : assigned_to
  PROJECTS ||--o{ PROJECT_MEMBERS : has
  PROJECTS ||--o| PROJECT_BUDGETS : has
  PROJECTS ||--o{ PROJECT_MEMBER_LIMITS : has
  MEMBERS ||--o{ PROJECT_MEMBER_LIMITS : limited_in
  PROJECTS ||--o{ TASKS : contains
  MEMBERS ||--o{ TASKS : created_by
  MEMBERS ||--o{ TASKS : assigned_to
  TASKS ||--o{ TASK_COMMENTS : has
  MEMBERS ||--o{ TASK_COMMENTS : created_by
  TASKS ||--o{ TASK_SUBTASKS : contains
  MEMBERS ||--o{ TASK_SUBTASKS : created_by
  TASKS ||--o{ TASK_ATTACHMENTS : has
  MEMBERS ||--o{ TASK_ATTACHMENTS : uploaded_by
  MEMBERS ||--o{ TEAM_MEMBERS : belongs_to
  TEAMS ||--o{ TEAM_MEMBERS : contains
  TEAMS ||--o{ TEAM_PROJECTS : tracks
  PROJECTS ||--o{ TEAM_PROJECTS : tracked_by
  MEMBERS ||--o| EMPLOYMENT : has
  EMPLOYMENT }o--o| JOB_TITLES : references
  EMPLOYMENT }o--o| DEPARTMENTS : references
  EMPLOYMENT }o--o| JOB_TYPES : references
  EMPLOYMENT }o--o| TAX_TYPES : references
  MEMBERS ||--o{ PAY_RATES : has
  MEMBERS ||--o| TIME_SETTINGS : has
  MEMBERS ||--o| LIMITS : has
  MEMBERS ||--o{ TEAMS : created_by
  MEMBERS ||--o{ PROJECTS : created_by
  MEMBERS ||--o{ MEMBER_RELATIONSHIPS : parent_in
  MEMBERS ||--o{ MEMBER_RELATIONSHIPS : child_in
  MEMBER_RELATIONSHIPS ||--o| MEMBERS : created_by
  MEMBERS ||--o| MEMBER_TREE_CACHE : cached_tree
  MEMBER_TREE_CACHE }o--|| MEMBERS : root_of

## Add Client modal → entity fields

| Modal tab | Form field | Entity table.column | Notes |
|-----------|------------|---------------------|-------|
| General | Client member | CLIENTS.member_id | Required selector |
| General | Name | CLIENTS.name | Preview from member; saved on create |
| General | Address | CLIENTS.street_address, city, state, zip, country | Expandable sub-fields map 1:1 |
| Contact | Phone | CLIENTS.phone_number | Editable |
| Contact | Email | CLIENTS.email_addresses | Preview from member profile |
| Projects | Project list | CLIENT_PROJECTS.project_id | Many rows per client |
| Budget | Type, based on, cost, notify %, resets, start date | CLIENT_BUDGETS.* | Optional when type is none |
| Invoicing | Custom, notes, net terms, tax rate | CLIENT_INVOICING.* | When custom override enabled |
| Invoicing | Auto invoicing + amount basis, fixed amount, frequency, delay, reminder, line items, toggles | CLIENT_INVOICING.* | Includes auto_fixed_amount |
| (list) | Active / archived | CLIENTS.status | Not in modal; used on clients table |

## Activity tracking (sessions, screenshots, apps, URLs)

| Collection | Purpose |
|------------|---------|
| ACTIVITY_SESSIONS | Per-member timer session (`active` / `idle` / `stopped`), `active_seconds`, `idle_seconds` |
| ACTIVITY_SCREENSHOTS | Captured thumbnails while tracking (`member_id`, `session_id`, `image_data`, `app_name`) |
| ACTIVITY_APP_LOGS | App/tab usage segments while active |
| ACTIVITY_URL_LOGS | URL visits while active |

**Member presence:** `members.tracking_status` = `online` (logged in), `active` (timer running), `idle` (paused), `offline` (signed out). Stale after 120s without `last_presence_at` update.