import crypto from "node:crypto";
import { ensureMemberRowForUserRecord } from "./ensure-member-from-auth.js";

function normalizeRole(value) {
  if (typeof value !== "string") return "";
  return value.trim().toLowerCase().replace(/\s+/g, "");
}

function isOwnerRole(value) {
  return normalizeRole(value) === "owner";
}

async function findMemberByFirebaseUid(db, uid) {
  const byUid = await db.collection("members").where("firebase_uid", "==", uid).limit(1).get();
  if (byUid.empty) return null;
  const d = byUid.docs[0];
  return { id: d.id, data: d.data() || {} };
}

async function ensureSingleByMemberId(db, collection, memberId, buildPayload) {
  const existing = await db.collection(collection).where("member_id", "==", memberId).limit(1).get();
  if (!existing.empty) return { created: false, id: existing.docs[0].id };
  const id = crypto.randomUUID();
  await db.collection(collection).doc(id).set({ id, member_id: memberId, ...buildPayload() });
  return { created: true, id };
}

/**
 * Ensures member-related tables exist for an authenticated user.
 * Idempotent and safe to run on every auth verify/presence call.
 *
 * @param {import("firebase-admin/firestore").Firestore} db
 * @param {import("firebase-admin/auth").UserRecord} userRecord
 * @returns {Promise<{memberId: string | null, created: string[], skipped?: string}>}
 */
export async function ensureMemberLinkedRecordsForUserRecord(db, userRecord) {
  const ensuredMember = await ensureMemberRowForUserRecord(db, userRecord);
  const memberRef = ensuredMember.memberId
    ? await db.collection("members").doc(ensuredMember.memberId).get()
    : null;

  let memberId = memberRef?.exists ? memberRef.id : null;
  let memberData = memberRef?.exists ? memberRef.data() || {} : null;

  if (!memberId) {
    const found = await findMemberByFirebaseUid(db, userRecord.uid);
    if (!found) return { memberId: null, created: [], skipped: ensuredMember.skipped || "member_not_found" };
    memberId = found.id;
    memberData = found.data;
  }

  const created = [];
  const actor = userRecord.uid || "auth-auto-init";
  const now = () => new Date();

  const onboardingAllowed = !isOwnerRole(memberData?.role);
  if (onboardingAllowed) {
    const onboarding = await ensureSingleByMemberId(db, "member_onboarding", memberId, () => ({
      invite_id: null,
      created_account: true,
      created_account_at: now(),
      downloaded_app: false,
      downloaded_app_at: null,
      tracked_time: false,
      tracked_time_at: null,
      last_reminder_sent_at: null,
      last_reminder_sent_by: "",
      created_at: now(),
      created_by: actor,
      updated_by: actor,
      updated_at: now(),
    }));
    if (onboarding.created) created.push("member_onboarding");
  }

  const employment = await ensureSingleByMemberId(db, "employment", memberId, () => ({
    job_title_id: "",
    department_id: "",
    job_type_id: "",
    tax_type_id: "",
    work_address: "",
    mailing_address: false,
    employment_type: "",
    employed_through: "",
    workplace_model: "",
    pct_in_office: 0,
    pct_remote: 0,
    tax_info: "",
    account_code: "",
    currency: "USD",
    start_date: null,
    end_date: null,
    termination_reason: "",
    employment_comments: "",
    created_by: actor,
    updated_by: actor,
    updated_at: now(),
  }));
  if (employment.created) created.push("employment");

  const payRates = await ensureSingleByMemberId(db, "pay_rates", memberId, () => ({
    type: "hourly",
    rate: 0,
    currency: "USD",
    pay_period: "None",
    require_timesheet_approval: false,
    effective_date: now(),
    status: "active",
    note: "",
    created_by: actor,
    updated_by: actor,
  }));
  if (payRates.created) created.push("pay_rates");

  const timeSettings = await ensureSingleByMemberId(db, "time_settings", memberId, () => ({
    able_to_track_time: true,
    keep_idle_time: "keep",
    idle_timeout: "5",
    modify_time: "allow",
    require_approval: false,
    updated_by: actor,
  }));
  if (timeSettings.created) created.push("time_settings");

  const limits = await ensureSingleByMemberId(db, "limits", memberId, () => ({
    limit_type: "weekly",
    value: 0,
    updated_by: actor,
  }));
  if (limits.created) created.push("limits");

  return { memberId, created };
}
