import { COLLECTIONS } from "../../models/index.js";
import { getAll, create, update, remove } from "../shared/crud-helpers.js";
import { sendSuccess, sendError, sendDeleted, handleJsonBody, formatFirestoreDate } from "../shared/http-utils.js";

function mapCommentDoc(id, data) {
  return {
    id,
    taskId: data.task_id || "",
    body: data.body || "",
    createdAt: formatFirestoreDate(data.created_at),
    createdBy: data.created_by || "",
    updatedBy: data.updated_by || "",
  };
}

export async function routeGetTaskComments(req, res, url, db, origin) {
  try {
    const taskId = url.searchParams.get("task_id");
    const where = taskId ? { task_id: taskId } : {};
    const data = await getAll(db, COLLECTIONS.TASK_COMMENTS, { orderBy: "created_at", order: "desc", where });
    sendSuccess(res, origin, data.map(d => mapCommentDoc(d.id, d)));
    return true;
  } catch (error) {
    sendError(res, origin, error);
    return true;
  }
}

export async function routeCreateTaskComment(req, res, url, db, origin) {
  try {
    const body = await handleJsonBody(req);
    const data = await create(db, COLLECTIONS.TASK_COMMENTS, {
      task_id: body.taskId || "",
      body: body.body || "",
    }, body.createdBy);
    sendSuccess(res, origin, mapCommentDoc(data.id, data), 201);
    return true;
  } catch (error) {
    sendError(res, origin, error);
    return true;
  }
}

export async function routeUpdateTaskComment(req, res, url, db, origin, id) {
  try {
    const body = await handleJsonBody(req);
    const updates = {};
    if (body.body !== undefined) updates.body = body.body;
    
    const data = await update(db, COLLECTIONS.TASK_COMMENTS, id, updates, body.updatedBy);
    sendSuccess(res, origin, mapCommentDoc(id, data));
    return true;
  } catch (error) {
    sendError(res, origin, error);
    return true;
  }
}

export async function routeDeleteTaskComment(req, res, url, db, origin, id) {
  try {
    await remove(db, COLLECTIONS.TASK_COMMENTS, id);
    sendDeleted(res, origin);
    return true;
  } catch (error) {
    sendError(res, origin, error);
    return true;
  }
}
