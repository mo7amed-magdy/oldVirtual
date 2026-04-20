import { COLLECTIONS } from "../../models/index.js";
import { getAll, create, remove } from "../shared/crud-helpers.js";
import { sendSuccess, sendError, sendDeleted, handleJsonBody, formatFirestoreDate } from "../shared/http-utils.js";

function mapAttachmentDoc(id, data) {
  return {
    id,
    taskId: data.task_id || "",
    fileUrl: data.file_url || "",
    fileName: data.file_name || "",
    uploadedAt: formatFirestoreDate(data.uploaded_at),
    uploadedBy: data.uploaded_by || "",
  };
}

export async function routeGetTaskAttachments(req, res, url, db, origin) {
  try {
    const taskId = url.searchParams.get("task_id");
    const where = taskId ? { task_id: taskId } : {};
    const data = await getAll(db, COLLECTIONS.TASK_ATTACHMENTS, { orderBy: "uploaded_at", order: "desc", where });
    sendSuccess(res, origin, data.map(d => mapAttachmentDoc(d.id, d)));
    return true;
  } catch (error) {
    sendError(res, origin, error);
    return true;
  }
}

export async function routeCreateTaskAttachment(req, res, url, db, origin) {
  try {
    const body = await handleJsonBody(req);
    const data = await create(db, COLLECTIONS.TASK_ATTACHMENTS, {
      task_id: body.taskId || "",
      file_url: body.fileUrl || "",
      file_name: body.fileName || "",
    }, body.uploadedBy);
    sendSuccess(res, origin, mapAttachmentDoc(data.id, data), 201);
    return true;
  } catch (error) {
    sendError(res, origin, error);
    return true;
  }
}

export async function routeDeleteTaskAttachment(req, res, url, db, origin, id) {
  try {
    await remove(db, COLLECTIONS.TASK_ATTACHMENTS, id);
    sendDeleted(res, origin);
    return true;
  } catch (error) {
    sendError(res, origin, error);
    return true;
  }
}
