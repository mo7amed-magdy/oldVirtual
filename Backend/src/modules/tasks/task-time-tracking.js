import crypto from "node:crypto";
import { createNotification } from "../notifications/service.js";
import { getMemberAncestors, getVisibleMemberIds } from "../member-relationships/service.js";
import { resolveMemberRoleName } from "../activity/activity-scope.js";

const MANAGEMENT_ROLES = new Set(["owner", "superadmin", "admin", "supermanager", "manager"]);
const LEADERSHIP_ROLES = new Set(["owner", "superadmin", "admin", "supermanager"]);

function normalizeRole(roleName) {
  return String(roleName || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "");
}

function toIso(value) {
  if (!value) return null;
  if (typeof value?.toDate === "function") return value.toDate().toISOString();
  if (value instanceof Date) return value.toISOString();
  if (typeof value === "string") {
    const ms = Date.parse(value);
    if (Number.isFinite(ms)) return new Date(ms).toISOString();
  }
  return null;
}

export function estimateTaskDurationSeconds(taskData) {
  if (!taskData) return null;
  const hoursPerDay = Number(taskData.duration_hours_per_day ?? taskData.durationHoursPerDay ?? 0);
  const days = Number(taskData.duration_days ?? taskData.durationDays ?? 0);
  if (hoursPerDay > 0 && days > 0) return Math.floor(days * hoursPerDay * 3600);
  if (hoursPerDay > 0) return Math.floor(hoursPerDay * 3600);
  return null;
}

export function isManagementRole(roleName) {
  return MANAGEMENT_ROLES.has(normalizeRole(roleName));
}

function normalizeTracking(doc) {
  const d = doc.data ? doc.data() : doc;
  const id = doc.id ?? d.id;
  return {
    id,
    taskId: d.task_id,
    userId: d.user_id,
    projectId: d.project_id ?? null,
    activeSeconds: typeof d.active_seconds === "number" ? d.active_seconds : 0,
    idleSeconds: typeof d.idle_seconds === "number" ? d.idle_seconds : 0,
    startedAt: toIso(d.started_at),
    lastActivityAt: toIso(d.last_activity_at),
    sessionId: d.session_id ?? null,
    reviewNotes: d.review_notes ?? "",
    createdAt: toIso(d.created_at),
    updatedAt: toIso(d.updated_at),
  };
}

async function findTrackingDoc(db, taskId, userId) {
  const snap = await db
    .collection("task_time_tracking")
    .where("task_id", "==", taskId)
    .where("user_id", "==", userId)
    .limit(1)
    .get();
  if (snap.empty) return null;
  return snap.docs[0];
}

async function getDirectParentIds(db, memberId) {
  const snap = await db
    .collection("member_relationships")
    .where("child_member_id", "==", memberId)
    .limit(20)
    .get();
  return snap.docs.map((d) => d.data()?.parent_member_id).filter(Boolean);
}

async function getProjectMemberIds(db, projectId) {
  if (!projectId) return [];
  const snap = await db
    .collection("project_members")
    .where("project_id", "==", projectId)
    .limit(200)
    .get()
    .catch(() => ({ docs: [] }));
  return snap.docs?.map((d) => d.data()?.member_id).filter(Boolean) ?? [];
}

async function getProjectLeadershipIds(db, projectId, excludeMemberId) {
  const memberIds = await getProjectMemberIds(db, projectId);
  const recipients = new Set();
  for (const memberId of memberIds) {
    if (memberId === excludeMemberId) continue;
    const role = normalizeRole(await resolveMemberRoleName(db, memberId));
    if (LEADERSHIP_ROLES.has(role)) recipients.add(memberId);
  }
  return [...recipients];
}

async function notifyRecipients(db, recipientIds, payload) {
  const unique = [...new Set(recipientIds.filter(Boolean))];
  await Promise.all(
    unique.map((recipient_id) =>
      createNotification(db, { recipient_id, ...payload }).catch(() => null),
    ),
  );
}

