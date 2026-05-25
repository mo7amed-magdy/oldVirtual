# Variant test data (manual seed only)

Firestore seed data for exercising the Desktop app:

- **People** — `components/Desktop-APP/people` (members, teams, member tree, invites, onboarding)
- **Profile** — `components/Desktop-APP/profile` (employment, pay, limits, time settings via member manage)
- **Projects** — `components/Desktop-APP/Projects` (clients, projects, tasks)

This folder is **not** loaded by the API server. Nothing runs on `npm run dev` unless you execute the script yourself.

## Prerequisites

1. Firebase Admin configured in `Backend/` (`firebase-admin.local.json` or env vars).
2. Backend `.env` present (same as API).

## Commands

From `Backend/`:

```bash
# Preview counts (no writes)
node --env-file-if-exists=.env test-data/seed-variant-data.mjs --dry-run

# Write all variant documents
node --env-file-if-exists=.env test-data/seed-variant-data.mjs

# Remove all seed-tagged docs (v1 + v2), then write fresh data
node --env-file-if-exists=.env test-data/seed-variant-data.mjs --clear

# Delete only (no re-seed)
node --env-file-if-exists=.env test-data/seed-variant-data.mjs --clear-only

# Skip member_tree_cache rebuild (faster)
node --env-file-if-exists=.env test-data/seed-variant-data.mjs --skip-tree-cache
```

## What gets created (seed v2 — expanded)

| Area | Highlights |
|------|------------|
| **Members (44)** | 5-level org tree: Owner → SuperAdmin → Admin → regional managers → squad leads → ICs → interns; contractors, viewers, clients (incl. **unlinked** client member) |
| **Presence** | `online`, `idle`, `offline` on `member_presence` |
| **Profile rows** | `employment`, `pay_rates`, `time_settings`, `limits` (weekly + daily) per member |
| **Onboarding (28)** | Mixed checklist completion states |
| **Tree (46 edges)** | Deep branches with shared `projects` on some relationships; `member_tree_cache` rebuilt after seed |
| **Teams (15)** | Platform, Frontend, Backend, Mobile, DevOps, Security, Data, Support, Sales Eng, Growth, etc. (57 memberships, 39 team–project links) |
| **Clients (10)** | Budgets + invoicing; 21 client–project links |
| **Projects (26)** | 20 active + 6 archived; 103 project members; budgets & per-member limits |
| **Tasks (226+)** | Dense boards on `alpha` / `theta`; all statuses/priorities; 291 subtasks, 83 comments, 55 attachments |
| **Invites (8)** | pending, expired, accepted, open-link, bulk-style rows |

**~1,400 documents** total. Every row includes `_seedTag: "vt-variant-test-v1"` and `_seedVersion: 2`. IDs are **deterministic** (same every run) so `--clear` then re-seed is safe.

## What is NOT seeded

- `User_profiles` / Firebase Auth users (use your real login or pre-provision separately)
- `activity_*` sessions (runtime only)
- `timesheets` / `time_entries` (no backend routes yet)
- `pending_auth_members` (use Add Members UI to test)

## Linking your login to a member row

After seeding, pick a member (e.g. Owner) in Firestore `members` and set `firebase_uid` to your Firebase Auth UID, or use the app’s normal verify flow which creates/links a member on first sign-in.

## Layout

```
test-data/
  README.md                 ← this file
  seed-variant-data.mjs     ← entrypoint (run with node)
  lib/
    stable-id.mjs           ← deterministic UUIDs + SEED_TAG
    firestore.mjs           ← Admin SDK connection
    batch-write.mjs         ← batched set/delete
  variant-catalog/
    build-catalog.mjs       ← all variant record builders
```

## Customizing

Edit `variant-catalog/build-catalog.mjs` to add scenarios (e.g. more archived clients, extra tasks per status). Re-run the seed script; use `--clear` first to avoid duplicates (IDs are stable, so merge overwrites are also fine).
