import { FieldValue } from "firebase-admin/firestore";

/**
 * Live presence / bootstrap flags — separate from core `members` profile row.
 * Doc id = member_id (one row per member).
 */

/**
 * @param {import("firebase-admin/firestore").Firestore} db
 * @param {string} memberId
 */
export async function getMemberPresence(db, memberId) {
  const snap = await db.collection("member_presence").doc(memberId).get();
  return snap.exists ? snap.data() || {} : null;
}

/**
 * @param {import("firebase-admin/firestore").Firestore} db
 * @param {string} memberId
 * @param {Record<string, unknown>} patch
 * @param {string} [updatedBy]
 */
export async function upsertMemberPresence(db, memberId, patch, updatedBy = "system") {
  const ref = db.collection("member_presence").doc(memberId);
  const existing = await ref.get();
  const now = new Date();
  const base = existing.exists ? existing.data() || {} : { id: memberId, member_id: memberId };
  await ref.set({
    ...base,
    ...patch,
    id: memberId,
    member_id: memberId,
    updated_at: now,
    updated_by: updatedBy,
  });
}

/**
 * Merge `member_presence` onto a members document for API responses (legacy fields on `members` still read as fallback).
 *
 * @param {import("firebase-admin/firestore").Firestore} db
 * @param {string} memberId
 * @param {Record<string, unknown>} memberData
 */
export async function enrichMemberWithPresence(db, memberId, memberData) {
  const presence = await getMemberPresence(db, memberId);
  if (!presence) return { ...memberData };
  return {
    ...memberData,
    tracking_status:
      typeof presence.tracking_status === "string"
        ? presence.tracking_status
        : memberData.tracking_status,
    last_presence_at: presence.last_presence_at ?? memberData.last_presence_at,
    profile_linked_records_at:
      presence.profile_linked_records_at ?? memberData.profile_linked_records_at,
  };
}

/**
 * Copy legacy presence fields from `members` into `member_presence` once, then strip from `members`.
 *
 * @param {import("firebase-admin/firestore").Firestore} db
 * @param {string} memberId
 */
/**
 * @param {import("firebase-admin/firestore").Firestore} db
 * @param {Array<{ id: string } & Record<string, unknown>>} members
 */
export async function enrichMembersWithPresenceBatch(db, members) {
  if (!members.length) return members;
  const refs = members.map((m) => db.collection("member_presence").doc(m.id));
  const snaps = await db.getAll(...refs);
  const byId = new Map(snaps.filter((s) => s.exists).map((s) => [s.id, s.data() || {}]));
  return members.map((m) => {
    const p = byId.get(m.id);
    if (!p) return m;
    return {
      ...m,
      tracking_status:
        typeof p.tracking_status === "string" ? p.tracking_status : m.tracking_status,
      last_presence_at: p.last_presence_at ?? m.last_presence_at,
      profile_linked_records_at: p.profile_linked_records_at ?? m.profile_linked_records_at,
    };
  });
}

export async function migrateLegacyPresenceOffMember(db, memberId) {
  const memberRef = db.collection("members").doc(memberId);
  const memberSnap = await memberRef.get();
  if (!memberSnap.exists) return;
  const data = memberSnap.data() || {};
  const hasLegacy =
    data.tracking_status != null ||
    data.last_presence_at != null ||
    data.profile_linked_records_at != null;
  if (!hasLegacy) return;

  await upsertMemberPresence(
    db,
    memberId,
    {
      tracking_status: typeof data.tracking_status === "string" ? data.tracking_status : "offline",
      last_presence_at: data.last_presence_at ?? null,
      profile_linked_records_at: data.profile_linked_records_at ?? null,
    },
    "presence-migrate",
  );

  await memberRef.update({
    tracking_status: FieldValue.delete(),
    last_presence_at: FieldValue.delete(),
    profile_linked_records_at: FieldValue.delete(),
  });
}