async function notifyStatusChange(db, { task, assigneeId, previousStatus, nextStatus, actorName }) {
  const taskTitle = task.title || "Task";
  const projectId = task.project_id ?? task.projectId ?? null;
  const link = projectId ? `pm-tasks?project=${projectId}` : "pm-tasks";

  if (nextStatus === "in_progress" && previousStatus !== "in_progress") {
    const parents = await getDirectParentIds(db, assigneeId);
    const projectLeaders = await getProjectLeadershipIds(db, projectId, assigneeId);
    await notifyRecipients(db, [...parents, ...projectLeaders], {
      type: "task_timer_started",
      title: "Task started",
      message: `${actorName} started working on "${taskTitle}".`,
      link,
    });
    return;
  }

  if (nextStatus === "in_review") {
    const parents = await getDirectParentIds(db, assigneeId);
    const ancestors = await getMemberAncestors(db, assigneeId);
    const projectLeaders = await getProjectLeadershipIds(db, projectId, assigneeId);
    const recipientIds = [
      ...parents,
      ...ancestors.map((a) => a.member_id),
      ...projectLeaders,
    ];
    await notifyRecipients(db, recipientIds, {
      type: "task_in_review",
      title: "Task ready for review",
      message: `"${taskTitle}" reached its estimated active time and is ready for review.`,
      link,
    });
    return;
  }

  if (nextStatus === "done") {
    await notifyRecipients(db, [assigneeId], {
      type: "task_completed",
      title: "Task completed",
      message: `"${taskTitle}" has been marked as completed.`,
      link,
    });
    const parents = await getDirectParentIds(db, assigneeId);
    const projectLeaders = await getProjectLeadershipIds(db, projectId, assigneeId);
    await notifyRecipients(db, [...parents, ...projectLeaders], {
      type: "task_completed_mgmt",
      title: "Task approved",
      message: `"${taskTitle}" was approved and marked completed.`,
      link,
    });
  }
}

async function updateTaskStatus(db, taskId, nextStatus, updatedBy) {
  const taskRef = db.collection("tasks").doc(taskId);
  const taskSnap = await taskRef.get();
  if (!taskSnap.exists) return null;
  const previousStatus = taskSnap.data()?.status ?? "todo";
  if (previousStatus === nextStatus) return { previousStatus, nextStatus, task: taskSnap.data() };

  const now = new Date();
  const patch = {
    status: nextStatus,
    updated_at: now,
    updated_by: updatedBy,
  };
  if (nextStatus === "done") {
    patch.completed = true;
  }
  await taskRef.update(patch);
  const updated = await taskRef.get();
  return { previousStatus, nextStatus, task: updated.data() };
}

/**
 * Sync timer counters for a task. Backend is source of truth.
 * @param {import("firebase-admin/firestore").Firestore} db
 */
