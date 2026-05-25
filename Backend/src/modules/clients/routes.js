import { sendJson } from "../../http/response.js";
import {
  CLIENT_FORM_FIELDS,
  CLIENT_FORM_TABS,
  BUDGET_BASE_OPTIONS,
  BUDGET_RESET_OPTIONS,
  BUDGET_TYPE_OPTIONS,
  INVOICE_AMOUNT_BASIS_OPTIONS,
  INVOICE_FREQUENCY_OPTIONS,
  LINE_ITEM_OPTIONS,
} from "./services/form-config.js";
import {
  createClientWithDetails,
  getClientEditState,
  listClientsEnriched,
  resolveClientInvoicingSettings,
  updateClientWithDetails,
} from "./services/client-service.js";

function memberLabel(data) {
  const first = typeof data.first_name === "string" ? data.first_name : "";
  const last = typeof data.last_name === "string" ? data.last_name : "";
  const name = `${first} ${last}`.trim() || (typeof data.name === "string" ? data.name : "") || "Unknown";
  const initials =
    name
      .split(/\s+/)
      .map((p) => p[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "??";
  return { name, initials };
}

function isClientRole(role) {
  return String(role || "")
    .toLowerCase()
    .replace(/\s+/g, "") === "client";
}

async function readJsonBody(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const raw = Buffer.concat(chunks).toString("utf8");
  if (!raw.trim()) return {};
  try {
    return JSON.parse(raw);
  } catch {
    throw new Error("Invalid JSON body");
  }
}

/**
 * @param {import("node:http").IncomingMessage} req
 * @param {import("node:http").ServerResponse} res
 * @param {URL} url
 * @param {import("firebase-admin/firestore").Firestore} db
 * @param {string|undefined} origin
 * @returns {Promise<boolean>}
 */
export async function routeClients(req, res, url, db, origin) {
  const pn = url.pathname.replace(/^\/api\/v1\//, "/api/");

  if (pn === "/api/clients/form-config" && req.method === "GET") {
    try {
      const [membersSnap, projectsSnap, clientsSnap] = await Promise.all([
        db.collection("members").limit(500).get(),
        db.collection("projects").limit(500).get(),
        db.collection("clients").limit(500).get(),
      ]);

      const linkedMemberIds = new Set(
        clientsSnap.docs
          .map((doc) => {
            const row = doc.data() || {};
            return String(row.member_id ?? row.memberId ?? "").trim();
          })
          .filter(Boolean),
      );

      const clientMembers = membersSnap.docs
        .map((doc) => {
          const d = doc.data() || {};
          const roleName =
            typeof d.role_name === "string"
              ? d.role_name
              : typeof d.role === "string"
                ? d.role
                : "";
          if (!isClientRole(roleName)) return null;
          if (linkedMemberIds.has(doc.id)) return null;
          const { name, initials } = memberLabel(d);
          return { id: doc.id, label: name, initials };
        })
        .filter(Boolean)
        .sort((a, b) => a.label.localeCompare(b.label));

      const projects = projectsSnap.docs
        .map((doc) => {
          const d = doc.data() || {};
          const status = String(d.status ?? "active").toLowerCase();
          if (status === "archived" || status === "completed") return null;
          return {
            id: doc.id,
            label: typeof d.name === "string" && d.name.trim() ? d.name.trim() : "Unnamed project",
          };
        })
        .filter(Boolean)
        .sort((a, b) => a.label.localeCompare(b.label));

      sendJson(res, origin, 200, {
        success: true,
        data: {
          tabs: CLIENT_FORM_TABS,
          fields: CLIENT_FORM_FIELDS,
          options: {
            budgetTypes: BUDGET_TYPE_OPTIONS,
            budgetBases: BUDGET_BASE_OPTIONS,
            budgetResets: BUDGET_RESET_OPTIONS,
            frequencies: INVOICE_FREQUENCY_OPTIONS,
            amountBasis: INVOICE_AMOUNT_BASIS_OPTIONS,
            lineItems: LINE_ITEM_OPTIONS,
            clientMembers,
            projects,
          },
        },
      });
    } catch (e) {
      console.error("[clients/form-config]", e);
      sendJson(res, origin, 500, {
        success: false,
        error: e instanceof Error ? e.message : "Failed to load client form config",
      });
    }
    return true;
  }

  if (pn === "/api/clients/enriched" && req.method === "GET") {
    try {
      const data = await listClientsEnriched(db);
      sendJson(res, origin, 200, { success: true, data });
    } catch (e) {
      console.error("[clients/enriched]", e);
      sendJson(res, origin, 500, {
        success: false,
        error: e instanceof Error ? e.message : "Failed to load clients",
      });
    }
    return true;
  }

  const invoicingMatch = /^\/api\/clients\/([^/]+)\/invoicing$/.exec(pn);
  if (invoicingMatch && req.method === "GET") {
    const clientId = invoicingMatch[1];
    try {
      const data = await resolveClientInvoicingSettings(db, clientId);
      sendJson(res, origin, 200, { success: true, data });
    } catch (e) {
      const status = e instanceof Error && e.message === "Client not found" ? 404 : 400;
      sendJson(res, origin, status, {
        success: false,
        error: e instanceof Error ? e.message : "Failed to load client invoicing",
      });
    }
    return true;
  }

  const editStateMatch = /^\/api\/clients\/([^/]+)\/edit-state$/.exec(pn);
  if (editStateMatch && req.method === "GET") {
    const clientId = editStateMatch[1];
    try {
      const data = await getClientEditState(db, clientId);
      sendJson(res, origin, 200, { success: true, data });
    } catch (e) {
      const status = e instanceof Error && e.message === "Client not found" ? 404 : 400;
      sendJson(res, origin, status, {
        success: false,
        error: e instanceof Error ? e.message : "Failed to load client for edit",
      });
    }
    return true;
  }

  if (pn === "/api/clients/with-details" && req.method === "POST") {
    try {
      const body = await readJsonBody(req);
      const actorId = typeof body.actorMemberId === "string" ? body.actorMemberId : undefined;
      const data = await createClientWithDetails(db, body, actorId);
      sendJson(res, origin, 201, { success: true, data });
    } catch (e) {
      console.error("[clients/with-details POST]", e);
      sendJson(res, origin, 400, {
        success: false,
        error: e instanceof Error ? e.message : "Failed to create client",
      });
    }
    return true;
  }

  const withDetailsMatch = /^\/api\/clients\/([^/]+)\/with-details$/.exec(pn);
  if (withDetailsMatch && req.method === "PUT") {
    const clientId = withDetailsMatch[1];
    try {
      const body = await readJsonBody(req);
      const actorId = typeof body.actorMemberId === "string" ? body.actorMemberId : undefined;
      const data = await updateClientWithDetails(db, clientId, body, actorId);
      sendJson(res, origin, 200, { success: true, data });
    } catch (e) {
      console.error("[clients/with-details PUT]", e);
      const status = e instanceof Error && e.message === "Client not found" ? 404 : 400;
      sendJson(res, origin, status, {
        success: false,
        error: e instanceof Error ? e.message : "Failed to update client",
      });
    }
    return true;
  }

  return false;
}
