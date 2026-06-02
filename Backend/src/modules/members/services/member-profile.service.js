import crypto from "node:crypto";
import { ensureMemberScopedEntities } from "./member-entity-bootstrap.js";
import { enrichMemberWithPresence, upsertMemberPresence } from "./member-presence.service.js";
import { alignMemberRoleTables, resolveRoleIdByName } from "./relation-sync.js";

const LOOKUP_COLLECTIONS = {
  jobTitle: "job_titles",
  department: "departments",
  jobType: "job_types",
  taxType: "tax_types",
};

/**
 * @param {import("firebase-admin/firestore").Firestore} db
 * @param {string} collection
 * @param {string} name
 */
async function resolveLookupIdByName(db, collection, name) {
  const trimmed = typeof name === "string" ? name.trim() : "";
  if (!trimmed) return "";
  const exact = await db.collection(collection).where("name", "==", trimmed).limit(1).get();
  if (!exact.empty) return exact.docs[0].id;
  const id = crypto.randomUUID();
  await db.collection(collection).doc(id).set({
    id,
    name: trimmed,
    list_ranking: "",
    created_at: new Date(),
    created_by: "",
    updated_by: "",
  });
  return id;
}

/**
 * @param {import("firebase-admin/firestore").Firestore} db
 * @param {string} collection
 * @param {string} id
 */
async function lookupNameById(db, collection, id) {
  if (!id || typeof id !== "string") return "";
  const doc = await db.collection(collection).doc(id).get();
  if (!doc.exists) return "";
  const name = doc.data()?.name;
  return typeof name === "string" ? name : "";
}

/**
 * @param {import("firebase-admin/firestore").Firestore} db
 * @param {string} collection
 * @param {string} memberId
 */
function pickLatestMemberRow(docs) {
  if (docs.length === 0) return null;
  if (docs.length === 1) return docs[0];
  const toSortMs = (value) => {
    if (value && typeof value === "object" && "toDate" in value && typeof value.toDate === "function") {
      return value.toDate().getTime();
    }
    if (value instanceof Date) return value.getTime();
    return 0;
  };
  return [...docs].sort((a, b) => toSortMs(b.data()?.updated_at) - toSortMs(a.data()?.updated_at))[0];
}

/**
 * @param {import("firebase-admin/firestore").Firestore} db
 * @param {string} collection
 * @param {string} memberId
 */
async function getSingleByMemberId(db, collection, memberId) {
  const snap = await db.collection(collection).where("member_id", "==", memberId).get();
  const doc = pickLatestMemberRow(snap.docs);
  if (!doc) return null;
  return { id: doc.id, ...(doc.data() || {}) };
}

/**
 * @param {import("firebase-admin/firestore").Firestore} db
 * @param {string} collection
 * @param {string} memberId
 * @param {Record<string, unknown>} payload
 */
async function upsertSingleByMemberId(db, collection, memberId, payload) {
  const snap = await db.collection(collection).where("member_id", "==", memberId).get();
  if (!snap.empty) {
    const batch = db.batch();
    for (const doc of snap.docs) batch.update(doc.ref, payload);
    await batch.commit();
    return snap.docs[0].id;
  }
  const id = crypto.randomUUID();
  await db.collection(collection).doc(id).set({ id, member_id: memberId, ...payload });
  return id;
}

/**
 * @param {import("firebase-admin/firestore").Firestore} db
 * @param {string} memberId
 * @param {string} [updatedBy]
 */
export async function ensureMemberProfileRecords(db, memberId, updatedBy = "") {
  const memberDoc = await db.collection("members").doc(memberId).get();
  const memberData = memberDoc.exists ? memberDoc.data() || {} : {};
  await ensureMemberScopedEntities(db, {
    memberId,
    memberData,
    actor: updatedBy || "system",
    skipOnboardingForOwner: false,
  });
}

/**
 * @param {import("firebase-admin/firestore").Firestore} db
 * @param {string} memberId
 * @param {string} limitType
 */
async function getLimitByType(db, memberId, limitType) {
  const snap = await db
    .collection("limits")
    .where("member_id", "==", memberId)
    .where("limit_type", "==", limitType)
    .get();
  const doc = pickLatestMemberRow(snap.docs);
  if (!doc) return null;
  return { id: doc.id, ...(doc.data() || {}) };
}

/**
 * @param {import("firebase-admin/firestore").Firestore} db
 * @param {string} memberId
 * @param {string} limitType
 * @param {number} value
 * @param {string} updatedBy
 */
