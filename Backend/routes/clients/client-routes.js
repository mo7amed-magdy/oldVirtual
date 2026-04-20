import { COLLECTIONS } from "../../models/index.js";
import { getAll, getById, create, update, remove } from "../shared/crud-helpers.js";
import { sendSuccess, sendError, sendNotFound, sendDeleted, handleJsonBody, formatFirestoreDate } from "../shared/http-utils.js";

function mapClientDoc(id, data) {
  return {
    id,
    name: data.name || "Unnamed Client",
    memberId: data.member_id || "",
    streetAddress: data.street_address || "",
    city: data.city || "",
    state: data.state || "",
    zip: data.zip || "",
    country: data.country || "",
    phoneNumber: data.phone_number || "",
    emailAddresses: data.email_addresses || "",
    createdAt: formatFirestoreDate(data.created_at),
    updatedAt: formatFirestoreDate(data.updated_at),
    createdBy: data.created_by || "",
    updatedBy: data.updated_by || "",
  };
}

export async function routeGetClients(req, res, url, db, origin) {
  try {
    const data = await getAll(db, COLLECTIONS.CLIENTS, { orderBy: "created_at" });
    sendSuccess(res, origin, data.map(d => mapClientDoc(d.id, d)));
    return true;
  } catch (error) {
    sendError(res, origin, error);
    return true;
  }
}

export async function routeGetClientById(req, res, url, db, origin, id) {
  try {
    const data = await getById(db, COLLECTIONS.CLIENTS, id);
    if (!data) {
      sendNotFound(res, origin, "Client not found");
      return true;
    }
    sendSuccess(res, origin, mapClientDoc(id, data));
    return true;
  } catch (error) {
    sendError(res, origin, error);
    return true;
  }
}

export async function routeCreateClient(req, res, url, db, origin) {
  try {
    const body = await handleJsonBody(req);
    const data = await create(db, COLLECTIONS.CLIENTS, {
      member_id: body.memberId || "",
      name: body.name || "",
      street_address: body.streetAddress || "",
      city: body.city || "",
      state: body.state || "",
      zip: body.zip || "",
      country: body.country || "",
      phone_number: body.phoneNumber || "",
      email_addresses: body.emailAddresses || "",
    }, body.createdBy);
    sendSuccess(res, origin, mapClientDoc(data.id, data), 201);
    return true;
  } catch (error) {
    sendError(res, origin, error);
    return true;
  }
}

export async function routeUpdateClient(req, res, url, db, origin, id) {
  try {
    const body = await handleJsonBody(req);
    const updates = {};
    if (body.memberId !== undefined) updates.member_id = body.memberId;
    if (body.name !== undefined) updates.name = body.name;
    if (body.streetAddress !== undefined) updates.street_address = body.streetAddress;
    if (body.city !== undefined) updates.city = body.city;
    if (body.state !== undefined) updates.state = body.state;
    if (body.zip !== undefined) updates.zip = body.zip;
    if (body.country !== undefined) updates.country = body.country;
    if (body.phoneNumber !== undefined) updates.phone_number = body.phoneNumber;
    if (body.emailAddresses !== undefined) updates.email_addresses = body.emailAddresses;
    
    const data = await update(db, COLLECTIONS.CLIENTS, id, updates, body.updatedBy);
    sendSuccess(res, origin, mapClientDoc(id, data));
    return true;
  } catch (error) {
    sendError(res, origin, error);
    return true;
  }
}

export async function routeDeleteClient(req, res, url, db, origin, id) {
  try {
    await remove(db, COLLECTIONS.CLIENTS, id);
    sendDeleted(res, origin);
    return true;
  } catch (error) {
    sendError(res, origin, error);
    return true;
  }
}
