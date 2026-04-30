import { readJsonBody } from "../../shared/http/read-json-body.js";
import { sendJson } from "../../shared/http/response.js";
import { schemaByKey, schemaEntities } from "./catalog/index.js";
import { buildCreatePayload, buildUpdatePayload, normalizeDoc, validateBusinessRules, validateForeignKeys, validateRequiredFields } from "./service/schema-crud.service.js";

function parsePath(pathname) {
  const match = /^\/api(?:\/v1)?\/([a-z-]+)(?:\/([^/]+))?$/.exec(pathname);
  return match ? { key: match[1], id: match[2] ?? null } : null;
}
const snakeToCamel = (input) => input.replace(/_([a-z])/g, (_, c) => c.toUpperCase());

export async function routeSchemaCrud(req, res, url, db, origin) {
  if ((url.pathname === "/api/schema/entities" || url.pathname === "/api/v1/schema/entities") && req.method === "GET") {
    sendJson(res, origin, 200, { success: true, data: schemaEntities });
    return true;
  }
  const parsed = parsePath(url.pathname);
  if (!parsed) return false;
  const entity = schemaByKey.get(parsed.key);
  if (!entity) return false;
  try {
    if (req.method === "GET" && !parsed.id) {
      let query = db.collection(entity.collection);
      for (const field of Object.keys(entity.fields)) {
        const queryValue = url.searchParams.get(field) ?? url.searchParams.get(snakeToCamel(field));
        if (queryValue !== null) query = query.where(field, "==", queryValue);
      }
      const orderBy = entity.defaultOrderBy ?? (entity.fields.created_at ? "created_at" : "id");
      const snapshot = await query.orderBy(orderBy, "desc").limit(200).get();
      const rows = snapshot.docs.map((doc) => normalizeDoc({ id: doc.id, ...doc.data() }));
      let data =
        parsed.key === "invites"
          ? rows.map((row) => {
              const { invite_token: _t, inviteToken: _t2, ...rest } = row;
              return rest;
            })
          : rows;
      if (parsed.key === "invites") {
        const PENDING_AUTH = "pending_auth_members";
        const pendingSnap = await db.collection(PENDING_AUTH).limit(200).get();
        for (const doc of pendingSnap.docs) {
          const p = doc.data() || {};
          const uid = doc.id;
          const email = typeof p.email === "string" ? p.email : "";
          const roleName = typeof p.role_name === "string" && p.role_name ? p.role_name : "User";
          const payRate = typeof p.pay_rate === "number" && !Number.isNaN(p.pay_rate) ? p.pay_rate : 0;
          const projectCsv = typeof p.project_ids_csv === "string" ? p.project_ids_csv : "";
          const createdAt = p.created_at;
          data.push({
            id: `pa_${uid}`,
            email,
            display_name: typeof p.display_name === "string" ? p.display_name : "",
            role_name: roleName,
            pay_rate: payRate,
            project_ids_csv: projectCsv,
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
      }
      sendJson(res, origin, 200, { success: true, data });
      return true;
    }
    if (req.method === "GET" && parsed.id) {
      const doc = await db.collection(entity.collection).doc(parsed.id).get();
      if (!doc.exists) return sendJson(res, origin, 404, { success: false, error: "Not found" }), true;
      let row = normalizeDoc({ id: doc.id, ...doc.data() });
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
      validateBusinessRules(parsed.key, payload);
      await validateForeignKeys(db, payload);
      await db.collection(entity.collection).doc(payload.id).set(payload);
      sendJson(res, origin, 201, { success: true, data: normalizeDoc(payload) });
      return true;
    }
    if ((req.method === "PUT" || req.method === "PATCH") && parsed.id) {
      const payload = buildUpdatePayload(entity, await readJsonBody(req));
      if (Object.keys(payload).length === 0) return sendJson(res, origin, 400, { success: false, error: "No valid fields to update" }), true;
      validateBusinessRules(parsed.key, payload);
      await validateForeignKeys(db, payload);
      const ref = db.collection(entity.collection).doc(parsed.id);
      const exists = await ref.get();
      if (!exists.exists) return sendJson(res, origin, 404, { success: false, error: "Not found" }), true;
      await ref.update(payload);
      const next = await ref.get();
      sendJson(res, origin, 200, { success: true, data: normalizeDoc({ id: next.id, ...next.data() }) });
      return true;
    }
    if (req.method === "DELETE" && parsed.id) {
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
