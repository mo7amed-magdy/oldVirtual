# Components

Feature UI and app shell for the Virtual Tracker dashboard (client-side routing via `app/page.tsx` + `components/app/`).

## Layout

| Folder | Purpose |
|--------|---------|
| **`layout/`** | Sidebar, topbar, nav config, page search, toast hosts |
| **`providers/`** | `AuthProvider`, `ThemeProvider` |
| **`app/`** | Lazy route chunks (`routes/chunks/*`), prefetch, `PageContent` |
| **`ui/`** | shadcn/Radix primitives (do not feature-code here) |

## Features (domain)

| Folder | Pages / areas |
|--------|----------------|
| **`dashboard/`** | General dashboard, command center, widgets |
| **`people/`** | Members, teams, invites — use `@/components/people` barrel |
| **`projects/`** | Overview, projects, tasks, clients, time-off — use `@/components/projects` barrel |
| **`activity/`** | Screenshots, apps, URLs |
| **`timesheets/`** | View/edit, approvals |
| **`reports/`** | Standard reports hub |
| **`financial/`** | Payroll, invoices, expenses |
| **`settings/`** | Org, policy, billing, integrations, … |
| **`profile/`** | User profile |
| **`auth/`** | Login UI (`auth/ui/`), registration gate, presence |

## Import conventions

- **Shell:** `@/components/layout`, `@/components/providers`
- **Features:** prefer barrels (`@/components/people`, `@/components/projects`) for cross-feature imports
- **Primitives:** `@/components/ui/*`
- **Data:** `@/lib/api/*`, `@/hooks/*`, `@/constants/*`, `@/types/*`
- Use **kebab-case** folder names (required for Linux production builds)

## Adding a new sidebar page

1. Add nav id in `layout/nav-sections.ts`
2. Map `pageId` → chunk in `app/routes/resolve-chunk.ts`
3. Render in the matching `app/routes/chunks/*-chunk.tsx`
4. Add skeleton branch in `app/routes/chunk-fallbacks.tsx` if needed
