# Backend directory structure

This document describes each top-level folder and the main files under `src/`. Paths are relative to `Backend/`.

## Root

| Path | Purpose |
|------|---------|
| `index.js` | Application entry: loads `.env`, initializes Firebase, runs `ensureOrganizationEntities()` on startup, creates the HTTP server, handles graceful shutdown. |
| `server.js` | Thin export of `createServer()` for tests or alternate entry points. |
| `package.json` | Dependencies and npm scripts (`dev`, `start`, `sync:firebase-web`, `fix:*`, `seed:variants`). |
| `firebase.json` | Firebase project config (deploy rules/indexes if used). |
| `firestore.indexes.json` | Composite indexes required by queries. |
| `.env` / `.env.example` | Runtime secrets and Firebase web config (gitignored: `.env`, `firebase-admin.local.json`, `firebase-web.local.json`). |

## `docs/`

Human-readable documentation (not loaded at runtime).

| File | Contents |
|------|----------|
| `DIRECTORY-STRUCTURE.md` | This file. |
| `entity-diagram.md` | Full Firestore entity diagram, bootstrap policies, and API route map. |
| `firebase-new-project.md` | Step-by-step Firebase project + Admin SDK setup. |
| `firestore-setup.md` | Firestore indexes and local emulator notes. |

## `tooling/`

**Not loaded by the HTTP server.** See [tooling/README.md](../tooling/README.md).

| Path | Purpose |
|------|---------|
| `tooling/maintenance/` | Format, syntax scan, role reconcile/set (was `fixing/`) |
| `tooling/seeds/` | Variant UI test fixtures (was `test-data/`) |
| `tooling/ops/` | `sync-firebase-web-config.mjs` (`npm run sync:firebase-web`) |

Legacy pointers: `fixing/README.md`, `test-data/README.md` redirect here.

## `src/app/`

| File | Purpose |
|------|---------|
| `handle-request.js` | Central router: CORS, `/health`, dispatches `/api/auth/*`, member invites, schema CRUD, compat layer, activity, projects, clients, etc. |

## `src/bootstrap/`

Organization-wide Firestore initialization (runs once per server start, idempotent).

| File | Purpose |
|------|---------|
| `entity-bootstrap-manifest.js` | Registry of all diagram collections and bootstrap policy (`org_seed`, `member_ensure`, `auth_flow`, `runtime`, `on_demand`). |
| `entity-bootstrap.js` | `ensureOrganizationEntities()` — roles, lookups, field options, member relationships migration, legacy ID normalization. `ensureEntityDiagramForAuthUser()` for per-user diagram on verify. |

## `src/config/`

| File | Purpose |
|------|---------|
| `firebase.js` | Firebase Admin singleton (`getDb`, `getAuthAdmin`), web config for `/api/auth/firebase-config`. |
| `activity.js` | Feature flags: screenshots off by default; desktop agent / task capture behind env vars. |

## `src/core/`

| File | Purpose |
|------|---------|
| `create-server.js` | Node `http.Server` wrapper with request logging and error handling. |
| `logger.js` | Structured startup, request, and error logging. |

## `src/http/`

Shared HTTP utilities (formerly `src/shared/http/`).

| File | Purpose |
|------|---------|
| `cors.js` | CORS headers and preflight handling. |
| `read-json-body.js` | Parses JSON request bodies with size limits. |
| `response.js` | `sendJson()` and consistent error responses. |

## `src/lib/`

Cross-cutting libraries with no HTTP routes.

| Path | Purpose |
|------|---------|
| `lib/firestore/collections.js` | Canonical Firestore collection names and guards against invalid `members/{id}/…` subcollections. |

## `src/modules/`

Feature modules follow a common pattern:

- **`routes.js`** (or **`routes/*.routes.js`**) — HTTP handlers for that domain.
- **`services/`** — Business logic, Firestore reads/writes (no HTTP).
- **`form-config.js`** — Static form metadata for the frontend (where applicable).

