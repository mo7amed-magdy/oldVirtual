import { sendJson } from "../../http/response.js";
import { getAuthAdmin } from "../../config/firebase.js";
import { readIdToken } from "../../http/auth-token.js";
import { readJsonBody } from "../../http/read-json-body.js";
import { resolveMemberRoleName } from "../activity/activity-scope.js";
import {
  getTaskTimeTracking,
  getManagementTaskTrackingRows,
  isManagementRole,
  reviewTaskTracking,
  syncTaskTimeTracking,
} from "./task-time-tracking.js";

async function resolveMember(db, auth, idToken) {
  const decoded = await auth.verifyIdToken(idToken);
  const q = await db.collection("members").where("firebase_uid", "==", decoded.uid).limit(1).get();
  if (q.empty) return null;
  const doc = q.docs[0];
  const data = doc.data() || {};
  const first = typeof data.first_name === "string" ? data.first_name : "";
  const last = typeof data.last_name === "string" ? data.last_name : "";
  const name = `${first} ${last}`.trim() || "Unknown";
  return { memberId: doc.id, name };
}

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
  const auth = getAuthAdmin();

  if (pn === "/api/task-time-tracking/management" && req.method === "GET") {
    const idToken = readIdToken(req, url);
    if (!idToken || !auth) {
      sendJson(res, origin, 401, { success: false, error: "Authorization required" });
      return true;
    }
    try {
      const member = await resolveMember(db, auth, idToken);
      if (!member) {
        sendJson(res, origin, 404, { success: false, error: "Member not found" });
        return true;
      }
      const roleName = await resolveMemberRoleName(db, member.memberId);
      if (!isManagementRole(roleName)) {
        sendJson(res, origin, 403, { success: false, error: "Management access required" });
        return true;
      }
      const filters = {
        projectId: url.searchParams.get("projectId") || undefined,
        memberId: url.searchParams.get("memberId") || undefined,
        status: url.searchParams.get("status") || undefined,
      };
      const rows = await getManagementTaskTrackingRows(db, member.memberId, roleName, filters);
      sendJson(res, origin, 200, { success: true, data: rows });
    } catch (e) {
      console.error("[task-time-tracking/management]", e);
      sendJson(res, origin, 500, {
        success: false,
        error: e instanceof Error ? e.message : "Failed to load task tracking",
      });
    }
    return true;
  }

  const taskTrackingMatch = /^\/api\/tasks\/([^/]+)\/time-tracking$/.exec(pn);
  if (taskTrackingMatch && req.method === "GET") {
    const taskId = taskTrackingMatch[1];
    const idToken = readIdToken(req, url);
    if (!idToken || !auth) {
      sendJson(res, origin, 401, { success: false, error: "Authorization required" });
      return true;
    }
    try {
      const member = await resolveMember(db, auth, idToken);
      if (!member) {
        sendJson(res, origin, 404, { success: false, error: "Member not found" });
        return true;
      }
      const data = await getTaskTimeTracking(db, taskId, member.memberId);
      sendJson(res, origin, 200, { success: true, data });
    } catch (e) {
      console.error("[task-time-tracking/get]", e);
      sendJson(res, origin, 500, {
        success: false,
        error: e instanceof Error ? e.message : "Failed to load task tracking",
      });
    }
    return true;
  }

  if (taskTrackingMatch && req.method === "POST") {
    const taskId = taskTrackingMatch[1];
    let body;
    try {
      body = await readJsonBody(req);
    } catch (e) {
      sendJson(res, origin, 400, { success: false, error: e instanceof Error ? e.message : "Invalid body" });
      return true;
    }
    const idToken = readIdToken(req, url, body);
    if (!idToken || !auth) {
      sendJson(res, origin, 401, { success: false, error: "Authorization required" });
      return true;
    }
    const action = typeof body.action === "string" ? body.action.trim().toLowerCase() : "";
    const allowed = new Set(["start", "idle", "resume", "stop", "sync"]);
    if (!allowed.has(action)) {
      sendJson(res, origin, 400, { success: false, error: "Invalid action" });
      return true;
    }
    try {
      const member = await resolveMember(db, auth, idToken);
      if (!member) {
        sendJson(res, origin, 404, { success: false, error: "Member not found" });
        return true;
      }
      const activeSeconds =
        typeof body.activeSeconds === "number" ? Math.max(0, Math.floor(body.activeSeconds)) : 0;
      const idleSeconds =
        typeof body.idleSeconds === "number" ? Math.max(0, Math.floor(body.idleSeconds)) : 0;
      const data = await syncTaskTimeTracking(db, {
        taskId,
        userId: member.memberId,
        userName: member.name,
        action,
        activeSeconds,
        idleSeconds,
        sessionId: typeof body.sessionId === "string" ? body.sessionId : null,
      });
      sendJson(res, origin, 200, { success: true, data });
    } catch (e) {
      console.error("[task-time-tracking/sync]", e);
      sendJson(res, origin, 500, {
        success: false,
        error: e instanceof Error ? e.message : "Failed to sync task tracking",
      });
    }
    return true;
  }

  const taskReviewTrackingMatch = /^\/api\/tasks\/([^/]+)\/time-tracking\/review$/.exec(pn);
  if (taskReviewTrackingMatch && req.method === "POST") {
    const taskId = taskReviewTrackingMatch[1];
    let body;
    try {
      body = await readJsonBody(req);
    } catch (e) {
      sendJson(res, origin, 400, { success: false, error: e instanceof Error ? e.message : "Invalid body" });
      return true;
    }
    const idToken = readIdToken(req, url, body);
    if (!idToken || !auth) {
      sendJson(res, origin, 401, { success: false, error: "Authorization required" });
      return true;
    }
    const decision = typeof body.decision === "string" ? body.decision.trim().toLowerCase() : "";
    if (decision !== "approve" && decision !== "rework") {
      sendJson(res, origin, 400, { success: false, error: "decision must be approve or rework" });
      return true;
    }
    try {
      const member = await resolveMember(db, auth, idToken);
      if (!member) {
        sendJson(res, origin, 404, { success: false, error: "Member not found" });
        return true;
      }
      const result = await reviewTaskTracking(db, {
        taskId,
        reviewerId: member.memberId,
        reviewerName: member.name,
        decision,
        notes: typeof body.notes === "string" ? body.notes.trim() : "",
      });
      sendJson(res, origin, 200, { success: true, data: result });
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Review failed";
      const code = msg.includes("Only management") || msg.includes("not in review") ? 403 : 500;
      console.error("[task-time-tracking/review]", e);
      sendJson(res, origin, code, { success: false, error: msg });
    }
    return true;
  }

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

  const updateHoursMatch = /^\/api\/tasks\/([^/]+)\/hours\/([^/]+)$/.exec(pn);
  if (updateHoursMatch && req.method === "PUT") {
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
      const updateData = { updated_at: now };

      if (hours_spent !== undefined) updateData.hours_spent = Number(hours_spent);
      if (status !== undefined) {
        updateData.status = status;
        if (status === "submitted") updateData.submitted_at = now;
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

      const memberDoc = await db.collection("members").doc(reviewed_by).get();
      if (!memberDoc.exists) {
        sendJson(res, origin, 404, { success: false, error: "Reviewer not found" });
        return true;
      }

      const memberData = memberDoc.data();
      const memberRole = memberData.role_name || memberData.roleName || "";
      const reviewRoles = ["Manager", "Super Manager", "Admin", "Super Admin", "Owner"];
      if (!reviewRoles.includes(memberRole)) {
        sendJson(res, origin, 403, { success: false, error: "Only Manager+ roles can review tasks" });
        return true;
      }

      const taskRef = db.collection("tasks").doc(taskId);
      const taskDoc = await taskRef.get();
      if (!taskDoc.exists) {
        sendJson(res, origin, 404, { success: false, error: "Task not found" });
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
