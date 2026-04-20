import { Timestamp } from "firebase-admin/firestore";
import { applyCors } from "../../middleware/cors.js";
import { sendJson, sendNoContent } from "../../utils/http.js";
import { readJsonBody } from "../../utils/json-body.js";

export function formatFirestoreDate(value) {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  return value ? new Date(value).toISOString() : null;
}

export async function handleJsonBody(req) {
  return readJsonBody(req);
}

export function sendSuccess(res, origin, data, status = 200) {
  applyCors(res, origin);
  sendJson(res, origin, status, { success: true, data });
}

export function sendError(res, origin, error, status = 500) {
  applyCors(res, origin);
  sendJson(res, origin, status, { success: false, error: error.message || error });
}

export function sendNotFound(res, origin, message = "Not found") {
  applyCors(res, origin);
  sendJson(res, origin, 404, { success: false, error: message });
}

export function sendDeleted(res, origin) {
  applyCors(res, origin);
  sendNoContent(res, origin);
}

export function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

export function buildInitials(name) {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
  return initials || "NA";
}
