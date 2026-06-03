import { sendJson } from "../../http/response.js";
import { listClientsEnriched } from "../clients/services/client-service.js";
import { getOverviewCore, getOverviewPanels } from "./services/overview-service.js";
import { PROJECT_FORM_FIELDS, PROJECT_FORM_TABS } from "./form-config.js";

function memberLabel(data) {
  const first = typeof data.first_name === "string" ? data.first_name : "";
  const last = typeof data.last_name === "string" ? data.last_name : "";
  const name = `${first} ${last}`.trim() || (typeof data.name === "string" ? data.name : "") || "Unknown";
  const initials =
    name
      .split(/\s+/)
      .map((p) => p[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "??";
  return { name, initials };
}

function normalizeProjectRole(role) {
  const value = String(role || "")
    .trim()
    .toLowerCase();
  if (value === "managers" || value === "manager") return "manager";
  if (value === "users" || value === "user") return "user";
  if (value === "viewers" || value === "viewer") return "viewer";
  if (value === "members" || value === "member") return "member";
  return value || "member";
}

function toIso(value) {
  if (!value) return "";
  if (typeof value?.toDate === "function") return value.toDate().toISOString();
  if (value instanceof Date) return value.toISOString();
  return String(value);
}

/**
 * @param {import("node:http").IncomingMessage} req
 * @param {import("node:http").ServerResponse} res
 * @param {URL} url
 * @param {import("firebase-admin/firestore").Firestore} db
 * @param {string|undefined} origin
 * @returns {Promise<boolean>}
 */
export async function routeProjects(req, res, url, db, origin) {
  const pn = url.pathname.replace(/^\/api\/v1\//, "/api/");

  if (pn === "/api/projects/overview" && req.method === "GET") {
    try {
      const data = await getOverviewCore(db);
      sendJson(res, origin, 200, { success: true, data }, req);
    } catch (e) {
      console.error("[projects/overview]", e);
      sendJson(
        res,
        origin,
        500,
        { success: false, error: e instanceof Error ? e.message : "Failed to load project overview" },
        req,
      );
    }
    return true;
  }

  if (pn === "/api/projects/overview/panels" && req.method === "GET") {
    try {
      const taskLimit = Number.parseInt(url.searchParams.get("task_limit") ?? "80", 10);
      const data = await getOverviewPanels(db, { taskLimit });
      sendJson(res, origin, 200, { success: true, data }, req);
    } catch (e) {
      console.error("[projects/overview/panels]", e);
      sendJson(
        res,
        origin,
        500,
        {
          success: false,
          error: e instanceof Error ? e.message : "Failed to load overview panels",
        },
        req,
      );
    }
    return true;
  }

  if (pn === "/api/projects/team-links" && req.method === "GET") {
    try {
      const linksSnap = await db.collection("team_projects").select("team_id", "teamId", "project_id", "projectId").get();
      const teamIds = [
        ...new Set(
          linksSnap.docs
            .map((doc) => {
              const row = doc.data() || {};
              return String(row.team_id || row.teamId || "").trim();
            })
            .filter(Boolean),
        ),
      ];

      const teamNameById = new Map();
      if (teamIds.length > 0) {
        const refs = teamIds.map((id) => db.collection("teams").doc(id));
        const snaps = await db.getAll(...refs);
        for (const snap of snaps) {
          if (!snap.exists) continue;
          const row = snap.data() || {};
          teamNameById.set(
            snap.id,
            typeof row.name === "string" && row.name.trim() ? row.name.trim() : "Unnamed team",
          );
        }
      }

      const data = linksSnap.docs.map((doc) => {
        const row = doc.data() || {};
        const teamId = String(row.team_id || row.teamId || "").trim();
        return {
          id: doc.id,
          project_id: String(row.project_id || row.projectId || "").trim(),
          team_id: teamId,
          team_name: teamNameById.get(teamId) ?? teamId,
        };
      });

      sendJson(res, origin, 200, { success: true, data });
    } catch (e) {
      console.error("[projects/team-links]", e);
      sendJson(res, origin, 500, {
        success: false,
        error: e instanceof Error ? e.message : "Failed to load team links",
      });
    }
    return true;
  }

  const projectTeamsMatch = /^\/api\/projects\/([^/]+)\/teams$/.exec(pn);
  if (projectTeamsMatch && req.method === "GET") {
    const projectId = projectTeamsMatch[1];
    try {
      const projectDoc = await db.collection("projects").doc(projectId).get();
      if (!projectDoc.exists) {
        sendJson(res, origin, 404, { success: false, error: "Project not found" });
        return true;
      }

      const linksSnap = await db.collection("team_projects").where("project_id", "==", projectId).get();
      const teamIds = [
        ...new Set(
          linksSnap.docs
            .map((doc) => {
              const row = doc.data() || {};
              return String(row.team_id || row.teamId || "").trim();
            })
            .filter(Boolean),
        ),
      ];

      const teams = [];
      if (teamIds.length > 0) {
        const refs = teamIds.map((id) => db.collection("teams").doc(id));
        const snaps = await db.getAll(...refs);
        for (const snap of snaps) {
          if (!snap.exists) continue;
          const row = snap.data() || {};
          teams.push({
            id: snap.id,
            name: typeof row.name === "string" && row.name.trim() ? row.name.trim() : "Unnamed team",
          });
        }
      }

      teams.sort((a, b) => a.name.localeCompare(b.name));
      sendJson(res, origin, 200, { success: true, data: teams });
    } catch (e) {
      console.error("[projects/teams]", e);
      sendJson(res, origin, 500, {
        success: false,
        error: e instanceof Error ? e.message : "Failed to load project teams",
      });
    }
    return true;
  }

  const editStateMatch = /^\/api\/projects\/([^/]+)\/edit-state$/.exec(pn);
  if (editStateMatch && req.method === "GET") {
    const projectId = editStateMatch[1];
    try {
      const projectRef = db.collection("projects").doc(projectId);
      const [projectDoc, membersSnap, teamLinksSnap, budgetsSnap, limitsSnap] = await Promise.all([
        projectRef.get(),
        db.collection("project_members").where("project_id", "==", projectId).get(),
        db.collection("team_projects").where("project_id", "==", projectId).get(),
        db.collection("project_budgets").where("project_id", "==", projectId).get(),
        db.collection("project_member_limits").where("project_id", "==", projectId).get(),
      ]);

      if (!projectDoc.exists) {
        sendJson(res, origin, 404, { success: false, error: "Project not found" });
        return true;
      }

      const project = projectDoc.data() || {};
      const managerIds = [];
      const userIds = [];
      const viewerIds = [];
      const memberIds = [];

      const pushUnique = (list, id) => {
        if (id && !list.includes(id)) list.push(id);
      };
      for (const doc of membersSnap.docs) {
        const row = doc.data() || {};
        const memberId = String(row.member_id || row.memberId || "").trim();
        if (!memberId) continue;
        const role = normalizeProjectRole(row.project_role || row.projectRole);
        if (role === "manager") pushUnique(managerIds, memberId);
        else if (role === "user") pushUnique(userIds, memberId);
        else if (role === "viewer") pushUnique(viewerIds, memberId);
        else pushUnique(memberIds, memberId);
      }

      const teamIds = teamLinksSnap.docs
        .map((doc) => {
          const row = doc.data() || {};
          return String(row.team_id || row.teamId || "").trim();
        })
        .filter(Boolean);

      const budgetDoc = budgetsSnap.docs[0];
      const budget = budgetDoc ? { id: budgetDoc.id, ...budgetDoc.data() } : null;
      const limitDoc = limitsSnap.docs[0];
      const limit = limitDoc ? { id: limitDoc.id, ...limitDoc.data() } : null;

      const clientId = String(project.client_id || project.clientId || "").trim();

      sendJson(res, origin, 200, {
        success: true,
        data: {
          name: String(project.name || ""),
          billable: Boolean(project.billable),
          disableActivity: Boolean(project.disable_activity ?? project.disableActivity),
          allowProjectTracking: Boolean(
            project.allow_project_tracking ?? project.allowProjectTracking ?? true,
          ),
          disableIdleTime: Boolean(project.disable_idle_time ?? project.disableIdleTime),
          clientId,
          teamIds,
          managerIds,
          userIds,
          viewerIds,
          memberIds,
          memberLimitMemberIds:
            limit && (limit.member_id || limit.memberId)
              ? [String(limit.member_id || limit.memberId)]
              : [],
          hasBudget: Boolean(budget),
          budgetId: budget ? String(budget.id) : undefined,
          budgetType: budget ? String(budget.type || "") : "",
          budgetBasedOn: budget ? String(budget.based_on || budget.basedOn || "") : "",
          budgetTotal: budget ? String(budget.cost ?? 0) : "5000",
          budgetResets: budget ? String(budget.resets || "Never") : "Never",
          budgetNotifyAt:
            budget && budget.notify_at_pct != null
              ? String(budget.notify_at_pct)
              : budget && budget.notifyAtPct != null
                ? String(budget.notifyAtPct)
                : "",
          budgetWhoToNotify: budget ? String(budget.who_to_notify || budget.whoToNotify || "") : "",
          budgetStopTimersAt:
            budget && budget.stop_timers_at_pct != null
              ? String(budget.stop_timers_at_pct)
              : budget && budget.stopTimersAtPct != null
                ? String(budget.stopTimersAtPct)
                : "",
          budgetStartDate: budget ? toIso(budget.start_date || budget.startDate) : "",
          budgetIncludeNonBillable: budget
            ? Boolean(budget.include_non_billable_time ?? budget.includeNonBillableTime ?? true)
            : true,
          budgetNotifyMembers: budget
            ? Boolean(budget.notify_project_members ?? budget.notifyProjectMembers)
            : false,
          memberLimitType: limit ? String(limit.type || "") : "",
          memberLimitBasedOn: limit ? String(limit.based_on || limit.basedOn || "") : "",
          memberLimitResets: limit ? String(limit.resets || "Never") : "Never",
          memberLimitStartDate: limit ? toIso(limit.start_date || limit.startDate) : "",
          memberLimitNotifyAt:
            limit && limit.notify_at_pct != null
              ? String(limit.notify_at_pct)
              : limit && limit.notifyAtPct != null
                ? String(limit.notifyAtPct)
                : "80",
          memberLimitNotifyMembers: limit
            ? Boolean(limit.notify_project_members ?? limit.notifyProjectMembers ?? true)
            : true,
          memberLimitMembers: limit ? String(limit.member_id || limit.memberId || "") : "",
          budgetSpent: 0,
        },
      });
    } catch (e) {
      console.error("[projects/edit-state]", e);
      sendJson(res, origin, 500, {
        success: false,
        error: e instanceof Error ? e.message : "Failed to load project for edit",
      });
    }
    return true;
  }

  if (pn === "/api/projects/form-config" && req.method === "GET") {
    try {
      const [clientRows, membersSnap] = await Promise.all([
        listClientsEnriched(db),
        db.collection("members").limit(500).get(),
      ]);

      const clients = clientRows
        .filter((c) => c.status !== "archived")
        .map((c) => ({
          id: c.id,
          label: typeof c.name === "string" && c.name.trim() ? c.name.trim() : "Unnamed client",
        }))
        .sort((a, b) => a.label.localeCompare(b.label));

      const members = membersSnap.docs
        .map((doc) => {
          const d = doc.data() || {};
          const { name, initials } = memberLabel(d);
          const status = typeof d.status === "string" ? d.status.toLowerCase() : "active";
          if (status === "archived" || status === "inactive") return null;
          // Include the member's primary role so the frontend can filter per dropdown
          const role = (
            typeof d.role_name === "string" ? d.role_name :
            typeof d.roleName === "string" ? d.roleName :
            typeof d.role === "string" ? d.role : "User"
          ).trim() || "User";
          return { id: doc.id, label: name, initials, role };
        })
        .filter(Boolean)
        .sort((a, b) => a.label.localeCompare(b.label));

      sendJson(res, origin, 200, {
        success: true,
        data: {
          tabs: PROJECT_FORM_TABS,
          fields: PROJECT_FORM_FIELDS,
          options: { clients, members },
        },
      });
    } catch (e) {
      console.error("[projects/form-config]", e);
      sendJson(res, origin, 500, {
        success: false,
        error: e instanceof Error ? e.message : "Failed to load project form config",
      });
    }
    return true;
  }

  return false;
}