async function upsertLimitByType(db, memberId, limitType, value, updatedBy) {
  const snap = await db
    .collection("limits")
    .where("member_id", "==", memberId)
    .where("limit_type", "==", limitType)
    .get();
  const payload = {
    limit_type: limitType,
    value,
    updated_by: updatedBy || "system",
    updated_at: new Date(),
  };
  if (!snap.empty) {
    const batch = db.batch();
    for (const doc of snap.docs) batch.update(doc.ref, payload);
    await batch.commit();
    return snap.docs[0].id;
  }
  const id = crypto.randomUUID();
  await db.collection("limits").doc(id).set({ id, member_id: memberId, ...payload });
  return id;
}

function parseLimitValue(raw) {
  if (raw == null || raw === "") return 0;
  if (typeof raw === "number" && Number.isFinite(raw)) return raw;
  const str = String(raw).trim();
  if (!str || /^no\s/i.test(str)) return 0;
  const n = Number(str.replace(/[^\d.]/g, ""));
  return Number.isFinite(n) ? n : 0;
}

function limitToInput(value) {
  const n = parseLimitValue(value);
  return n > 0 ? String(n) : "";
}

function applyWeeklyLimitString(updates, weeklyLimit) {
  if (weeklyLimit === undefined || weeklyLimit === null) return;
  if (typeof weeklyLimit === "string") {
    const trimmed = weeklyLimit.trim();
    if (!trimmed || /^no\s/i.test(trimmed)) {
      updates.weekly_limit = null;
      return;
    }
    const numeric = Number(trimmed.replace(/[^\d.]/g, ""));
    updates.weekly_limit = Number.isFinite(numeric) ? String(numeric) : trimmed;
  }
}

function idleModeFromDb(raw) {
  const v = typeof raw === "string" ? raw.toLowerCase() : "";
  if (v === "prompt") return "Prompt";
  if (v === "always") return "Always";
  return "Never";
}

function idleModeToDb(raw) {
  const v = typeof raw === "string" ? raw.toLowerCase() : "";
  if (v === "prompt") return "prompt";
  if (v === "always") return "always";
  return "never";
}

function manualTimeFromDb(raw) {
  const v = typeof raw === "string" ? raw.toLowerCase() : "";
  if (v === "allow" || v === "on") return "On";
  return "Off";
}

function manualTimeToDb(raw) {
  const v = typeof raw === "string" ? raw.toLowerCase() : "";
  if (v === "on" || v === "allow") return "allow";
  return "off";
}

function parsePayRate(raw) {
  if (typeof raw === "number" && Number.isFinite(raw)) return raw;
  if (typeof raw === "string") {
    const n = Number(raw.trim());
    return Number.isFinite(n) ? n : 0;
  }
  return 0;
}

/**
 * @param {import("firebase-admin/firestore").Firestore} db
 * @param {string} memberId
 */
