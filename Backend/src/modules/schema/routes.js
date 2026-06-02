import { readJsonBody } from "../../http/read-json-body.js";
import { sendJson } from "../../http/response.js";
import { schemaByKey, schemaEntities } from "./catalog/index.js";
import { buildCreatePayload, buildUpdatePayload, normalizeDoc, validateBusinessRules, validateForeignKeys, validateRequiredFields } from "./services/schema-crud.service.js";
import {
  deleteInviteProjects,
  deletePendingAuthProjects,
  enrichInvitesWithProjectCounts,
  enrichTeamMembersWithProfiles,
  alignMemberRoleTables,
  resolveRoleIdByName,
} from "../members/services/relation-sync.js";

function parsePath(pathname) {
  const match = /^\/api(?:\/v1)?\/([a-z-]+)(?:\/([^/]+))?$/.exec(pathname);
  return match ? { key: match[1], id: match[2] ?? null } : null;
}
const snakeToCamel = (input) => input.replace(/_([a-z])/g, (_, c) => c.toUpperCase());

function fieldValue(row, field) {
  if (Object.prototype.hasOwnProperty.call(row, field)) return row[field];
  const camel = snakeToCamel(field);
  if (Object.prototype.hasOwnProperty.call(row, camel)) return row[camel];
  return undefined;
}

function timestampMs(value) {
  if (!value) return 0;
  if (typeof value?.toDate === "function") return value.toDate().getTime();
  if (value instanceof Date) return value.getTime();
  const ms = Date.parse(String(value));
  return Number.isFinite(ms) ? ms : 0;
}

/** Avoid Firestore composite indexes when filters are combined with orderBy. */
function sortRowsByField(rows, field, direction = "desc") {
  const mul = direction === "desc" ? -1 : 1;
  return [...rows].sort((a, b) => {
    const av = fieldValue(a, field);
    const bv = fieldValue(b, field);
    const am = timestampMs(av);
    const bm = timestampMs(bv);
    if (am !== bm) return (am - bm) * mul;
    const as = String(av ?? "");
    const bs = String(bv ?? "");
    if (as !== bs) return as.localeCompare(bs) * mul;
    return String(a.id ?? "").localeCompare(String(b.id ?? "")) * mul;
  });
}

