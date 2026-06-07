# Migration: remove `member_presence`

## Summary

Tracking and online status now come only from **`activity_sessions`** (open session + `status` + `updated_at`).

## Code changes (done in repo)

- Removed `POST /api/auth/presence`
- Removed `member-presence.service.js`
- Members list enriches via `activity-session-status.js`
- Bootstrap flag `profile_linked_records_at` stored on **`members`** (not `member_presence`)

## Firestore cleanup (manual, when ready)

1. **Optional delete collection** `member_presence` in Firebase Console (after deploy + verify).
2. Remove composite indexes that only served `member_presence` (if any).
3. Legacy fields on `members` (`tracking_status`, `last_presence_at`) may remain on old rows but are **ignored** for live status; safe to delete in a later data cleanup.

## Verify

- Start timer → member shows **active** on Members page.
- Idle timer → **idle**.
- Stop timer → **offline**.
- No writes to `member_presence` in Firebase Usage after a dev session.