export async function getMemberProfileForm(db, memberId) {
  const memberDoc = await db.collection("members").doc(memberId).get();
  if (!memberDoc.exists) throw new Error("Member not found");

  await ensureMemberProfileRecords(db, memberId);

  const member = await enrichMemberWithPresence(db, memberId, {
    id: memberDoc.id,
    ...(memberDoc.data() || {}),
  });
  const employment = (await getSingleByMemberId(db, "employment", memberId)) || {};
  const payRateRow = (await getSingleByMemberId(db, "pay_rates", memberId)) || {};
  const timeSettings = (await getSingleByMemberId(db, "time_settings", memberId)) || {};
  const weeklyLimitRow = (await getLimitByType(db, memberId, "weekly")) || {};
  const dailyLimitRow = (await getLimitByType(db, memberId, "daily")) || {};

  const [jobTitle, department, jobType, taxType] = await Promise.all([
    lookupNameById(db, LOOKUP_COLLECTIONS.jobTitle, employment.job_title_id),
    lookupNameById(db, LOOKUP_COLLECTIONS.department, employment.department_id),
    lookupNameById(db, LOOKUP_COLLECTIONS.jobType, employment.job_type_id),
    lookupNameById(db, LOOKUP_COLLECTIONS.taxType, employment.tax_type_id),
  ]);

  const weeklyFromMember = member.weekly_limit;
  const weeklyFromLimits = weeklyLimitRow.value;
  const weeklyInput = limitToInput(weeklyFromLimits) || limitToInput(weeklyFromMember);

  const payRateValue = payRateRow.rate ?? member.pay_rate ?? 0;
  const trackingDisabled =
    timeSettings.able_to_track_time === false ||
    (typeof member.tracking_status === "string" && member.tracking_status.toLowerCase() === "offline");

  return {
    editFirst: typeof member.first_name === "string" ? member.first_name : "",
    editLast: typeof member.last_name === "string" ? member.last_name : "",
    editEmail: typeof member.work_email === "string" ? member.work_email : "",
    editPersonalEmail: typeof member.personal_email === "string" ? member.personal_email : "",
    employeeId: typeof member.employee_id === "string" ? member.employee_id : "",
    clientIp: typeof member.ip_address === "string" ? member.ip_address : "",
    role: typeof member.role === "string" ? member.role : "Viewer",
    payRate: String(parsePayRate(payRateValue) || ""),
    paySegment: "pay",
    payPeriod: typeof payRateRow.pay_period === "string" ? payRateRow.pay_period : "None",
    weeklyLimit: weeklyInput,
    dailyLimit: limitToInput(dailyLimitRow.value),
    disableTrackingSpecificDays: timeSettings.disable_tracking_specific_days === true,
    workDays: Array.isArray(timeSettings.work_days) ? timeSettings.work_days.filter((d) => Number.isInteger(d)) : [0, 1, 2, 3, 4],
    ableToTrack: !trackingDisabled,
    idleMode: idleModeFromDb(timeSettings.keep_idle_time),
    idleTimeout: typeof timeSettings.idle_timeout === "string" ? timeSettings.idle_timeout : "5 min",
    manualTime: manualTimeFromDb(timeSettings.modify_time),
    requireApproval: payRateRow.require_timesheet_approval === true || timeSettings.require_approval === true,
    empJobTitle: jobTitle || (typeof employment.job_title_label === "string" ? employment.job_title_label : ""),
    empDepartment: department || (typeof employment.department_label === "string" ? employment.department_label : ""),
    empJobType: jobType || (typeof employment.job_type_label === "string" ? employment.job_type_label : ""),
    empWorkAddress: typeof employment.work_address === "string" ? employment.work_address : "",
    empMailing: employment.mailing_address === true,
    empEmploymentType: typeof employment.employment_type === "string" ? employment.employment_type : "",
    empEmployedThrough: typeof employment.employed_through === "string" ? employment.employed_through : "",
    empWorkplace: typeof employment.workplace_model === "string" ? employment.workplace_model : "",
    empOfficePct: employment.pct_in_office != null ? String(employment.pct_in_office) : "",
    empRemotePct: employment.pct_remote != null ? String(employment.pct_remote) : "",
    empTaxInfo: typeof employment.tax_info === "string" ? employment.tax_info : "",
    empAccountCode: typeof employment.account_code === "string" ? employment.account_code : "",
    empTaxType: taxType || (typeof employment.tax_type_label === "string" ? employment.tax_type_label : ""),
    empStartDate: employment.start_date ? String(employment.start_date).slice(0, 10) : "",
    empEndDate: employment.end_date ? String(employment.end_date).slice(0, 10) : "",
    empTermination: typeof employment.termination_reason === "string" ? employment.termination_reason : "",
    empComments: typeof employment.employment_comments === "string" ? employment.employment_comments : "",
  };
}

/**
 * @param {import("firebase-admin/firestore").Firestore} db
 * @param {string} memberId
 * @param {Record<string, unknown>} body
 * @param {string} [updatedBy]
 */