export async function routeSchemaCrud(req, res, url, db, origin) {
  if ((url.pathname === "/api/schema/entities" || url.pathname === "/api/v1/schema/entities") && req.method === "GET") {
    sendJson(res, origin, 200, { success: true, data: schemaEntities });
    return true;
  }

  if (
    (url.pathname === "/api/tasks/batch/reorder" || url.pathname === "/api/v1/tasks/batch/reorder") &&
    req.method === "PATCH"
  ) {
    try {
      const body = await readJsonBody(req);
      const updates = Array.isArray(body.updates) ? body.updates : [];
      if (!updates.length) {
        sendJson(res, origin, 400, { success: false, error: "body.updates must be a non-empty array" });
        return true;
      }
      const batch = db.batch();
      const touched = [];
      for (const row of updates.slice(0, 200)) {
        const id = typeof row?.id === "string" ? row.id : "";
        const orderIndex = row?.order_index ?? row?.orderIndex;
        if (!id || typeof orderIndex !== "number" || !Number.isFinite(orderIndex)) continue;
        const ref = db.collection("tasks").doc(id);
        const snap = await ref.get();
        if (!snap.exists) continue;
        batch.update(ref, { order_index: Math.trunc(orderIndex), updated_at: new Date() });
        touched.push(id);
      }
      if (!touched.length) {
        sendJson(res, origin, 400, { success: false, error: "No valid task updates" });
        return true;
      }
      await batch.commit();
      const refs = touched.map((id) => db.collection("tasks").doc(id));
      const snaps = await db.getAll(...refs);
      const data = snaps.map((snap) => normalizeDoc({ id: snap.id, ...snap.data() }));
      sendJson(res, origin, 200, { success: true, data });
    } catch (error) {
      sendJson(res, origin, 400, {
        success: false,
        error: error instanceof Error ? error.message : "Failed to reorder tasks",
      });
    }
    return true;
  }

  const parsed = parsePath(url.pathname);
  if (!parsed) return false;
  const entity = schemaByKey.get(parsed.key);
  if (!entity) return false;
  try {
    if (req.method === "GET" && !parsed.id) {
      let query = db.collection(entity.collection);
      let hasFilters = false;
      for (const field of Object.keys(entity.fields)) {
        const queryValue = url.searchParams.get(field) ?? url.searchParams.get(snakeToCamel(field));
        if (queryValue !== null) {
          query = query.where(field, "==", queryValue);
          hasFilters = true;
        }
      }

      const fieldsParam = url.searchParams.get("fields");
      if (fieldsParam) {
        const fieldsToSelect = fieldsParam.split(",").map((f) => f.trim()).filter(Boolean);
        if (fieldsToSelect.length > 0) {
          // In Firestore, if you use select() and also orderBy(), you must include the orderBy field in the select fields
          const orderByField = entity.defaultOrderBy ?? (entity.fields.created_at ? "created_at" : "id");
          if (!fieldsToSelect.includes(orderByField)) {
            fieldsToSelect.push(orderByField);
          }
          query = query.select(...fieldsToSelect);
        }
      }

      const orderBy = entity.defaultOrderBy ?? (entity.fields.created_at ? "created_at" : "id");
      const fetchLimit = hasFilters ? 500 : 200;
      let snapshot;
      if (hasFilters) {
        snapshot = await query.limit(fetchLimit).get();
      } else {
        try {
          snapshot = await query.orderBy(orderBy, "desc").limit(fetchLimit).get();
        } catch (error) {
          const message = error instanceof Error ? error.message : String(error);
          if (!message.includes("index")) throw error;
          snapshot = await query.limit(fetchLimit).get();
        }
      }
      let rows = snapshot.docs.map((doc) => normalizeDoc({ id: doc.id, ...doc.data() }));
      rows = sortRowsByField(rows, orderBy, "desc").slice(0, 200);

      // Apply visibility filtering
      const { applyVisibilityFilter } = await import("./visibility.js");
      rows = await applyVisibilityFilter(req, url, db, parsed.key, rows);
      let data =
        parsed.key === "invites"
          ? rows.map((row) => {
              const { invite_token: _t, inviteToken: _t2, ...rest } = row;
              return rest;
            })
          : rows;
      if (parsed.key === "team-members") {
        data = await enrichTeamMembersWithProfiles(db, data);
      }
      if (parsed.key === "invites") {
        const PENDING_AUTH = "pending_auth_members";
        const pendingSnap = await db.collection(PENDING_AUTH).limit(200).get();
        for (const doc of pendingSnap.docs) {
          const p = doc.data() || {};
          const uid = doc.id;
          const email = typeof p.email === "string" ? p.email : "";
          const roleName = typeof p.role_name === "string" && p.role_name ? p.role_name : "Viewer";
          const payRate = typeof p.pay_rate === "number" && !Number.isNaN(p.pay_rate) ? p.pay_rate : 0;
          const createdAt = p.created_at;
          data.push({
            id: `pa_${uid}`,
            email,
            display_name: typeof p.display_name === "string" ? p.display_name : "",
            role_name: roleName,
            pay_rate: payRate,
            status: "pending_auth",
            invite_kind: "preprovision",
            sent_at: createdAt,
            accepted_at: null,
            created_by: "",
            updated_by: "",
            currency: "USD",
          });
        }
        const rowTimeMs = (r) => {
          const t = r.sent_at;
          if (t && typeof t.toDate === "function") return t.toDate().getTime();
          if (t instanceof Date) return t.getTime();
          if (typeof t === "string") {
            const n = Date.parse(t);
            return Number.isFinite(n) ? n : 0;
          }
          return 0;
        };
        data = [...data].sort((a, b) => rowTimeMs(b) - rowTimeMs(a));
        data = await enrichInvitesWithProjectCounts(db, data);
      }
      sendJson(res, origin, 200, { success: true, data });
      return true;
    }
    if (req.method === "GET" && parsed.id) {
      const doc = await db.collection(entity.collection).doc(parsed.id).get();
      if (!doc.exists) return sendJson(res, origin, 404, { success: false, error: "Not found" }), true;
      let row = normalizeDoc({ id: doc.id, ...doc.data() });
      if (parsed.key === "team-members") {
        const [enriched] = await enrichTeamMembersWithProfiles(db, [row]);
        row = enriched;
      }
      if (parsed.key === "invites") {
        const { invite_token: _t, inviteToken: _t2, ...rest } = row;
        row = rest;
      }
      sendJson(res, origin, 200, { success: true, data: row });
      return true;
    }
    if (req.method === "POST" && !parsed.id) {
      const payload = buildCreatePayload(entity, await readJsonBody(req));
      validateRequiredFields(parsed.key, payload);
      await validateBusinessRules(parsed.key, payload, db);
      await validateForeignKeys(db, payload, { entityKey: parsed.key });
      await db.collection(entity.collection).doc(payload.id).set(payload);
      if (parsed.key === "member-roles" && typeof payload.member_id === "string") {
        await alignMemberRoleTables(db, payload.member_id, "schema-create");
      }
      if (parsed.key === "members") {
        await alignMemberRoleTables(db, payload.id, "schema-create");
      }

      // Trigger notification if task is created with an assignee
      if (parsed.key === "tasks" && payload.assignee_id) {
        const { createNotification } = await import("../notifications/service.js");
        await createNotification(db, {
          recipient_id: payload.assignee_id,
          type: "task_assigned",
          title: "New Task Assigned",
          message: `You have been assigned to task: ${payload.title || "Unknown"}`,
          link: `/tasks/${payload.id}`
        });
      }

      sendJson(res, origin, 201, { success: true, data: normalizeDoc(payload) });
      return true;
    }
    if ((req.method === "PUT" || req.method === "PATCH") && parsed.id) {
      let body = await readJsonBody(req);
      if (parsed.key === "invites") {
        if (typeof body.role === "string" && body.role_name === undefined) body.role_name = body.role;
        if (typeof body.payRate === "number" && body.pay_rate === undefined) body.pay_rate = body.payRate;
        if (typeof body.weeklyLimit === "string" && body.weekly_limit === undefined) body.weekly_limit = body.weeklyLimit;
        if (typeof body.role_name === "string" && body.role_id === undefined) {
          body.role_id = await resolveRoleIdByName(db, body.role_name);
        }
      }
      const payload = buildUpdatePayload(entity, body);
      if (Object.keys(payload).length === 0) return sendJson(res, origin, 400, { success: false, error: "No valid fields to update" }), true;
      await validateBusinessRules(parsed.key, { ...payload, id: parsed.id }, db);
      const ref = db.collection(entity.collection).doc(parsed.id);
      const exists = await ref.get();
      if (!exists.exists) return sendJson(res, origin, 404, { success: false, error: "Not found" }), true;
      const existingData = exists.data() || {};
      const projectIdForFk = payload.project_id ?? existingData.project_id;
      await validateForeignKeys(db, payload, { projectId: projectIdForFk, entityKey: parsed.key });
      await ref.update(payload);
      if (parsed.key === "member-roles") {
        const memberId =
          typeof payload.member_id === "string"
            ? payload.member_id
            : typeof existingData.member_id === "string"
              ? existingData.member_id
              : "";
        if (memberId) await alignMemberRoleTables(db, memberId, "schema-update");
      }
      if (parsed.key === "members") {
        await alignMemberRoleTables(db, parsed.id, "schema-update");
      }
      
      // Trigger notification if task is assigned to a new person
      if (parsed.key === "tasks" && payload.assignee_id && payload.assignee_id !== existingData.assignee_id) {
        const { createNotification } = await import("../notifications/service.js");
        await createNotification(db, {
          recipient_id: payload.assignee_id,
          type: "task_assigned",
          title: "New Task Assigned",
          message: `You have been assigned to task: ${payload.title || existingData.title || "Unknown"}`,
          link: `/tasks/${parsed.id}`
        });
      }

      const next = await ref.get();
      sendJson(res, origin, 200, { success: true, data: normalizeDoc({ id: next.id, ...next.data() }) });
      return true;
    }
    if (req.method === "DELETE" && parsed.id) {
      if (parsed.key === "teams") {
        const teamId = parsed.id;
        const batch = db.batch();
        const [teamMembersSnap, teamProjectsSnap] = await Promise.all([
          db.collection("team_members").where("team_id", "==", teamId).get(),
          db.collection("team_projects").where("team_id", "==", teamId).get(),
        ]);
        for (const doc of teamMembersSnap.docs) batch.delete(doc.ref);
        for (const doc of teamProjectsSnap.docs) batch.delete(doc.ref);
        batch.delete(db.collection(entity.collection).doc(teamId));
        await batch.commit();
        sendJson(res, origin, 200, { success: true, data: { id: teamId, deleted: true } });
        return true;
      }
      if (parsed.key === "clients") {
        const clientId = parsed.id;
        const batch = db.batch();
        const [budgetsSnap, invoicingSnap, clientProjectsSnap] = await Promise.all([
          db.collection("client_budgets").where("client_id", "==", clientId).get(),
          db.collection("client_invoicing").where("client_id", "==", clientId).get(),
          db.collection("client_projects").where("client_id", "==", clientId).get(),
        ]);
        for (const doc of budgetsSnap.docs) batch.delete(doc.ref);
        for (const doc of invoicingSnap.docs) batch.delete(doc.ref);
        for (const doc of clientProjectsSnap.docs) batch.delete(doc.ref);
        batch.delete(db.collection(entity.collection).doc(clientId));
        await batch.commit();
        sendJson(res, origin, 200, { success: true, data: { id: clientId, deleted: true } });
        return true;
      }
      if (parsed.key === "invites") {
        await deleteInviteProjects(db, parsed.id);
      }
      await db.collection(entity.collection).doc(parsed.id).delete();
      sendJson(res, origin, 200, { success: true, data: { id: parsed.id, deleted: true } });
      return true;
    }
    sendJson(res, origin, 405, { success: false, error: "Method not allowed" });
    return true;
  } catch (error) {
    sendJson(res, origin, 400, { success: false, error: error.message || "Invalid request" });
    return true;
  }
}
