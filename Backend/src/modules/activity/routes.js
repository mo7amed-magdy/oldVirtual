import crypto from "node:crypto";
import {
  isActivityScreenshotsEnabled,
  isDesktopAgentEventIngestEnabled,
  isWebActivityCaptureEnabled,
} from "../../config/activity.js";
import { getAuthAdmin, getDb } from "../../config/firebase.js";
import { readIdToken } from "../../http/auth-token.js";
import { readJsonBody } from "../../http/read-json-body.js";
import { sendJson } from "../../http/response.js";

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

function parseDomain(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

function timestampMs(value) {
  if (!value) return 0;
  if (typeof value?.toDate === "function") return value.toDate().getTime();
  if (value instanceof Date) return value.getTime();
  const ms = Date.parse(String(value));
  return Number.isFinite(ms) ? ms : 0;
}

/** Avoid Firestore composite indexes: filter in query, sort in memory. */
async function fetchActivityDocs(db, collection, memberIdFilter, timeField, max = 500) {
  const snap =
    memberIdFilter && memberIdFilter !== "all"
      ? await db.collection(collection).where("member_id", "==", memberIdFilter).limit(max).get()
      : await db.collection(collection).limit(max).get();
  return [...snap.docs]
    .sort((a, b) => timestampMs(b.data()?.[timeField]) - timestampMs(a.data()?.[timeField]))
    .slice(0, max);
}

async function resolveMember(db, auth, idToken) {
  const decoded = await auth.verifyIdToken(idToken);
  const q = await db.collection("members").where("firebase_uid", "==", decoded.uid).limit(1).get();
  if (q.empty) return null;
  const doc = q.docs[0];
  const data = doc.data() || {};
  const first = typeof data.first_name === "string" ? data.first_name : "";
  const last = typeof data.last_name === "string" ? data.last_name : "";
  const name = `${first} ${last}`.trim() || "Unknown";
  const initials =
    name
      .split(/\s+/)
      .map((p) => p[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "??";
  return { memberId: doc.id, uid: decoded.uid, name, initials };
}

async function updateMemberTracking(db, memberId, trackingStatus) {
  const { upsertMemberPresence } = await import("../members/services/member-presence.service.js");
  await upsertMemberPresence(
    db,
    memberId,
    { tracking_status: trackingStatus, last_presence_at: new Date() },
    "activity",
  );
  await db.collection("members").doc(memberId).update({
    updated_at: new Date(),
    updated_by: "activity",
  });
}

async function findOpenSession(db, memberId) {
  const snap = await db.collection("activity_sessions").where("member_id", "==", memberId).limit(40).get();
  const open = snap.docs
    .filter((d) => d.data()?.ended_at == null)
    .sort((a, b) => timestampMs(b.data()?.started_at) - timestampMs(a.data()?.started_at));
  if (!open.length) return null;
  const doc = open[0];
  return { id: doc.id, ...doc.data() };
}

function normalizeSession(id, data) {
  return {
    id,
    memberId: data.member_id,
    status: data.status,
    startedAt: toIso(data.started_at),
    endedAt: toIso(data.ended_at),
    activeSeconds: typeof data.active_seconds === "number" ? data.active_seconds : 0,
    idleSeconds: typeof data.idle_seconds === "number" ? data.idle_seconds : 0,
    updatedAt: toIso(data.updated_at),
    screenshotsEnabled: isActivityScreenshotsEnabled(),
  };
}

/**
 * @param {import("node:http").IncomingMessage} req
 * @param {import("node:http").ServerResponse} res
 * @param {URL} url
 * @param {string|undefined} origin
 * @returns {Promise<boolean>}
 */
export async function routeActivity(req, res, url, origin) {
  const pn = url.pathname.replace(/^\/api\/v1\//, "/api/");
  if (!pn.startsWith("/api/activity")) return false;

  const auth = getAuthAdmin();
  const db = getDb();
  if (!auth || !db) {
    sendJson(res, origin, 503, { success: false, error: "Firebase is not configured." });
    return true;
  }

  if (pn === "/api/activity/session" && req.method === "GET") {
    const idToken = readIdToken(req, url);
    if (!idToken) {
      sendJson(res, origin, 401, { success: false, error: "Authorization Bearer token is required" });
      return true;
    }
    try {
      const member = await resolveMember(db, auth, idToken);
      if (!member) {
        sendJson(res, origin, 404, { success: false, error: "Member not found" });
        return true;
      }
      const open = await findOpenSession(db, member.memberId);
      sendJson(res, origin, 200, {
        success: true,
        data: open ? normalizeSession(open.id, open) : null,
      });
    } catch (e) {
      sendJson(res, origin, 401, { success: false, error: e instanceof Error ? e.message : "Unauthorized" });
    }
    return true;
  }

  if (pn === "/api/activity/session" && req.method === "POST") {
    let body;
    try {
      body = await readJsonBody(req);
    } catch (e) {
      sendJson(res, origin, 400, { success: false, error: e instanceof Error ? e.message : "Invalid body" });
      return true;
    }
    const idToken = readIdToken(req, url, body);
    const action = typeof body.action === "string" ? body.action.trim().toLowerCase() : "";
    const activeSeconds = typeof body.activeSeconds === "number" ? Math.max(0, Math.floor(body.activeSeconds)) : undefined;
    const idleSeconds = typeof body.idleSeconds === "number" ? Math.max(0, Math.floor(body.idleSeconds)) : undefined;
    if (!idToken) {
      sendJson(res, origin, 401, { success: false, error: "Authorization Bearer token is required" });
      return true;
    }
  const allowed = new Set(["start", "idle", "resume", "stop", "sync"]);
    if (!allowed.has(action)) {
      sendJson(res, origin, 400, { success: false, error: "action must be start, idle, resume, stop, or sync" });
      return true;
    }
    try {
      const member = await resolveMember(db, auth, idToken);
      if (!member) {
        sendJson(res, origin, 404, { success: false, error: "Member not found" });
        return true;
      }

      const now = new Date();
      let open = await findOpenSession(db, member.memberId);

      if (action === "start") {
        if (!open) {
          const id = crypto.randomUUID();
          const row = {
            id,
            member_id: member.memberId,
            status: "active",
            started_at: now,
            ended_at: null,
            active_seconds: 0,
            idle_seconds: 0,
            updated_at: now,
          };
          await db.collection("activity_sessions").doc(id).set(row);
          open = row;
        } else if (open.status !== "active") {
          await db.collection("activity_sessions").doc(open.id).update({
            status: "active",
            updated_at: now,
            ...(activeSeconds !== undefined ? { active_seconds: activeSeconds } : {}),
            ...(idleSeconds !== undefined ? { idle_seconds: idleSeconds } : {}),
          });
          open.status = "active";
        }
        await updateMemberTracking(db, member.memberId, "active");
      } else if (action === "idle") {
        if (open) {
          await db.collection("activity_sessions").doc(open.id).update({
            status: "idle",
            updated_at: now,
            ...(activeSeconds !== undefined ? { active_seconds: activeSeconds } : {}),
            ...(idleSeconds !== undefined ? { idle_seconds: idleSeconds } : {}),
          });
          open.status = "idle";
        }
        await updateMemberTracking(db, member.memberId, "idle");
      } else if (action === "resume") {
        if (open) {
          await db.collection("activity_sessions").doc(open.id).update({
            status: "active",
            updated_at: now,
            ...(activeSeconds !== undefined ? { active_seconds: activeSeconds } : {}),
            ...(idleSeconds !== undefined ? { idle_seconds: idleSeconds } : {}),
          });
          open.status = "active";
        } else {
          const id = crypto.randomUUID();
          const row = {
            id,
            member_id: member.memberId,
            status: "active",
            started_at: now,
            ended_at: null,
            active_seconds: activeSeconds ?? 0,
            idle_seconds: idleSeconds ?? 0,
            updated_at: now,
          };
          await db.collection("activity_sessions").doc(id).set(row);
          open = row;
        }
        await updateMemberTracking(db, member.memberId, "active");
      } else if (action === "stop") {
        if (open) {
          await db.collection("activity_sessions").doc(open.id).update({
            status: "stopped",
            ended_at: now,
            updated_at: now,
            ...(activeSeconds !== undefined ? { active_seconds: activeSeconds } : {}),
            ...(idleSeconds !== undefined ? { idle_seconds: idleSeconds } : {}),
          });
          open = null;
        }
        await updateMemberTracking(db, member.memberId, "online");
      } else if (action === "sync" && open) {
        await db.collection("activity_sessions").doc(open.id).update({
          updated_at: now,
          ...(activeSeconds !== undefined ? { active_seconds: activeSeconds } : {}),
          ...(idleSeconds !== undefined ? { idle_seconds: idleSeconds } : {}),
        });
      }

      sendJson(res, origin, 200, {
        success: true,
        data: open ? normalizeSession(open.id, open) : null,
      });
    } catch (e) {
      console.error("[activity/session POST]", e);
      sendJson(res, origin, 500, { success: false, error: e instanceof Error ? e.message : "Session update failed" });
    }
    return true;
  }

  if (pn === "/api/activity/events" && req.method === "POST") {
    let body;
    try {
      body = await readJsonBody(req);
    } catch (e) {
      sendJson(res, origin, 400, { success: false, error: e instanceof Error ? e.message : "Invalid body" });
      return true;
    }
    const idToken = readIdToken(req, url, body);
    const sessionId = typeof body.sessionId === "string" ? body.sessionId : "";
    const events = Array.isArray(body.events) ? body.events : [];
    if (!idToken || !sessionId) {
      sendJson(res, origin, 401, { success: false, error: "Authorization Bearer token and sessionId are required" });
      return true;
    }
    try {
      const member = await resolveMember(db, auth, idToken);
      if (!member) {
        sendJson(res, origin, 404, { success: false, error: "Member not found" });
        return true;
      }
      const sessionSnap = await db.collection("activity_sessions").doc(sessionId).get();
      if (!sessionSnap.exists || sessionSnap.data()?.member_id !== member.memberId) {
        sendJson(res, origin, 404, { success: false, error: "Session not found" });
        return true;
      }

      const source = typeof body.source === "string" ? body.source : "web";
      if (source === "agent" && !isDesktopAgentEventIngestEnabled()) {
        sendJson(res, origin, 200, {
          success: true,
          data: { inserted: 0, skipped: "desktop_agent_ingest_disabled" },
        });
        return true;
      }

      const batch = db.batch();
      const now = new Date();
      let count = 0;

      for (const ev of events.slice(0, 50)) {
        if (!ev || typeof ev !== "object") continue;
        const type = typeof ev.type === "string" ? ev.type : "";
        const id = crypto.randomUUID();

        if (type === "screenshot") {
          if (source === "agent" && !isDesktopAgentEventIngestEnabled()) continue;
          if (source !== "agent" && !isWebActivityCaptureEnabled()) continue;
          const imageData =
            typeof ev.imageData === "string"
              ? ev.imageData
              : typeof ev.image_data === "string"
                ? ev.image_data
                : "";
          if (!imageData || imageData.length > 900_000) continue;
          batch.set(db.collection("activity_screenshots").doc(id), {
            id,
            member_id: member.memberId,
            session_id: sessionId,
            image_data: imageData,
            app_name: typeof ev.appName === "string" ? ev.appName.slice(0, 200) : "Browser",
            page_title: typeof ev.pageTitle === "string" ? ev.pageTitle.slice(0, 300) : "",
            activity_level:
              typeof ev.activityLevel === "number"
                ? Math.max(0, Math.min(100, Math.floor(ev.activityLevel)))
                : 50,
            captured_at: now,
            source,
          });
          count++;
          continue;
        }
        if (type === "app") {
          batch.set(db.collection("activity_app_logs").doc(id), {
            id,
            member_id: member.memberId,
            session_id: sessionId,
            app_name: typeof ev.appName === "string" ? ev.appName.slice(0, 200) : "Unknown",
            page_title: typeof ev.pageTitle === "string" ? ev.pageTitle.slice(0, 300) : "",
            started_at: now,
            ended_at: null,
            duration_seconds: typeof ev.durationSeconds === "number" ? ev.durationSeconds : 30,
            source: typeof body.source === "string" ? body.source : "web",
          });
          count++;
        } else if (type === "url") {
          const urlStr = typeof ev.url === "string" ? ev.url.slice(0, 2000) : "";
          batch.set(db.collection("activity_url_logs").doc(id), {
            id,
            member_id: member.memberId,
            session_id: sessionId,
            url: urlStr,
            domain: parseDomain(urlStr),
            page_title: typeof ev.pageTitle === "string" ? ev.pageTitle.slice(0, 300) : "",
            visited_at: now,
            duration_seconds: typeof ev.durationSeconds === "number" ? ev.durationSeconds : 30,
            source: typeof body.source === "string" ? body.source : "web",
          });
          count++;
        }
      }

      if (count > 0) await batch.commit();
      sendJson(res, origin, 200, { success: true, data: { inserted: count } });
    } catch (e) {
      sendJson(res, origin, 500, { success: false, error: e instanceof Error ? e.message : "Event ingest failed" });
    }
    return true;
  }

  if (pn === "/api/activity/feed" && req.method === "GET") {
    const idToken = readIdToken(req, url);
    const feedType = (url.searchParams.get("type") || "screenshots").toLowerCase();
    const memberIdFilter = url.searchParams.get("memberId") || "";
    if (!idToken) {
      sendJson(res, origin, 401, { success: false, error: "Authorization Bearer token is required" });
      return true;
    }
    try {
      const member = await resolveMember(db, auth, idToken);
      if (!member) {
        sendJson(res, origin, 404, { success: false, error: "Member not found" });
        return true;
      }

      const targetMemberId = memberIdFilter || member.memberId;

      const membersSnap = await db.collection("members").limit(400).get();
      const memberMeta = new Map();
      for (const doc of membersSnap.docs) {
        const d = doc.data() || {};
        const first = typeof d.first_name === "string" ? d.first_name : "";
        const last = typeof d.last_name === "string" ? d.last_name : "";
        const name = `${first} ${last}`.trim() || "Unknown";
        const initials =
          name
            .split(/\s+/)
            .map((p) => p[0])
            .join("")
            .slice(0, 2)
            .toUpperCase() || "??";
        memberMeta.set(doc.id, { name, initials });
      }

      if (feedType === "screenshots") {
        if (!isActivityScreenshotsEnabled()) {
          sendJson(res, origin, 200, {
            success: true,
            data: [],
            members: [...memberMeta.entries()].map(([id, m]) => ({ id, ...m })),
            screenshotsEnabled: false,
            disabledReason:
              "Screenshot capture is only for task tracking (not enabled). Activity levels come from presence (mouse/keyboard) in the app.",
          });
          return true;
        }
        const docs = await fetchActivityDocs(db, "activity_screenshots", targetMemberId, "captured_at", 200);
        const rows = docs.map((doc) => {
          const d = doc.data();
          const meta = memberMeta.get(d.member_id) || { name: "Unknown", initials: "??" };
          const captured = toIso(d.captured_at);
          const date = captured ? new Date(captured) : new Date();
          return {
            id: doc.id,
            memberId: d.member_id,
            member: meta.name,
            avatar: meta.initials,
            project: "Active session",
            timestamp: date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
            time: date.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
            activityLevel: d.activity_level ?? 75,
            activeApp: d.app_name || "Browser",
            imageData: d.image_data || "",
            pageTitle: d.page_title || "",
          };
        });
        sendJson(res, origin, 200, { success: true, data: rows, members: [...memberMeta.entries()].map(([id, m]) => ({ id, ...m })) });
        return true;
      }

      if (feedType === "apps") {
        const docs = await fetchActivityDocs(db, "activity_app_logs", targetMemberId, "started_at", 500);
        const byApp = new Map();
        const byMember = new Map();

        for (const doc of docs) {
          const d = doc.data();
          const appName = d.app_name || "Unknown";
          const dur = typeof d.duration_seconds === "number" ? d.duration_seconds : 0;
          const meta = memberMeta.get(d.member_id) || { name: "Unknown", initials: "??" };

          const appRow = byApp.get(appName) || { name: appName, totalSeconds: 0, sessions: 0 };
          appRow.totalSeconds += dur;
          appRow.sessions += 1;
          byApp.set(appName, appRow);

          const memRow = byMember.get(d.member_id) || { member: meta.name, avatar: meta.initials, totalSeconds: 0, apps: new Map() };
          memRow.totalSeconds += dur;
          const appDur = memRow.apps.get(appName) || 0;
          memRow.apps.set(appName, appDur + dur);
          byMember.set(d.member_id, memRow);
        }

        const formatDur = (sec) => {
          const h = Math.floor(sec / 3600);
          const m = Math.floor((sec % 3600) / 60);
          return h > 0 ? `${h}h ${m}m` : `${m}m`;
        };

        const totalAll = [...byApp.values()].reduce((s, r) => s + r.totalSeconds, 0) || 1;
        const apps = [...byApp.values()]
          .sort((a, b) => b.totalSeconds - a.totalSeconds)
          .map((r, i) => ({
            id: String(i + 1),
            name: r.name,
            category: "neutral",
            totalTime: formatDur(r.totalSeconds),
            percentage: Math.round((r.totalSeconds / totalAll) * 100),
            trend: "neutral",
            trendValue: "0%",
            sessions: r.sessions,
          }));

        const memberRows = [...byMember.entries()].map(([id, r]) => {
          let topApp = "—";
          let topDur = 0;
          for (const [app, dur] of r.apps.entries()) {
            if (dur > topDur) {
              topDur = dur;
              topApp = app;
            }
          }
          return {
            memberId: id,
            member: r.member,
            avatar: r.avatar,
            productiveTime: formatDur(r.totalSeconds),
            productivePercent: 100,
            neutralTime: "0m",
            unproductiveTime: "0m",
            topApp,
          };
        });

        sendJson(res, origin, 200, { success: true, data: { apps, members: memberRows }, members: [...memberMeta.entries()].map(([id, m]) => ({ id, ...m })) });
        return true;
      }

      if (feedType === "urls") {
        const docs = await fetchActivityDocs(db, "activity_url_logs", targetMemberId, "visited_at", 500);
        const byUrl = new Map();

        for (const doc of docs) {
          const d = doc.data();
          const key = d.url || d.domain || doc.id;
          const dur = typeof d.duration_seconds === "number" ? d.duration_seconds : 0;
          const row = byUrl.get(key) || {
            domain: d.domain || parseDomain(d.url || ""),
            url: d.url || "",
            totalSeconds: 0,
            visits: 0,
            lastVisit: toIso(d.visited_at),
          };
          row.totalSeconds += dur;
          row.visits += 1;
          if (toIso(d.visited_at) > (row.lastVisit || "")) row.lastVisit = toIso(d.visited_at);
          byUrl.set(key, row);
        }

        const formatDur = (sec) => {
          const h = Math.floor(sec / 3600);
          const m = Math.floor((sec % 3600) / 60);
          const s = sec % 60;
          if (h > 0) return `${h}h ${m}m`;
          if (m > 0) return `${m}m ${s}s`;
          return `${s}s`;
        };

        const urls = [...byUrl.values()]
          .sort((a, b) => b.totalSeconds - a.totalSeconds)
          .map((r, i) => ({
            id: String(i + 1),
            domain: r.domain,
            url: r.url,
            category: "neutral",
            totalTime: formatDur(r.totalSeconds),
            visits: r.visits,
            avgTime: formatDur(Math.round(r.totalSeconds / Math.max(1, r.visits))),
            lastVisit: r.lastVisit ? new Date(r.lastVisit).toLocaleString() : "",
          }));

        sendJson(res, origin, 200, { success: true, data: urls, members: [...memberMeta.entries()].map(([id, m]) => ({ id, ...m })) });
        return true;
      }

      sendJson(res, origin, 400, { success: false, error: "type must be screenshots, apps, or urls" });
    } catch (e) {
      console.error("[activity/feed]", e);
      sendJson(res, origin, 500, { success: false, error: e instanceof Error ? e.message : "Feed failed" });
    }
    return true;
  }

  if (pn === "/api/activity/agent/register" && req.method === "POST") {
    let body;
    try {
      body = await readJsonBody(req);
    } catch (e) {
      sendJson(res, origin, 400, { success: false, error: e instanceof Error ? e.message : "Invalid body" });
      return true;
    }
    const idToken = readIdToken(req, url, body);
    if (!idToken) {
      sendJson(res, origin, 401, { success: false, error: "Authorization Bearer token is required" });
      return true;
    }
    try {
      const member = await resolveMember(db, auth, idToken);
      if (!member) {
        sendJson(res, origin, 404, { success: false, error: "Member not found" });
        return true;
      }
      await db.collection("members").doc(member.memberId).update({
        ...(body?.source === "web"
          ? { web_capture_linked_at: new Date(), updated_by: "web" }
          : { desktop_agent_linked_at: new Date(), updated_by: "agent" }),
        updated_at: new Date(),
      });
      sendJson(res, origin, 200, { success: true, data: { memberId: member.memberId } });
    } catch (e) {
      sendJson(res, origin, 401, { success: false, error: e instanceof Error ? e.message : "Unauthorized" });
    }
    return true;
  }

  return false;
}