export async function syncTaskTimeTracking(db, {
  taskId,
  userId,
  userName,
  action,
  activeSeconds,
  idleSeconds,
  sessionId,
}) {
  const taskSnap = await db.collection("tasks").doc(taskId).get();
  if (!taskSnap.exists) {
    throw new Error("Task not found");
  }
  const task = taskSnap.data();
  const projectId = task.project_id ?? null;
  const now = new Date();

  let trackingDoc = await findTrackingDoc(db, taskId, userId);
  let previousTaskStatus = task.status ?? "todo";
  let statusChanged = false;

  const active = Math.max(0, Math.floor(activeSeconds ?? 0));
  const idle = Math.max(0, Math.floor(idleSeconds ?? 0));
  const estimatedSeconds = estimateTaskDurationSeconds(task);

  if (!trackingDoc) {
    const id = crypto.randomUUID();
    const row = {
      id,
      task_id: taskId,
      user_id: userId,
      project_id: projectId,
      active_seconds: active,
      idle_seconds: idle,
      started_at: action === "start" || action === "resume" ? now : null,
      last_activity_at: now,
      session_id: sessionId ?? null,
      review_notes: "",
      created_at: now,
      updated_at: now,
    };
    await db.collection("task_time_tracking").doc(id).set(row);
    trackingDoc = { id, data: () => row };
  } else {
    const patch = {
      active_seconds: active,
      idle_seconds: idle,
      last_activity_at: now,
      updated_at: now,
    };
    if (sessionId) patch.session_id = sessionId;
    if ((action === "start" || action === "resume") && !trackingDoc.data()?.started_at) {
      patch.started_at = now;
    }
    await db.collection("task_time_tracking").doc(trackingDoc.id).update(patch);
    trackingDoc = await db.collection("task_time_tracking").doc(trackingDoc.id).get();
  }

  if (action === "start" || action === "resume") {
    if (previousTaskStatus === "todo" || previousTaskStatus === "blocked") {
      const result = await updateTaskStatus(db, taskId, "in_progress", userId);
      if (result && result.previousStatus !== result.nextStatus) {
        statusChanged = true;
        previousTaskStatus = result.previousStatus;
        await notifyStatusChange(db, {
          task,
          assigneeId: userId,
          previousStatus: result.previousStatus,
          nextStatus: "in_progress",
          actorName: userName || "A team member",
        });
      }
    }
  }

  if (
    estimatedSeconds != null &&
    active >= estimatedSeconds &&
    (task.status === "in_progress" || task.status === "todo")
  ) {
    const result = await updateTaskStatus(db, taskId, "in_review", userId);
    if (result && result.previousStatus !== result.nextStatus) {
      statusChanged = true;
      await notifyStatusChange(db, {
        task,
        assigneeId: userId,
        previousStatus: result.previousStatus,
        nextStatus: "in_review",
        actorName: userName || "A team member",
      });
    }
  }

  const freshTaskSnap = await db.collection("tasks").doc(taskId).get();
  return {
    tracking: normalizeTracking(trackingDoc),
    taskStatus: freshTaskSnap.data()?.status ?? "todo",
    estimatedSeconds,
    progressPercent:
      estimatedSeconds && estimatedSeconds > 0
        ? Math.min(100, Math.round((active / estimatedSeconds) * 100))
        : null,
    statusChanged,
  };
}

export async function getTaskTimeTracking(db, taskId, userId) {
  const doc = await findTrackingDoc(db, taskId, userId);
  if (!doc) {
    return {
      tracking: null,
      activeSeconds: 0,
      idleSeconds: 0,
      taskStatus: "todo",
      estimatedSeconds: null,
      progressPercent: null,
    };
  }
  const taskSnap = await db.collection("tasks").doc(taskId).get();
  const estimatedSeconds = estimateTaskDurationSeconds(taskSnap.data());
  const tracking = normalizeTracking(doc);
  return {
    tracking,
    activeSeconds: tracking.activeSeconds,
    idleSeconds: tracking.idleSeconds,
    taskStatus: taskSnap.data()?.status ?? "todo",
    estimatedSeconds,
    progressPercent:
      estimatedSeconds && estimatedSeconds > 0
        ? Math.min(100, Math.round((tracking.activeSeconds / estimatedSeconds) * 100))
        : null,
  };
}

