import { COLLECTIONS } from "../../models/index.js";
import { getAll, create, update, remove } from "../shared/crud-helpers.js";
import { sendSuccess, sendError, sendDeleted, handleJsonBody, formatFirestoreDate } from "../shared/http-utils.js";

function mapBudgetDoc(id, data) {
  return {
    id,
    clientId: data.client_id || "",
    type: data.type || "",
    basedOn: data.based_on || "",
    cost: data.cost || 0,
    notifyAtPct: data.notify_at_pct || 0,
    resets: data.resets || "",
    startDate: formatFirestoreDate(data.start_date),
    createdAt: formatFirestoreDate(data.created_at),
    updatedAt: formatFirestoreDate(data.updated_at),
    createdBy: data.created_by || "",
    updatedBy: data.updated_by || "",
  };
}

export async function routeGetClientBudgets(req, res, url, db, origin) {
  try {
    const clientId = url.searchParams.get("client_id");
    const data = await getAll(db, COLLECTIONS.CLIENT_BUDGETS, { 
      where: clientId ? { client_id: clientId } : {} 
    });
    sendSuccess(res, origin, data.map(d => mapBudgetDoc(d.id, d)));
    return true;
  } catch (error) {
    sendError(res, origin, error);
    return true;
  }
}

export async function routeCreateClientBudget(req, res, url, db, origin) {
  try {
    const body = await handleJsonBody(req);
    const data = await create(db, COLLECTIONS.CLIENT_BUDGETS, {
      client_id: body.clientId || "",
      type: body.type || "",
      based_on: body.basedOn || "",
      cost: body.cost || 0,
      notify_at_pct: body.notifyAtPct || 0,
      resets: body.resets || "",
      start_date: body.startDate ? new Date(body.startDate) : null,
    }, body.createdBy);
    sendSuccess(res, origin, mapBudgetDoc(data.id, data), 201);
    return true;
  } catch (error) {
    sendError(res, origin, error);
    return true;
  }
}

export async function routeUpdateClientBudget(req, res, url, db, origin, id) {
  try {
    const body = await handleJsonBody(req);
    const updates = {};
    if (body.type !== undefined) updates.type = body.type;
    if (body.basedOn !== undefined) updates.based_on = body.basedOn;
    if (body.cost !== undefined) updates.cost = body.cost;
    if (body.notifyAtPct !== undefined) updates.notify_at_pct = body.notifyAtPct;
    if (body.resets !== undefined) updates.resets = body.resets;
    if (body.startDate !== undefined) updates.start_date = body.startDate ? new Date(body.startDate) : null;
    
    const data = await update(db, COLLECTIONS.CLIENT_BUDGETS, id, updates, body.updatedBy);
    sendSuccess(res, origin, mapBudgetDoc(id, data));
    return true;
  } catch (error) {
    sendError(res, origin, error);
    return true;
  }
}

export async function routeDeleteClientBudget(req, res, url, db, origin, id) {
  try {
    await remove(db, COLLECTIONS.CLIENT_BUDGETS, id);
    sendDeleted(res, origin);
    return true;
  } catch (error) {
    sendError(res, origin, error);
    return true;
  }
}
