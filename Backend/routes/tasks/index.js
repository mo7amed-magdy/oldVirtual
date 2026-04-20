import { routeGetTasks, routeGetTaskById, routeCreateTask, routeUpdateTask, routeDeleteTask } from "./task-routes.js";
import { routeGetTaskComments, routeCreateTaskComment, routeUpdateTaskComment, routeDeleteTaskComment } from "./comment-routes.js";
import { routeGetTaskAttachments, routeCreateTaskAttachment, routeDeleteTaskAttachment } from "./attachment-routes.js";

export async function routeTasks(req, res, url, db, origin) {
  const path = url.pathname;
  const method = req.method;

  // Task routes
  if (path === "/api/tasks" && method === "GET") {
    return routeGetTasks(req, res, url, db, origin);
  }
  
  if (path === "/api/tasks" && method === "POST") {
    return routeCreateTask(req, res, url, db, origin);
  }
  
  if (path.startsWith("/api/tasks/") && method === "GET") {
    const id = path.slice("/api/tasks/".length);
    if (!id.includes("/")) {
      return routeGetTaskById(req, res, url, db, origin, id);
    }
  }
  
  if (path.startsWith("/api/tasks/") && method === "PUT") {
    const id = path.slice("/api/tasks/".length);
    if (!id.includes("/")) {
      return routeUpdateTask(req, res, url, db, origin, id);
    }
  }
  
  if (path.startsWith("/api/tasks/") && method === "DELETE") {
    const id = path.slice("/api/tasks/".length);
    if (!id.includes("/")) {
      return routeDeleteTask(req, res, url, db, origin, id);
    }
  }

  // Comment routes
  if (path === "/api/task-comments" && method === "GET") {
    return routeGetTaskComments(req, res, url, db, origin);
  }
  
  if (path === "/api/task-comments" && method === "POST") {
    return routeCreateTaskComment(req, res, url, db, origin);
  }
  
  if (path.startsWith("/api/task-comments/") && method === "PUT") {
    const id = path.slice("/api/task-comments/".length);
    return routeUpdateTaskComment(req, res, url, db, origin, id);
  }
  
  if (path.startsWith("/api/task-comments/") && method === "DELETE") {
    const id = path.slice("/api/task-comments/".length);
    return routeDeleteTaskComment(req, res, url, db, origin, id);
  }

  // Attachment routes
  if (path === "/api/task-attachments" && method === "GET") {
    return routeGetTaskAttachments(req, res, url, db, origin);
  }
  
  if (path === "/api/task-attachments" && method === "POST") {
    return routeCreateTaskAttachment(req, res, url, db, origin);
  }
  
  if (path.startsWith("/api/task-attachments/") && method === "DELETE") {
    const id = path.slice("/api/task-attachments/".length);
    return routeDeleteTaskAttachment(req, res, url, db, origin, id);
  }

  return false;
}
