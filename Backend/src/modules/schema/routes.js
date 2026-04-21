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
      sendJson(res, origin, 200, { success: true, data: snapshot.docs.map((doc) => normalizeDoc({ id: doc.id, ...doc.data() })) });
      return true;
    }
    if (req.method === "GET" && parsed.id) {
      const doc = await db.collection(entity.collection).doc(parsed.id).get();
      if (!doc.exists) return sendJson(res, origin, 404, { success: false, error: "Not found" }), true;
      sendJson(res, origin, 200, { success: true, data: normalizeDoc({ id: doc.id, ...doc.data() }) });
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
