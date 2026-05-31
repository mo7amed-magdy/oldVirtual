import { sendJson } from "../../http/response.js";

/**
 * @param {import("node:http").IncomingMessage} req
 * @param {import("node:http").ServerResponse} res
 * @param {URL} url
 * @param {import("firebase-admin/firestore").Firestore} db
 * @param {string|undefined} origin
 * @returns {Promise<boolean>}
 */
export async function routeTasks(req, res, url, db, origin) {
  const pn = url.pathname.replace(/^\/api\/v1\//, "/api/");

  // GET /api/tasks/:taskId/hours - Get all hours for a task
  const taskHoursMatch = /^\/api\/tasks\/([^/]+)\/hours$/.exec(pn);
  if (taskHoursMatch && req.method === "GET") {
    const taskId = taskHoursMatch[1];
    try {
      const hoursSnap = await db.collection("task_hours").where("task_id", "==", taskId).get();
      const data = hoursSnap.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      sendJson(res, origin, 200, { success: true, data });
    } catch (e) {
      console.error("[tasks/hours]", e);
      sendJson(res, origin, 500, {
        success: false,
        error: e instanceof Error ? e.message : "Failed to load task hours",
      });
    }
    return true;
  }

  // GET /api/tasks/:taskId/hours/:userId - Get hours for a specific user on a task
  const taskUserHoursMatch = /^\/api\/tasks\/([^/]+)\/hours\/([^/]+)$/.exec(pn);
  if (taskUserHoursMatch && req.method === "GET") {
    const taskId = taskUserHoursMatch[1];
    const userId = taskUserHoursMatch[2];
    try {
      const hoursSnap = await db
        .collection("task_hours")
        .where("task_id", "==", taskId)
        .where("user_id", "==", userId)
        .get();
      const data = hoursSnap.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      sendJson(res, origin, 200, { success: true, data });
    } catch (e) {
      console.error("[tasks/hours/user]", e);
      sendJson(res, origin, 500, {
        success: false,
        error: e instanceof Error ? e.message : "Failed to load task hours for user",
      });
    }
    return true;
  }

  // POST /api/tasks/:taskId/hours - Create hours for a task
  if (taskHoursMatch && req.method === "POST") {
    const taskId = taskHoursMatch[1];
    try {
      const body = await getRequestBody(req);
      const { user_id, hours_spent } = body;

      if (!user_id || !hours_spent) {
        sendJson(res, origin, 400, {
          success: false,
          error: "Missing required fields: user_id, hours_spent",
        });
        return true;
      }

      const newHoursRef = db.collection("task_hours").doc();
      const now = new Date().toISOString();

      await newHoursRef.set({
        id: newHoursRef.id,
        task_id: taskId,
        user_id,
        hours_spent: Number(hours_spent),
        status: "submitted",
        submitted_at: now,
        created_at: now,
        updated_at: now,
        created_by: user_id,
        updated_by: user_id,
      });

      const doc = await newHoursRef.get();
      sendJson(res, origin, 201, { success: true, data: { id: doc.id, ...doc.data() } });
    } catch (e) {
      console.error("[tasks/hours/create]", e);
      sendJson(res, origin, 500, {
        success: false,
        error: e instanceof Error ? e.message : "Failed to create task hours",
      });
    }
    return true;
  }

  // PUT /api/tasks/:taskId/hours/:hoursId - Update hours
  const updateHoursMatch = /^\/api\/tasks\/([^/]+)\/hours\/([^/]+)$/.exec(pn);
  if (updateHoursMatch && req.method === "PUT") {
    const taskId = updateHoursMatch[1];
    const hoursId = updateHoursMatch[2];
    try {
      const body = await getRequestBody(req);
      const { hours_spent, status } = body;

      const hoursRef = db.collection("task_hours").doc(hoursId);
      const hoursDoc = await hoursRef.get();

      if (!hoursDoc.exists) {
        sendJson(res, origin, 404, {
          success: false,
          error: "Task hours not found",
        });
        return true;
      }

      const now = new Date().toISOString();
      const updateData = {
        updated_at: now,
      };

      if (hours_spent !== undefined) {
        updateData.hours_spent = Number(hours_spent);
      }
      if (status !== undefined) {
        updateData.status = status;
        if (status === "submitted") {
          updateData.submitted_at = now;
        }
      }

      await hoursRef.update(updateData);

      const updatedDoc = await hoursRef.get();
      sendJson(res, origin, 200, { success: true, data: { id: updatedDoc.id, ...updatedDoc.data() } });
    } catch (e) {
      console.error("[tasks/hours/update]", e);
      sendJson(res, origin, 500, {
        success: false,
        error: e instanceof Error ? e.message : "Failed to update task hours",
      });
    }
    return true;
  }

  // POST /api/tasks/:taskId/review - Submit task review
  const taskReviewMatch = /^\/api\/tasks\/([^/]+)\/review$/.exec(pn);
  if (taskReviewMatch && req.method === "POST") {
    const taskId = taskReviewMatch[1];
    try {
      const body = await getRequestBody(req);
      const { decision, reviewed_by } = body;

      if (!decision || !reviewed_by) {
        sendJson(res, origin, 400, {
          success: false,
          error: "Missing required fields: decision, reviewed_by",
        });
        return true;
      }

      if (decision !== "approved" && decision !== "rejected") {
        sendJson(res, origin, 400, {
          success: false,
          error: "Decision must be either 'approved' or 'rejected'",
        });
        return true;
      }

      // Check if the reviewer has Manager+ role
      const memberDoc = await db.collection("members").doc(reviewed_by).get();
      if (!memberDoc.exists) {
        sendJson(res, origin, 404, {
          success: false,
          error: "Reviewer not found",
        });
        return true;
      }

      const memberData = memberDoc.data();
      const memberRole = memberData.role_name || memberData.roleName || "";

      // Define roles that can review tasks
      const reviewRoles = ["Manager", "Super Manager", "Admin", "Super Admin", "Owner"];
      if (!reviewRoles.includes(memberRole)) {
        sendJson(res, origin, 403, {
          success: false,
          error: "Only Manager+ roles can review tasks",
        });
        return true;
      }

      const taskRef = db.collection("tasks").doc(taskId);
      const taskDoc = await taskRef.get();

      if (!taskDoc.exists) {
        sendJson(res, origin, 404, {
          success: false,
          error: "Task not found",
        });
        return true;
      }

      const now = new Date().toISOString();
      await taskRef.update({
        review_state: decision,
        reviewed_by,
        reviewed_at: now,
        updated_at: now,
      });

      const updatedDoc = await taskRef.get();
      sendJson(res, origin, 200, { success: true, data: { id: updatedDoc.id, ...updatedDoc.data() } });
    } catch (e) {
      console.error("[tasks/review]", e);
      sendJson(res, origin, 500, {
        success: false,
        error: e instanceof Error ? e.message : "Failed to submit task review",
      });
    }
    return true;
  }

  return false;
}

/**
 * Helper function to parse request body
 * @param {import("node:http").IncomingMessage} req
 * @returns {Promise<any>}
 */
async function getRequestBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk.toString();
    });
    req.on("end", () => {
      try {
        resolve(JSON.parse(body));
      } catch (e) {
        reject(e);
      }
    });
    req.on("error", reject);
  });
}
