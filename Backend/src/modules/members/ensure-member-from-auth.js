import crypto from "node:crypto";

const PENDING_AUTH = "pending_auth_members";

/**
 * Ensures a `members` row exists for this Firebase user (e.g. Google / Apple / email sign-in)
 * so they appear in People › Members. Idempotent: safe on every verify.
 *
 * Skips when `pending_auth_members/{uid}` exists — pre-provisioned users get their row from {@link promotePendingMemberCore}.
 *
 * @param {import("firebase-admin/firestore").Firestore} db
 * @param {import("firebase-admin/auth").UserRecord} userRecord
 * @returns {Promise<{ created: boolean, memberId: string | null, linked: boolean, skipped?: string }>}
 */
export async function ensureMemberRowForUserRecord(db, userRecord) {
  const uid = userRecord.uid;
  const emailRaw = typeof userRecord.email === "string" ? userRecord.email.trim() : "";
  const email = emailRaw.toLowerCase();

  const pend = await db.collection(PENDING_AUTH).doc(uid).get();
  if (pend.exists) {
    return { created: false, memberId: null, linked: false, skipped: "pending_auth" };
  }

  if (!email) {
    return { created: false, memberId: null, linked: false, skipped: "no_email" };
  }

  const byUid = await db.collection("members").where("firebase_uid", "==", uid).limit(1).get();
  if (!byUid.empty) {
    return { created: false, memberId: byUid.docs[0].id, linked: false };
  }

  let byEmail = await db.collection("members").where("work_email", "==", email).limit(1).get();
  if (byEmail.empty && emailRaw && emailRaw !== email) {
    byEmail = await db.collection("members").where("work_email", "==", emailRaw).limit(1).get();
  }
  if (byEmail.empty) {
    const scan = await db.collection("members").limit(500).get();
    const matched = scan.docs.find((d) => {
      const data = d.data() || {};
      const workEmail = typeof data.work_email === "string" ? data.work_email.trim().toLowerCase() : "";
      return workEmail !== "" && workEmail === email;
    });
    if (matched) {
      byEmail = { empty: false, docs: [matched] };
    }
  }
  if (!byEmail.empty) {
    const d = byEmail.docs[0];
    const data = d.data() || {};
    const existingFid = typeof data.firebase_uid === "string" ? data.firebase_uid : "";
    if (!existingFid) {
      await d.ref.update({ firebase_uid: uid, updated_at: new Date(), updated_by: "auth-verify-link" });
      return { created: false, memberId: d.id, linked: true };
    }
    if (existingFid === uid) {
      return { created: false, memberId: d.id, linked: false };
    }
    console.warn(
      `[ensureMemberFromAuth] work_email ${email} already linked to another firebase_uid (member ${d.id})`,
    );
    return { created: false, memberId: null, linked: false, skipped: "email_uid_conflict" };
  }

  const displayName = typeof userRecord.displayName === "string" ? userRecord.displayName.trim() : "";
  const parts = displayName ? displayName.split(/\s+/).filter(Boolean) : [];
  const firstName = parts[0] || email.split("@")[0] || "Member";
  const lastName = parts.length > 1 ? parts.slice(1).join(" ") : "";

  const memberId = `auth_${uid}`;
  const memberPayload = {
    id: memberId,
    first_name: firstName,
    last_name: lastName,
    work_email: email,
    personal_email: "",
    employee_id: "",
    ip_address: "",
    status: "active",
    date_added: new Date(),
    created_by: "auth-sign-in",
    created_by_uid: uid,
    updated_by: "",
    updated_at: new Date(),
    firebase_uid: uid,
    role: "User",
  };

  await db.collection("members").doc(memberId).set(memberPayload);
  return { created: true, memberId, linked: false };
}
