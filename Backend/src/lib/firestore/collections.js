/**
 * Canonical top-level Firestore collection names.
 * Never write these as subcollections under members/{id}/… — use only db.collection(NAME).
 */
export const COLLECTIONS = Object.freeze({
  members: "members",
  memberPresence: "member_presence",
  memberAuthIndex: "member_auth_index",
  memberRoles: "member_roles",
  memberOnboarding: "member_onboarding",
  memberRelationships: "member_relationships",
  memberTreeCache: "member_tree_cache",
  employment: "employment",
  payRates: "pay_rates",
  timeSettings: "time_settings",
  limits: "limits",
  roles: "roles",
  systemMeta: "system_meta",
  membersFieldData: "members_field_data",
  jobTitles: "job_titles",
  departments: "departments",
  jobTypes: "job_types",
  taxTypes: "tax_types",
});

/** Subcollections that must NOT exist under members/{memberId}. */
export const INVALID_MEMBER_SUBCOLLECTIONS = Object.freeze([
  COLLECTIONS.employment,
  COLLECTIONS.payRates,
  COLLECTIONS.timeSettings,
  COLLECTIONS.limits,
  COLLECTIONS.memberOnboarding,
  COLLECTIONS.memberRoles,
  COLLECTIONS.memberRelationships,
  COLLECTIONS.memberTreeCache,
  COLLECTIONS.members,
  COLLECTIONS.systemMeta,
  COLLECTIONS.memberPresence,
]);

/**
 * @param {import("firebase-admin/firestore").Firestore} db
 * @param {keyof typeof COLLECTIONS} key
 */
export function topCollection(db, key) {
  return db.collection(COLLECTIONS[key]);
}
