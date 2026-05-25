import crypto from "node:crypto";
import { initializeMemberRelationships } from "../modules/member-relationships/migrate.js";
import { ensureMemberScopedEntities } from "../modules/members/services/member-entity-bootstrap.js";
import { normalizeLegacyMemberDocumentIds } from "../modules/members/services/normalize-member-doc-ids.js";
import { ensureDefaultRoles } from "../modules/members/services/relation-sync.js";
import {
  ENTITY_BOOTSTRAP_META_DOC,
  ENTITY_BOOTSTRAP_VERSION,
  ORG_FIELD_OPTION_SEEDS,
  ORG_LOOKUP_SEEDS,
} from "./entity-bootstrap-manifest.js";

/**
 * @param {import("firebase-admin/firestore").Firestore} db
 * @param {string} collection
 * @param {string[]} names
 * @param {string} actor
 */
async function seedLookupTableIfEmpty(db, collection, names, actor) {
  const snap = await db.collection(collection).limit(1).get();
  if (!snap.empty) return [];

  const created = [];
  const now = new Date();
  for (let i = 0; i < names.length; i++) {
    const id = crypto.randomUUID();
    await db.collection(collection).doc(id).set({
      id,
      name: names[i],
      list_ranking: String(i),
      created_at: now,
      created_by: actor,
      updated_by: actor,
    });
    created.push(collection);
  }
  return created;
}

/**
 * @param {import("firebase-admin/firestore").Firestore} db
 * @param {string} type
 * @param {string[]} labels
 */
async function seedOrgFieldOptionsIfEmpty(db, type, labels) {
  const snap = await db.collection("members_field_data").where("type", "==", type).limit(1).get();
  if (!snap.empty) return [];

  const created = [];
  const now = new Date();
  for (let i = 0; i < labels.length; i++) {
    const ref = db.collection("members_field_data").doc();
    await ref.set({
      type,
      recordType: type,
      label: labels[i],
      position: i,
      created_at: now,
    });
    created.push(`members_field_data:${type}`);
  }
  return created;
}

/**
 * Organization-wide bootstrap: roles, employment lookups, org field options,
 * relationship tree init, legacy ID migration marker, system_meta.
 *
 * @param {import("firebase-admin/firestore").Firestore} db
 * @param {string} [actor]
 * @returns {Promise<{ created: string[], skipped?: string }>}
 */
export async function ensureOrganizationEntities(db, actor = "system") {
  const created = [];

  await ensureDefaultRoles(db);
  created.push("roles");

  for (const [collection, names] of Object.entries(ORG_LOOKUP_SEEDS)) {
    const seeded = await seedLookupTableIfEmpty(db, collection, names, actor);
    created.push(...seeded);
  }

  for (const [type, labels] of Object.entries(ORG_FIELD_OPTION_SEEDS)) {
    const seeded = await seedOrgFieldOptionsIfEmpty(db, type, labels);
    created.push(...seeded);
  }

  try {
    const rel = await initializeMemberRelationships();
    if (rel.relationshipsCreated > 0) {
      created.push("member_relationships");
    }
  } catch (err) {
    console.warn("[entity-bootstrap] member relationships init failed:", err instanceof Error ? err.message : err);
  }

  try {
    const migration = await normalizeLegacyMemberDocumentIds(db);
    if (migration.migrated > 0) created.push("system_meta:member_document_ids");
  } catch (err) {
    console.warn("[entity-bootstrap] member id normalization failed:", err instanceof Error ? err.message : err);
  }

  await db.doc(ENTITY_BOOTSTRAP_META_DOC).set(
    {
      complete: true,
      version: ENTITY_BOOTSTRAP_VERSION,
      updated_at: new Date(),
      updated_by: actor,
    },
    { merge: true },
  );
  created.push("system_meta:entity_bootstrap");

  const unique = [...new Set(created)];
  return { created: unique };
}

/**
 * Full diagram bootstrap for an authenticated user: org layer + member profile layer.
 *
 * @param {import("firebase-admin/firestore").Firestore} db
 * @param {import("firebase-admin/auth").UserRecord} userRecord
 * @param {{ memberId: string, memberData?: Record<string, unknown> }} memberCtx
 * @returns {Promise<{ org: { created: string[] }, member: { created: string[] } }>}
 */
export async function ensureEntityDiagramForAuthUser(db, userRecord, memberCtx) {
  const actor = userRecord.uid || "auth-auto-init";
  const org = await ensureOrganizationEntities(db, actor);
  const member = await ensureMemberScopedEntities(db, {
    memberId: memberCtx.memberId,
    memberData: memberCtx.memberData || {},
    actor,
    skipOnboardingForOwner: true,
  });
  return { org, member };
}