### `modules/activity/`

Timer sessions (`activity_sessions` = SSOT for tracking status), activity feed, desktop-agent ingest. Screenshots ingest disabled unless env flags are set.

| File | Purpose |
|------|---------|
| `routes.js` | `/api/activity/*` — session, feed, events, agent |
| `activity-session-status.js` | Open-session index + `trackingStatus` for members list |
| `activity-scope.js` | Feed scope and scoped Firestore queries |
| `activity-alerts.js` | Activity-related alerts |

### `modules/auth/`

Firebase config endpoint, token verify, profile sync, member bootstrap on verify (no presence API).

| File | Purpose |
|------|---------|
| `routes.js` | `/api/auth/*` handlers. |
| `profile-sync.js`, `profile-settings.js`, `profile-avatar.js` | `User_profiles` collection helpers. |

### `modules/clients/`

Client CRUD, budget, invoicing, enriched list.

| Path | Purpose |
|------|---------|
| `routes.js` | `/api/clients/*` |
| `services/client-service.js` | Create/update/list clients and related rows. |
| `services/budget-logic.js` | Budget validation and persistence. |
| `services/invoicing-logic.js` | Invoicing rules. |
| `services/form-config.js` | Client modal field definitions. |

### `modules/compat/`

Legacy/compatibility API surface used by the existing frontend (members list, teams, projects, etc.).

### `modules/member-onboarding/`

Onboarding checklist routes for new members.

### `modules/member-relationships/`

Org chart / reporting relationships.

| File | Purpose |
|------|---------|
| `service.js` | Relationship CRUD and tree cache updates. |
| `migrate.js` | One-time or empty-collection initialization. |
| `routes.js` | HTTP routes for relationship management. |

### `modules/members/`

Core member domain: invites, deduplication, profile, entity bootstrap per member.

| Path | Purpose |
|------|---------|
| `routes/member-invites.routes.js` | Invite register/redeem/pre-provision APIs. |
| `services/ensure-member-from-auth.js` | Creates or finds `members` row from Firebase user (auth index). |
| `services/ensure-member-linked-records.js` | Full diagram bootstrap on auth verify. |
| `services/member-entity-bootstrap.js` | Employment, limits, pay_rates, time_settings, onboarding seeds. |
| `services/member-profile.service.js` | Manage-modal profile load/save/delete. |
| `services/member-dedupe.js` | Merge duplicate `members` for same `firebase_uid`. |
| `services/member-dedupe-helpers.js` | Dedupe helper for employment, limits, etc. |
| `services/relation-sync.js` | Roles, project members, invite project sync. |
| `services/normalize-member-doc-ids.js` | Legacy document ID migration. |
| `services/eligibility.js` | Email eligibility for invites. |

### `modules/projects/`

Project list, form config, enriched project APIs.

| File | Purpose |
|------|---------|
| `routes.js` | `/api/projects/*` |
| `form-config.js` | Project modal field definitions. |

### `modules/schema/`

Generic schema CRUD and catalog definitions for dynamic UI.

| Path | Purpose |
|------|---------|
| `routes.js` | `/api/schema/*` |
| `services/schema-crud.service.js` | Firestore CRUD with normalization. |
| `catalog/` | Per-entity field rules (`members`, `tasks`, `clients`, `teams`, …). |

## Conventions

1. **Top-level Firestore collections** — Member-linked rows (`employment`, `limits`, …) live in root collections with `member_id`, not as subcollections under `members/{id}`.
2. **Imports** — Use `../../http/…` from `modules/<feature>/routes.js`; use `../../../http/…` from `modules/<feature>/routes/*.js` or `services/*.js` when needed.
3. **Bootstrap** — Org seeds in `src/bootstrap/`; per-member seeds in `members/services/member-entity-bootstrap.js`, triggered from auth verify via `ensure-member-linked-records.js`.
