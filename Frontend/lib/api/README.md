# Frontend API layer

Base URL: `NEXT_PUBLIC_API_URL` (default `http://localhost:5712`). All browser calls use `apiFetch` / `fetchJsonWithRetry` with Firebase Bearer auth unless `requireAuth: false`.

## Page → backend routes

| Area | Page IDs | API module | Backend routes |
|------|----------|------------|----------------|
| Auth | `auth` | `members`, auth libs | `/api/auth/verify`, invite register (public) |
| People | `people-members`, `people-teams`, member tree | `members`, `teams`, `member-tree`, `member-onboarding` | Schema + dedicated member/team routes |
| Projects | `pm-overview` | `project-overview` | `GET /api/projects/overview`, `GET /api/projects/overview/panels` (lean + lazy) |
| Projects | `pm-projects`, `pm-tasks`, `pm-clients` | `projects`, `tasks`, `clients`, `project-form`, `teams` | `/api/projects`, `/api/tasks`, `/api/clients/enriched`, compat |
| Activity | `activity-screenshots`, `activity-apps`, `activity-urls` | `activity` | `/api/activity/*` (auth required) |
| Timesheets | `timesheets-view`, `timesheets-approvals` | `timesheets` | `/api/time-entries`, `/api/timesheets` (schema CRUD) |
| Dashboard | `command-center`, `general` | `members` (+ activity widget) | Members list; screenshots via activity feed |
| Profile | `profile` | auth profile APIs | `/api/auth/*`, profile patch routes |
| Invite | public invite page | `members` | Public invite resolve/register (`requireAuth: false`) |
| Reports / Financial / Settings policy | many `reports-*`, `financial-*`, `settings-*` | Mostly demo constants | No dedicated report/expense APIs yet — UI placeholders |

## Adding a new wired page

1. Add functions in `lib/api/<feature>.ts` using `apiFetch` or `fetchJsonWithRetry`.
2. Export from `lib/api/index.ts` if shared across features.
3. Load data in the page component with `useEffect` + abort signal; map IDs to labels via `getMembers` / `getProjects` when needed.
4. Confirm the entity exists in `Backend/src/modules/schema/catalog/`.
