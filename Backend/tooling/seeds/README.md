# Variant test data (manual seed only)

Firestore seed data for exercising the Desktop app:

- **People** — `Frontend/components/people` (members, teams, member tree, invites, onboarding)
- **Profile** — member manage / employment data
- **Projects** — `Frontend/components/projects` (clients, projects, tasks)

This folder is **not** loaded by the API server. Nothing runs on `npm run dev` unless you execute the script yourself.

## Prerequisites

1. Firebase Admin configured in `Backend/` (`firebase-admin.local.json` or env vars).
2. Backend `.env` present (same as API).

## Commands

From `Backend/`:

```bash
# Preview counts (no writes)
npm run seed:variants -- --dry-run

# Write all variant documents
npm run seed:variants

# Remove all seed-tagged docs (v1 + v2 + v3), then write fresh data
npm run seed:variants -- --clear

# Delete only (no re-seed)
npm run seed:variants -- --clear-only

# Skip member_tree_cache rebuild (faster)
npm run seed:variants -- --skip-tree-cache
```

## What gets created (seed v3 — capped & realistic)

| Constraint | Value |
|------------|--------|
| **Max per collection** | **10** documents (enforced at build time) |
| **Total documents** | **~250** (down from ~1,400 in v2) |

| Area | Highlights |
|------|------------|
| **Members (10)** | Owner, Product Owner, Engineering Manager, FE/BE/QA/UX ICs, client stakeholder, viewer, intern — realistic titles, phones, employment |
| **Projects (10)** | Varied budgets (Atlas high headroom, Summit/Nova near cap), active + archived, long/short names and manager notes |
| **Tasks (10)** | Professional titles & descriptions; all statuses (`todo` → `done`) and priorities; mixed due dates (overdue & upcoming) |
| **Clients (10)** | Named companies across industries; active + archived |
| **Teams (10)** | Platform, Frontend, Backend, Mobile, Design, QA, DevOps, Data, Client Ops, Security |
| **Related rows** | ≤10 each for subtasks, comments, attachments, invites, budgets, team/project links, etc. |

Every row includes `_seedTag: "vt-variant-test-v1"` and `_seedVersion: 3`. IDs are **deterministic** (same every run) so `--clear` then re-seed is safe.

### Sorting / overview testing

Project budgets are sized so the overview **Best Budget → Progress → Health** sort has clear separation:

- **Best budget headroom:** Atlas Fleet, Horizon Replatform, Mobile Payments SDK
- **At risk / tight budget:** Summit Portal, Nova HIPAA
- **Task progress variance:** spread across projects via the 10 task rows

## What is NOT seeded

- `User_profiles` / Firebase Auth users (use your real login or pre-provision separately)
- `activity_*` sessions (runtime only)
- `timesheets` / `time_entries` (no backend routes yet)
- `pending_auth_members` (use Add Members UI to test)

## Linking your login to a member row

After seeding, pick a member (e.g. Owner) in Firestore `members` and set `firebase_uid` to your Firebase Auth UID, or use the app’s normal verify flow which creates/links a member on first sign-in.

## Layout

```
tooling/seeds/
  README.md                 ← this file
  seed-variant-data.mjs     ← entrypoint (`npm run seed:variants`)
  lib/
    stable-id.mjs           ← deterministic UUIDs + SEED_TAG
    firestore.mjs           ← Admin SDK connection
    batch-write.mjs         ← batched set/delete
  variant-catalog/
    build-catalog.mjs       ← all variant record builders (v3)
```

## Customizing

Edit `variant-catalog/build-catalog.mjs`. The `MAX` constant (default `10`) caps every collection. Re-run with `--clear` to replace prior tagged data.