export async function updateMemberProfile(db, memberId, body, updatedBy = "") {
  const memberRef = db.collection("members").doc(memberId);
  const memberDoc = await memberRef.get();
  if (!memberDoc.exists) throw new Error("Member not found");

  await ensureMemberProfileRecords(db, memberId, updatedBy);

  const actor = updatedBy || "system";
  const now = new Date();
  const info = body.info && typeof body.info === "object" ? body.info : {};
  const employmentIn = body.employment && typeof body.employment === "object" ? body.employment : {};
  const rolesIn = body.roles && typeof body.roles === "object" ? body.roles : {};
  const payBill = body.payBill && typeof body.payBill === "object" ? body.payBill : {};
  const workLimits = body.workLimits && typeof body.workLimits === "object" ? body.workLimits : {};
  const settings = body.settings && typeof body.settings === "object" ? body.settings : {};

  const memberUpdates = { updated_by: actor, updated_at: now };

  const first = typeof info.editFirst === "string" ? info.editFirst.trim() : "";
  const last = typeof info.editLast === "string" ? info.editLast.trim() : "";
  if (first || last) {
    memberUpdates.first_name = first;
    memberUpdates.last_name = last;
  }
  if (typeof info.editEmail === "string") memberUpdates.work_email = info.editEmail.trim();
  if (typeof info.editPersonalEmail === "string") memberUpdates.personal_email = info.editPersonalEmail.trim();
  if (typeof info.employeeId === "string") memberUpdates.employee_id = info.employeeId.trim();
  if (typeof info.clientIp === "string" && info.clientIp.trim()) memberUpdates.ip_address = info.clientIp.trim();

  const roleName = typeof rolesIn.role === "string" ? rolesIn.role.trim() : "";
  if (roleName) {
    const resolvedRoleId = await resolveRoleIdByName(db, roleName);
    memberUpdates.role_id = resolvedRoleId;
    const roleDoc = await db.collection("roles").doc(resolvedRoleId).get();
    const canonicalRoleName =
      roleDoc.exists && typeof roleDoc.data()?.name === "string" && roleDoc.data().name.trim()
        ? roleDoc.data().name.trim()
        : roleName;
    memberUpdates.role_name = canonicalRoleName;
    memberUpdates.role = canonicalRoleName;
  }

  const payRate = parsePayRate(payBill.payRate);
  if (payBill.payRate !== undefined) memberUpdates.pay_rate = payRate;

  if (workLimits.weeklyLimit !== undefined) {
    applyWeeklyLimitString(memberUpdates, workLimits.weeklyLimit);
  }

  const ableToTrack = settings.ableToTrack !== false;
  await upsertMemberPresence(
    db,
    memberId,
    { tracking_status: ableToTrack ? "tracking" : "offline" },
    actor,
  );

  await memberRef.update(memberUpdates);

  const refreshedMember = await memberRef.get();
  const memberRow = refreshedMember.exists ? refreshedMember.data() || {} : {};
  const syncRoleName =
    roleName ||
    (typeof memberRow.role_name === "string" && memberRow.role_name.trim() ? memberRow.role_name.trim() : "") ||
    (typeof memberRow.role === "string" && memberRow.role.trim() ? memberRow.role.trim() : "") ||
    "Viewer";
  const shouldSyncPrimaryRoleRow =
    Boolean(roleName) ||
    memberUpdates.first_name !== undefined ||
    memberUpdates.last_name !== undefined ||
    memberUpdates.work_email !== undefined;
  if (shouldSyncPrimaryRoleRow) {
    await alignMemberRoleTables(db, memberId, actor);
  }

  const [jobTitleId, departmentId, jobTypeId, taxTypeId] = await Promise.all([
    resolveLookupIdByName(db, LOOKUP_COLLECTIONS.jobTitle, employmentIn.empJobTitle),
    resolveLookupIdByName(db, LOOKUP_COLLECTIONS.department, employmentIn.empDepartment),
    resolveLookupIdByName(db, LOOKUP_COLLECTIONS.jobType, employmentIn.empJobType),
    resolveLookupIdByName(db, LOOKUP_COLLECTIONS.taxType, employmentIn.empTaxType),
  ]);

  await upsertSingleByMemberId(db, "employment", memberId, {
    job_title_id: jobTitleId,
    department_id: departmentId,
    job_type_id: jobTypeId,
    tax_type_id: taxTypeId,
    job_title_label: typeof employmentIn.empJobTitle === "string" ? employmentIn.empJobTitle.trim() : "",
    department_label: typeof employmentIn.empDepartment === "string" ? employmentIn.empDepartment.trim() : "",
    job_type_label: typeof employmentIn.empJobType === "string" ? employmentIn.empJobType.trim() : "",
    tax_type_label: typeof employmentIn.empTaxType === "string" ? employmentIn.empTaxType.trim() : "",
    work_address: typeof employmentIn.empWorkAddress === "string" ? employmentIn.empWorkAddress.trim() : "",
    mailing_address: employmentIn.empMailing === true,
    employment_type: typeof employmentIn.empEmploymentType === "string" ? employmentIn.empEmploymentType.trim() : "",
    employed_through: typeof employmentIn.empEmployedThrough === "string" ? employmentIn.empEmployedThrough.trim() : "",
    workplace_model: typeof employmentIn.empWorkplace === "string" ? employmentIn.empWorkplace.trim() : "",
    pct_in_office: parsePayRate(employmentIn.empOfficePct),
    pct_remote: parsePayRate(employmentIn.empRemotePct),
    tax_info: typeof employmentIn.empTaxInfo === "string" ? employmentIn.empTaxInfo.trim() : "",
    account_code: typeof employmentIn.empAccountCode === "string" ? employmentIn.empAccountCode.trim() : "",
    start_date: typeof employmentIn.empStartDate === "string" && employmentIn.empStartDate ? employmentIn.empStartDate : null,
    end_date: typeof employmentIn.empEndDate === "string" && employmentIn.empEndDate ? employmentIn.empEndDate : null,
    termination_reason: typeof employmentIn.empTermination === "string" ? employmentIn.empTermination.trim() : "",
    employment_comments: typeof employmentIn.empComments === "string" ? employmentIn.empComments.trim() : "",
    updated_by: actor,
    updated_at: now,
  });

  await upsertSingleByMemberId(db, "pay_rates", memberId, {
    type: "hourly",
    rate: payRate,
    currency: "USD",
    pay_period: typeof payBill.payPeriod === "string" ? payBill.payPeriod : "None",
    require_timesheet_approval: settings.requireApproval === true,
    effective_date: now,
    status: "active",
    updated_by: actor,
    updated_at: now,
  });

  const workDays = Array.isArray(workLimits.workDays)
    ? workLimits.workDays.filter((d) => Number.isInteger(d))
    : [0, 1, 2, 3, 4];

  await upsertSingleByMemberId(db, "time_settings", memberId, {
    able_to_track_time: ableToTrack,
    keep_idle_time: idleModeToDb(settings.idleMode),
    idle_timeout: typeof settings.idleTimeout === "string" ? settings.idleTimeout : "5 min",
    modify_time: manualTimeToDb(settings.manualTime),
    require_approval: settings.requireApproval === true,
    work_days: workDays,
    disable_tracking_specific_days: workLimits.disableTrackingSpecificDays === true,
    updated_by: actor,
    updated_at: now,
  });

  const weeklyValue = parseLimitValue(workLimits.weeklyLimit);
  const dailyValue = parseLimitValue(workLimits.dailyLimit);
  await upsertLimitByType(db, memberId, "weekly", weeklyValue, actor);
  await upsertLimitByType(db, memberId, "daily", dailyValue, actor);

  return getMemberProfileForm(db, memberId);
}