export async function getManagementTaskTrackingRows(db, viewerMemberId, viewerRole, filters = {}) {
  const visibleIds = await getVisibleMemberIds(db, viewerMemberId, viewerRole);
  const isPrivileged = visibleIds === null;

  let trackingSnap = await db.collection("task_time_tracking").limit(500).get();
  let rows = trackingSnap.docs.map((doc) => normalizeTracking(doc));

  if (!isPrivileged) {
    const allowed = new Set(visibleIds);
    rows = rows.filter((r) => allowed.has(r.userId));
  }

  const taskCache = new Map();
  const memberCache = new Map();
  const projectCache = new Map();

  async function loadTask(taskId) {
    if (taskCache.has(taskId)) return taskCache.get(taskId);
    const snap = await db.collection("tasks").doc(taskId).get();
    const data = snap.exists ? snap.data() : null;
    taskCache.set(taskId, data);
    return data;
  }

  async function loadMember(memberId) {
    if (memberCache.has(memberId)) return memberCache.get(memberId);
    const snap = await db.collection("members").doc(memberId).get();
    if (!snap.exists) {
      memberCache.set(memberId, { name: "Unknown" });
      return memberCache.get(memberId);
    }
    const d = snap.data();
    const name = `${d.first_name || ""} ${d.last_name || ""}`.trim() || "Unknown";
    memberCache.set(memberId, { name });
    return memberCache.get(memberId);
  }

  async function loadProject(projectId) {
    if (!projectId) return { name: "" };
    if (projectCache.has(projectId)) return projectCache.get(projectId);
    const snap = await db.collection("projects").doc(projectId).get();
    const name = snap.exists ? snap.data()?.name ?? "" : "";
    projectCache.set(projectId, { name });
    return projectCache.get(projectId);
  }

  const enriched = [];
  for (const row of rows) {
    const task = await loadTask(row.taskId);
    if (!task) continue;

    const member = await loadMember(row.userId);
    const project = await loadProject(row.projectId ?? task.project_id);
    const estimatedSeconds = estimateTaskDurationSeconds(task);
    const status = task.status ?? "todo";

    if (filters.projectId && row.projectId !== filters.projectId && task.project_id !== filters.projectId) {
      continue;
    }
    if (filters.memberId && row.userId !== filters.memberId) continue;
    if (filters.status && status !== filters.status) continue;

    enriched.push({
      ...row,
      employeeName: member.name,
      projectName: project.name,
      taskName: task.title ?? "",
      taskStatus: status,
      estimatedSeconds,
      progressPercent:
        estimatedSeconds && estimatedSeconds > 0
          ? Math.min(100, Math.round((row.activeSeconds / estimatedSeconds) * 100))
          : null,
    });
  }

  enriched.sort((a, b) => {
    const aMs = a.lastActivityAt ? Date.parse(a.lastActivityAt) : 0;
    const bMs = b.lastActivityAt ? Date.parse(b.lastActivityAt) : 0;
    return bMs - aMs;
  });

  return enriched;
}

export async function reviewTaskTracking(db, { taskId, reviewerId, reviewerName, decision, notes }) {
  const reviewerRole = await resolveMemberRoleName(db, reviewerId);
  if (!isManagementRole(reviewerRole)) {
    throw new Error("Only management roles can review tasks");
  }

  const taskSnap = await db.collection("tasks").doc(taskId).get();
  if (!taskSnap.exists) throw new Error("Task not found");
  const task = taskSnap.data();
  if ((task.status ?? "todo") !== "in_review") {
    throw new Error("Task is not in review");
  }

  const now = new Date();
  if (decision === "approve") {
    await db.collection("tasks").doc(taskId).update({
      status: "done",
      completed: true,
      review_state: "approved",
      reviewed_by: reviewerId,
      reviewed_at: now,
      updated_at: now,
      updated_by: reviewerId,
    });
    const assigneeId = task.assigned_to ?? task.assignedTo;
    if (assigneeId) {
      await notifyStatusChange(db, {
        task,
        assigneeId,
        previousStatus: "in_review",
        nextStatus: "done",
        actorName: reviewerName || "Management",
      });
    }
    const trackingDocs = await db.collection("task_time_tracking").where("task_id", "==", taskId).limit(20).get();
    await Promise.all(
      trackingDocs.docs.map((doc) =>
        doc.ref.update({
          review_notes: notes ?? "",
          updated_at: now,
        }),
      ),
    );
    return { taskStatus: "done" };
  }

  if (decision === "rework") {
    await db.collection("tasks").doc(taskId).update({
      status: "in_progress",
      review_state: "rejected",
      reviewed_by: reviewerId,
      reviewed_at: now,
      updated_at: now,
      updated_by: reviewerId,
    });
    const assigneeId = task.assigned_to ?? task.assignedTo;
    if (assigneeId) {
      await createNotification(db, {
        recipient_id: assigneeId,
        type: "task_returned",
        title: "Task returned for rework",
        message: notes
          ? `"${task.title}" was returned: ${notes}`
          : `"${task.title}" was returned for additional work.`,
        link: "pm-tasks",
      }).catch(() => null);
    }
    const trackingDocs = await db.collection("task_time_tracking").where("task_id", "==", taskId).limit(20).get();
    await Promise.all(
      trackingDocs.docs.map((doc) =>
        doc.ref.update({
          review_notes: notes ?? "",
          updated_at: now,
        }),
      ),
    );
    return { taskStatus: "in_progress" };
  }

  throw new Error("decision must be approve or rework");
}
