import { COLLECTIONS } from "../../models/index.js";
import { getAll, getById, create, update, remove } from "../shared/crud-helpers.js";
import { sendSuccess, sendError, sendNotFound, sendDeleted, handleJsonBody, formatFirestoreDate } from "../shared/http-utils.js";

function mapTaskDoc(id, data) {
  return {
    id,
    projectId: data.project_id || "",
    title: data.title || "",
    description: data.description || "",
    status: data.status || "todo",
    orderIndex: data.order_index || 0,
    assignedTo: data.assigned_to || "",
    dueDate: formatFirestoreDate(data.due_date),
    createdAt: formatFirestoreDate(data.created_at),
    createdBy: data.created_by || "",
    updatedBy: data.updated_by || "",
  };
}

export async function routeGetTasks(req, res, url, db, origin) {
  try {
    const projectId = url.searchParams.get("project_id");
    const status = url.searchParams.get("status");
    const assignedTo = url.searchParams.get("assigned_to");
    
    const where = {};
    if (projectId) where.project_id = projectId;
    if (status) where.status = status;
    if (assignedTo) where.assigned_to = assignedTo;
    
    const data = await getAll(db, COLLECTIONS.TASKS, { orderBy: "order_index", where });
    sendSuccess(res, origin, data.map(d => mapTaskDoc(d.id, d)));
    return true;
  } catch (error) {
    sendError(res, origin, error);
    return true;
  }
}

export async function routeGetTaskById(req, res, url, db, origin, id) {
  try {
    const data = await getById(db, COLLECTIONS.TASKS, id);
    if (!data) {
      sendNotFound(res, origin, "Task not found");
      return true;
    }
    sendSuccess(res, origin, mapTaskDoc(id, data));
    return true;
  } catch (error) {
    sendError(res, origin, error);
    return true;
  }
}

export async function routeCreateTask(req, res, url, db, origin) {
  try {
    const body = await handleJsonBody(req);
    const data = await create(db, COLLECTIONS.TASKS, {
      project_id: body.projectId || "",
      title: body.title || "",
      description: body.description || "",
      status: body.status || "todo",
      order_index: body.orderIndex || 0,
      assigned_to: body.assignedTo || "",
      due_date: body.dueDate ? new Date(body.dueDate) : null,
    }, body.createdBy);
    sendSuccess(res, origin, mapTaskDoc(data.id, data), 201);
    return true;
  } catch (error) {
    sendError(res, origin, error);
    return true;
  }
}

export async function routeUpdateTask(req, res, url, db, origin, id) {
  try {
    const body = await handleJsonBody(req);
    const updates = {};
    if (body.projectId !== undefined) updates.project_id = body.projectId;
    if (body.title !== undefined) updates.title = body.title;
    if (body.description !== undefined) updates.description = body.description;
    if (body.status !== undefined) updates.status = body.status;
    if (body.orderIndex !== undefined) updates.order_index = body.orderIndex;
    if (body.assignedTo !== undefined) updates.assigned_to = body.assignedTo;
    if (body.dueDate !== undefined) updates.due_date = body.dueDate ? new Date(body.dueDate) : null;
    
    const data = await update(db, COLLECTIONS.TASKS, id, updates, body.updatedBy);
    sendSuccess(res, origin, mapTaskDoc(id, data));
    return true;
  } catch (error) {
    sendError(res, origin, error);
    return true;
  }
}

export async function routeDeleteTask(req, res, url, db, origin, id) {
  try {
    // Cascade delete comments and attachments
    const commentsSnapshot = await db.collection(COLLECTIONS.TASK_COMMENTS)
      .where("task_id", "==", id).get();
    const attachmentsSnapshot = await db.collection(COLLECTIONS.TASK_ATTACHMENTS)
      .where("task_id", "==", id).get();
    
    const batch = db.batch();
    commentsSnapshot.docs.forEach(doc => batch.delete(doc.ref));
    attachmentsSnapshot.docs.forEach(doc => batch.delete(doc.ref));
    batch.delete(db.collection(COLLECTIONS.TASKS).doc(id));
    await batch.commit();
    
    sendDeleted(res, origin);
    return true;
  } catch (error) {
    sendError(res, origin, error);
    return true;
  }
}