/**
 * @param {import("firebase-admin/firestore").Firestore} db
 * @param {string} memberId
 */
export async function deleteMemberProfileData(db, memberId) {
  await db.collection("member_presence").doc(memberId).delete().catch(() => {});
  const collections = [
    "employment",
    "pay_rates",
    "time_settings",
    "limits",
    "member_roles",
    "team_members",
    "project_members",
    "member_onboarding",
  ];
  for (const collection of collections) {
    const snap = await db.collection(collection).where("member_id", "==", memberId).get();
    if (snap.empty) continue;
    const batch = db.batch();
    for (const doc of snap.docs) batch.delete(doc.ref);
    await batch.commit();
  }
  const snapshotSnap = await db
    .collection("members_field_data")
    .where("type", "==", "memberFormSnapshot")
    .where("memberDocId", "==", memberId)
    .get();
  if (!snapshotSnap.empty) {
    const batch = db.batch();
    for (const doc of snapshotSnap.docs) batch.delete(doc.ref);
    await batch.commit();
  }
}

/**
 * @param {import("firebase-admin/firestore").Firestore} db
 * @param {string} memberId
 * @param {Record<string, unknown>} formData
 * @param {string} [modifiedBy]
 */
export async function upsertMemberFormSnapshot(db, memberId, formData, modifiedBy = "") {
  const existing = await db
    .collection("members_field_data")
    .where("type", "==", "memberFormSnapshot")
    .where("memberDocId", "==", memberId)
    .limit(1)
    .get();

  const payload = {
    type: "memberFormSnapshot",
    recordType: "memberFormSnapshot",
    memberDocId: memberId,
    modifiedBy,
    formData,
    updated_at: new Date(),
  };

  if (!existing.empty) {
    const ref = existing.docs[0].ref;
    await ref.set({ ...payload, created_at: existing.docs[0].data()?.created_at ?? new Date() }, { merge: true });
    return ref.id;
  }

  const ref = db.collection("members_field_data").doc();
  await ref.set({ ...payload, created_at: new Date(), position: 0, label: "" });
  return ref.id;
}
