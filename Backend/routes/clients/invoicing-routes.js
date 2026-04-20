import { COLLECTIONS } from "../../models/index.js";
import { getAll, create, update } from "../shared/crud-helpers.js";
import { sendSuccess, sendError, sendNotFound, handleJsonBody, formatFirestoreDate } from "../shared/http-utils.js";

function mapInvoicingDoc(id, data) {
  return {
    id,
    clientId: data.client_id || "",
    customForClient: data.custom_for_client || false,
    notes: data.notes || "",
    netTermsDays: data.net_terms_days || 0,
    taxRate: data.tax_rate || 0,
    autoInvoicing: data.auto_invoicing || false,
    autoInvoiceAmountBasedOn: data.auto_invoice_amount_based_on || "",
    autoInvoiceFrequency: data.auto_invoice_frequency || "",
    autoInvoiceDelayDays: data.auto_invoice_delay_days || 0,
    autoInvoiceReminderDays: data.auto_invoice_reminder_days || 0,
    autoInvoiceLineItems: data.auto_invoice_line_items || "",
    includeNonBillableTime: data.include_non_billable_time || false,
    includeExpenses: data.include_expenses || false,
    createdAt: formatFirestoreDate(data.created_at),
    updatedAt: formatFirestoreDate(data.updated_at),
    createdBy: data.created_by || "",
    updatedBy: data.updated_by || "",
  };
}

export async function routeGetClientInvoicing(req, res, url, db, origin) {
  try {
    const clientId = url.searchParams.get("client_id");
    const data = await getAll(db, COLLECTIONS.CLIENT_INVOICING, { 
      limit: 1,
      where: clientId ? { client_id: clientId } : {} 
    });
    if (data.length === 0) {
      sendNotFound(res, origin, "Invoicing settings not found");
      return true;
    }
    sendSuccess(res, origin, mapInvoicingDoc(data[0].id, data[0]));
    return true;
  } catch (error) {
    sendError(res, origin, error);
    return true;
  }
}

export async function routeCreateClientInvoicing(req, res, url, db, origin) {
  try {
    const body = await handleJsonBody(req);
    const data = await create(db, COLLECTIONS.CLIENT_INVOICING, {
      client_id: body.clientId || "",
      custom_for_client: body.customForClient || false,
      notes: body.notes || "",
      net_terms_days: body.netTermsDays || 0,
      tax_rate: body.taxRate || 0,
      auto_invoicing: body.autoInvoicing || false,
      auto_invoice_amount_based_on: body.autoInvoiceAmountBasedOn || "",
      auto_invoice_frequency: body.autoInvoiceFrequency || "",
      auto_invoice_delay_days: body.autoInvoiceDelayDays || 0,
      auto_invoice_reminder_days: body.autoInvoiceReminderDays || 0,
      auto_invoice_line_items: body.autoInvoiceLineItems || "",
      include_non_billable_time: body.includeNonBillableTime || false,
      include_expenses: body.includeExpenses || false,
    }, body.createdBy);
    sendSuccess(res, origin, mapInvoicingDoc(data.id, data), 201);
    return true;
  } catch (error) {
    sendError(res, origin, error);
    return true;
  }
}

export async function routeUpdateClientInvoicing(req, res, url, db, origin, id) {
  try {
    const body = await handleJsonBody(req);
    const updates = {};
    if (body.customForClient !== undefined) updates.custom_for_client = body.customForClient;
    if (body.notes !== undefined) updates.notes = body.notes;
    if (body.netTermsDays !== undefined) updates.net_terms_days = body.netTermsDays;
    if (body.taxRate !== undefined) updates.tax_rate = body.taxRate;
    if (body.autoInvoicing !== undefined) updates.auto_invoicing = body.autoInvoicing;
    if (body.autoInvoiceAmountBasedOn !== undefined) updates.auto_invoice_amount_based_on = body.autoInvoiceAmountBasedOn;
    if (body.autoInvoiceFrequency !== undefined) updates.auto_invoice_frequency = body.autoInvoiceFrequency;
    if (body.autoInvoiceDelayDays !== undefined) updates.auto_invoice_delay_days = body.autoInvoiceDelayDays;
    if (body.autoInvoiceReminderDays !== undefined) updates.auto_invoice_reminder_days = body.autoInvoiceReminderDays;
    if (body.autoInvoiceLineItems !== undefined) updates.auto_invoice_line_items = body.autoInvoiceLineItems;
    if (body.includeNonBillableTime !== undefined) updates.include_non_billable_time = body.includeNonBillableTime;
    if (body.includeExpenses !== undefined) updates.include_expenses = body.includeExpenses;
    
    const data = await update(db, COLLECTIONS.CLIENT_INVOICING, id, updates, body.updatedBy);
    sendSuccess(res, origin, mapInvoicingDoc(id, data));
    return true;
  } catch (error) {
    sendError(res, origin, error);
    return true;
  }
}
