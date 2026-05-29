import { ensureEntityDiagramForAuthUser, ensureOrganizationEntities } from "../../../bootstrap/entity-bootstrap.js";
import { dedupeMembersForFirebaseUid } from "./member-dedupe.js";
import { ensureMemberRowForUserRecord } from "./ensure-member-from-auth.js";
import {
  getMemberPresence,
  migrateLegacyPresenceOffMember,
  upsertMemberPresence,
} from "./member-presence.service.js";
import { alignMemberRoleTables } from "./relation-sync.js";

/**
 * Ensures the full entity diagram for an authenticated user:
 * org-wide seeds + member profile rows. One Firebase uid → one members row.
 *
 * @param {import("firebase-admin/firestore").Firestore} db
 * @param {import("firebase-admin/auth").UserRecord} userRecord
 * @returns {Promise<{memberId: string | null, created: string[], skipped?: string, deduped?: string[]}>}
 */
export async function ensureMemberLinkedRecordsForUserRecord(db, userRecord) {
  const uid = userRecord.uid;

  if (uid) {
    const indexSnap = await db.collection("member_auth_index").doc(uid).get();
    if (indexSnap.exists) {
      const memberId =
        typeof indexSnap.data()?.member_id === "string" ? indexSnap.data().member_id : null;
      if (memberId) {
        const memberDoc = await db.collection("members").doc(memberId).get();
        if (!memberDoc.exists) {
          await db.collection("member_auth_index").doc(uid).delete();
        } else {
          const presence = await getMemberPresence(db, memberId);
          if (presence?.profile_linked_records_at) {
            return { memberId, created: [], skipped: "already_bootstrapped" };
          }
        }
      }
    }
  }

  const dedupeFirst = await dedupeMembersForFirebaseUid(db, uid);

  const ensuredMember = await ensureMemberRowForUserRecord(db, userRecord);
  const dedupeAfter = await dedupeMembersForFirebaseUid(db, uid);

  let memberId = dedupeAfter.canonicalId ?? dedupeFirst.canonicalId ?? ensuredMember.memberId;
  let memberData = null;

  if (memberId) {
    const memberRef = await db.collection("members").doc(memberId).get();
    if (memberRef.exists) memberData = memberRef.data() || {};
  }

  if (!memberId) {
    await ensureOrganizationEntities(db, uid || "auth-auto-init");
    return {
      memberId: null,
      created: [],
      skipped: ensuredMember.skipped || "member_not_found",
      deduped: [...dedupeFirst.removed, ...dedupeAfter.removed],
    };
  }

  const presenceBefore = await getMemberPresence(db, memberId);
  let bootstrapClaimed = false;
  if (!presenceBefore?.profile_linked_records_at) {
    await upsertMemberPresence(
      db,
      memberId,
      { profile_linked_records_at: new Date() },
      "auth-bootstrap",
    );
    bootstrapClaimed = true;
  }

  await migrateLegacyPresenceOffMember(db, memberId);

  const { org, member } = await ensureEntityDiagramForAuthUser(db, userRecord, {
    memberId,
    memberData: memberData || {},
  });

  const created = [...org.created, ...member.created];
  const removed = [...new Set([...dedupeFirst.removed, ...dedupeAfter.removed])];

  if (!bootstrapClaimed && presenceBefore?.profile_linked_records_at && created.length === 0) {
    await alignMemberRoleTables(db, memberId, userRecord.uid || "auth-bootstrap");
    return { memberId, created, skipped: "already_bootstrapped", deduped: removed };
  }

  await alignMemberRoleTables(db, memberId, userRecord.uid || "auth-bootstrap");

  return { memberId, created, deduped: removed };
}
