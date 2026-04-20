import { COLLECTIONS, generateUUID, now } from "../../models/index.js";
import { formatFirestoreDate, sendSuccess, sendError, sendNotFound, sendDeleted, handleJsonBody } from "./http-utils.js";

export async function getAll(db, collectionName, options = {}) {
  const { orderBy = "created_at", order = "desc", limit = 100, where = {} } = options;
  let query = db.collection(collectionName);
  
  Object.entries(where).forEach(([field, value]) => {
    if (value !== undefined && value !== null) {
      query = query.where(field, "==", value);
    }
  });
  
  const snapshot = await query.orderBy(orderBy, order).limit(limit).get();
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
}

export async function getById(db, collectionName, id) {
  const doc = await db.collection(collectionName).doc(id).get();
  return doc.exists ? { id: doc.id, ...doc.data() } : null;
}

export async function create(db, collectionName, data, userId = "") {
  const newData = {
    id: generateUUID(),
    ...data,
    created_at: now(),
    created_by: userId,
    updated_by: "",
  };
  await db.collection(collectionName).doc(newData.id).set(newData);
  return newData;
}

export async function update(db, collectionName, id, updates, userId = "") {
  const data = {
    ...updates,
    updated_at: now(),
    updated_by: userId,
  };
  delete data.id;
  await db.collection(collectionName).doc(id).update(data);
  return getById(db, collectionName, id);
}

export async function remove(db, collectionName, id) {
  await db.collection(collectionName).doc(id).delete();
}

export async function queryWhere(db, collectionName, field, value) {
  const snapshot = await db.collection(collectionName).where(field, "==", value).get();
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
}
