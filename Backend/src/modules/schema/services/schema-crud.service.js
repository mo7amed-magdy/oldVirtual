import { Timestamp } from "firebase-admin/firestore";
import { foreignKeyCollectionByField, generateUUID, now, schemaRulesByKey } from "../catalog/index.js";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const snakeToCamel = (input) => input.replace(/_([a-z])/g, (_, c) => c.toUpperCase());
const canonicalInputField = (field, body) => Object.prototype.hasOwnProperty.call(body, field) ? body[field] : body[snakeToCamel(field)];
const isDateLike = (value) => (value instanceof Date && !Number.isNaN(value.getTime())) || (typeof value === "string" && !Number.isNaN(Date.parse(value)));

export function normalizeDoc(data) {
  const out = {};
  for (const [key, value] of Object.entries(data)) {
    const normalized = value instanceof Timestamp ? value.toDate().toISOString() : value instanceof Date ? value.toISOString() : value;
    out[key] = normalized;
    const camel = snakeToCamel(key);
    if (camel !== key) out[camel] = normalized;
  }
  return out;
}

function coerceField(type, value) {
  if (value === null || value === undefined) return value;
  if (type === "uuid") { if (typeof value !== "string" || !UUID_RE.test(value)) throw new Error("expected uuid"); return value; }
  if (type === "string" || type === "text") { if (typeof value !== "string") throw new Error("expected string"); return value; }
  if (type === "boolean") { if (typeof value !== "boolean") throw new Error("expected boolean"); return value; }
  if (type === "decimal") { if (typeof value !== "number" || Number.isNaN(value)) throw new Error("expected number"); return value; }
  if (type === "int") { if (!Number.isInteger(value)) throw new Error("expected integer"); return value; }
  if (type === "timestamp" || type === "date") { if (!isDateLike(value)) throw new Error(`expected ${type}`); return new Date(value); }
  return value;
}

export function buildCreatePayload(entity, body) {
  const payload = { id: generateUUID() };
  for (const [field, type] of Object.entries(entity.fields)) {
    if (field === "id") continue;
    const value = canonicalInputField(field, body);
    if (value !== undefined) payload[field] = coerceField(type, value);
  }
  if (entity.fields.created_at && !payload.created_at) payload.created_at = now();
  if (entity.fields.updated_at && !payload.updated_at) payload.updated_at = now();
  if (entity.fields.date_added && !payload.date_added) payload.date_added = now();
  return payload;
}

export function buildUpdatePayload(entity, body) {
  const payload = {};
  for (const [field, type] of Object.entries(entity.fields)) {
    if (field === "id") continue;
    const value = canonicalInputField(field, body);
    if (value !== undefined) payload[field] = coerceField(type, value);
  }
  if (entity.fields.updated_at) payload.updated_at = now();
  return payload;
}

async function assertTeamLinkedToProject(db, projectId, teamId) {
  const snap = await db.collection("team_projects").where("project_id", "==", projectId).limit(200).get();
  const linked = snap.docs.some((doc) => {
    const row = doc.data() || {};
    return String(row.team_id || row.teamId || "") === String(teamId);
  });
  if (!linked) throw new Error("team_id must be a team assigned to this project");
}

export async function validateForeignKeys(db, payload, options = {}) {
  for (const [field, value] of Object.entries(payload)) {
    const collection = foreignKeyCollectionByField[field];
    if (!collection || !value) continue;
    const doc = await db.collection(collection).doc(value).get();
    if (!doc.exists) throw new Error(`${field} references missing ${collection}`);
  }

  const projectId = payload.project_id ?? options.projectId;
  const teamId = payload.team_id;
  // Tasks must reference a team already linked to the project; team-projects creates that link.
  if (teamId && projectId && options.entityKey === "tasks") {
    await assertTeamLinkedToProject(db, projectId, teamId);
  }
}

export function validateRequiredFields(entityKey, payload) {
  const rules = schemaRulesByKey[entityKey];
  if (!rules?.requiredOnCreate?.length) return;
  for (const field of rules.requiredOnCreate) {
    const value = payload[field];
    if (value === undefined || value === null || (typeof value === "string" && !value.trim())) throw new Error(`${field} is required`);
  }
}

export async function validateBusinessRules(entityKey, payload, db) {
  const rules = schemaRulesByKey[entityKey];
  if (!rules?.validators?.length) return;
  for (const validator of rules.validators) {
    if (!Object.prototype.hasOwnProperty.call(payload, validator.field)) continue;
    const value = payload[validator.field];
    if (value === undefined || value === null) continue;
    if (!validator.validate(value, payload)) throw new Error(validator.message);
  }

  if (["members", "invites", "member-roles"].includes(entityKey)) {
    const roleVal = payload.role_name || payload.roleName || payload.role;
    if (typeof roleVal === "string" && roleVal.trim().toLowerCase() === "owner") {
      throw new Error("Cannot assign the Owner role through the application interface. It must be modified in the database directly.");
    }
  }

  // Validate task status transition to "under_review" - all assigned users must have submitted hours
  if (entityKey === "tasks" && payload.status === "under_review" && db) {
    const taskId = payload.id;
    if (!taskId) return;

    // Get the task to find assigned users
    const taskDoc = await db.collection("tasks").doc(taskId).get();
    if (!taskDoc.exists) return;

    const taskData = taskDoc.data();
    const assignedTo = taskData.assigned_to || taskData.assignedTo;

    if (assignedTo) {
      // Check if the assigned user has submitted hours
      const hoursSnap = await db
        .collection("task_hours")
        .where("task_id", "==", taskId)
        .where("user_id", "==", assignedTo)
        .where("status", "==", "submitted")
        .get();

      if (hoursSnap.empty) {
        throw new Error("Cannot set status to under_review: assigned user must submit hours first");
      }
    }
  }
}
