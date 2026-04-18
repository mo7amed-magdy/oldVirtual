import crypto from "node:crypto";
import { FieldValue } from "firebase-admin/firestore";
import { applyCors, corsHeaders } from "../middleware/cors.js";
import { readJsonBody } from "../utils/json-body.js";
import { sendJson } from "../utils/http.js";

function isUuidLike(value) {
  return (
    typeof value === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value)
  );
}

const OPTION_TYPES = new Set([
  "jobTitle",
  "department",
  "jobType",
  "employmentType",
  "employedThrough",
  "workplaceModel",
  "taxType",
  "terminationReason",
]);

/**
 * GET /api/organization-field-options?type=jobTitle — shared list rows only (`type` set)
 * POST shared option: { type, label, position?, createdBy }
 * POST member modal snapshot: { recordType?: "memberFormSnapshot", memberDocId, modifiedBy, formData }
 *   → one doc in this collection with memberUid (FK) + modifiedBy + full form payload
 */
export async function routeOrganizationFieldOptions(req, res, url, firestore, origin) {
  const path = url.pathname;
  if (path !== "/api/organization-field-options") {
    return false;
  }

  if (req.method === "GET") {
    const type = url.searchParams.get("type");
    if (!type || !OPTION_TYPES.has(type)) {
      applyCors(res, origin);
      sendJson(res, origin, 400, {
        error: "Query parameter type is required and must be a supported option list key.",
      });
      return true;
    }
    const snapshot = await firestore.collection("organizationFieldOptions").where("type", "==", type).get();
    const options = snapshot.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          type: data.type,
          label: typeof data.label === "string" ? data.label : "",
          position: typeof data.position === "number" ? data.position : 0,
          createdBy: typeof data.createdBy === "string" ? data.createdBy : "",
        };
      })
      .filter((o) => o.label.length > 0)
      .sort((a, b) => a.position - b.position || a.label.localeCompare(b.label));
    sendJson(res, origin, 200, { options });
    return true;
  }

  if (req.method === "POST") {
    const body = await readJsonBody(req);
    const memberDocId = typeof body.memberDocId === "string" ? body.memberDocId.trim() : "";
    const isMemberSnapshot =
      body.recordType === "memberFormSnapshot" ||
      (memberDocId.length > 0 &&
        body.formData !== undefined &&
        body.formData !== null &&
        typeof body.formData === "object" &&
        !Array.isArray(body.formData));

    if (isMemberSnapshot) {
      if (!memberDocId) {
        sendJson(res, origin, 400, { error: "memberDocId is required for member form snapshot." });
        return true;
      }
      const mRef = firestore.collection("members").doc(memberDocId);
      const mSnap = await mRef.get();
      if (!mSnap.exists) {
        sendJson(res, origin, 404, { error: "Member not found for memberDocId." });
        return true;
      }
      const mData = mSnap.data();
      let memberUid = typeof mData.memberUid === "string" ? mData.memberUid.trim() : "";
      if (!isUuidLike(memberUid)) {
        memberUid = crypto.randomUUID();
        await mRef.update({ memberUid });
      }
      const modifiedBy =
        typeof body.modifiedBy === "string" && body.modifiedBy.trim()
          ? body.modifiedBy.trim().slice(0, 128)
          : "unknown";
      const ref = await firestore.collection("organizationFieldOptions").add({
        recordType: "memberFormSnapshot",
        memberUid,
        memberDocId,
        modifiedBy,
        formData: body.formData,
        createdAt: FieldValue.serverTimestamp(),
      });
      sendJson(res, origin, 201, {
        id: ref.id,
        memberUid,
        memberDocId,
        modifiedBy,
        recordType: "memberFormSnapshot",
      });
      return true;
    }

    const type = typeof body.type === "string" ? body.type : "";
    if (!OPTION_TYPES.has(type)) {
      sendJson(res, origin, 400, { error: "Invalid or missing type." });
      return true;
    }
    const label = typeof body.label === "string" ? body.label.trim() : "";
    if (!label) {
      sendJson(res, origin, 400, { error: "label is required." });
      return true;
    }
    const createdBy =
      typeof body.createdBy === "string" && body.createdBy.trim()
        ? body.createdBy.trim().slice(0, 128)
        : "unknown";
    const position =
      typeof body.position === "number" && Number.isFinite(body.position) ? Math.max(0, Math.floor(body.position)) : 0;

    const ref = await firestore.collection("organizationFieldOptions").add({
      type,
      label,
      position,
      createdBy,
      createdAt: FieldValue.serverTimestamp(),
    });
    const snap = await ref.get();
    const data = snap.data();
    sendJson(res, origin, 201, {
      option: {
        id: snap.id,
        type: data.type,
        label: data.label,
        position: data.position ?? 0,
        createdBy: data.createdBy ?? "",
      },
    });
    return true;
  }

  applyCors(res, origin);
  res.writeHead(405, { "Content-Type": "application/json; charset=utf-8", ...corsHeaders(origin) });
  res.end(JSON.stringify({ error: "Method not allowed" }));
  return true;
}
