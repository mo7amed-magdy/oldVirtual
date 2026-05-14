import { getDb } from "../../config/firebase.js";
import { getAuthAdmin } from "../../config/firebase.js";
import { sendJson } from "../../shared/http/response.js";
import { readJsonBody } from "../../shared/http/read-json-body.js";
import {
  recordMemberRelationship,
  getMemberAncestors,
  getMemberDescendants,
  getMemberTreePath,
  getMemberRoot,
  getConnectedMembers,
  getMembersBySharedProjects,
  getVisibleMembersForClient,
  buildMemberTree,
  isAncestorOf,
} from "./service.js";
import { initializeMemberRelationships, forceReinitializeRelationships } from "./migrate.js";

function normalizeRole(value) {
  if (typeof value !== "string") return "";
  return value.trim().toLowerCase().replace(/\s+/g, "");
}

function readBearerToken(req) {
  const authHeader = req.headers?.authorization;
  if (typeof authHeader !== "string") return "";
  const match = /^Bearer\s+(.+)$/i.exec(authHeader.trim());
  return match?.[1] || "";
}

async function requireAllowedTreeRole(req, res, origin, db) {
  const auth = getAuthAdmin();
  if (!auth) {
    sendJson(res, origin, 503, { success: false, error: "Authentication service is not configured." });
    return null;
  }

  const token = readBearerToken(req);
  if (!token) {
    sendJson(res, origin, 401, { success: false, error: "Missing Bearer token." });
    return null;
  }

  let decoded;
  try {
    decoded = await auth.verifyIdToken(token);
  } catch (e) {
    sendJson(res, origin, 401, { success: false, error: e instanceof Error ? e.message : "Invalid token." });
    return null;
  }

  const memberByUid = await db.collection("members").where("firebase_uid", "==", decoded.uid).limit(1).get();
  if (memberByUid.empty) {
    sendJson(res, origin, 403, { success: false, error: "Member record not found for this user." });
    return null;
  }

  const memberDoc = memberByUid.docs[0];
  const roleRaw = memberDoc.data()?.role;
  const role = normalizeRole(roleRaw);
  const allowed = role === "superadmin" || role === "owner";
  if (!allowed) {
    sendJson(res, origin, 403, { success: false, error: "Insufficient permissions to view the member tree." });
    return null;
  }

  return { uid: decoded.uid, role, memberId: memberDoc.id };
}

/**
 * @param {import("node:http").IncomingMessage} req
 * @param {import("node:http").ServerResponse} res
 * @param {URL} url
 * @param {string|undefined} origin
 * @returns {Promise<boolean>}
 */
export async function routeMemberRelationships(req, res, url, origin) {
  const db = getDb();
  if (!db) return false;

  const pn = url.pathname;

  // GET /api/member-relationships/visual-tree (Owner/SuperAdmin only)
  if ((pn === "/api/member-relationships/visual-tree" || pn === "/api/v1/member-relationships/visual-tree") && req.method === "GET") {
    const authz = await requireAllowedTreeRole(req, res, origin, db);
    if (!authz) return true;
    try {
      const [membersSnap, relSnap] = await Promise.all([
        db.collection("members").limit(1200).get(),
        db.collection("member_relationships").limit(2400).get(),
      ]);

      const nodes = membersSnap.docs.map((doc) => {
        const d = doc.data() || {};
        const first = typeof d.first_name === "string" ? d.first_name : "";
        const last = typeof d.last_name === "string" ? d.last_name : "";
        const name = `${first} ${last}`.trim() || (typeof d.work_email === "string" ? d.work_email : "Unnamed member");
        return {
          id: doc.id,
          name,
          email: typeof d.work_email === "string" ? d.work_email : "",
          role: typeof d.role === "string" ? d.role : "User",
          firebase_uid: typeof d.firebase_uid === "string" ? d.firebase_uid : "",
        };
      });

      const edges = relSnap.docs.map((doc) => {
        const d = doc.data() || {};
        return {
          id: doc.id,
          parent_member_id: typeof d.parent_member_id === "string" ? d.parent_member_id : "",
          child_member_id: typeof d.child_member_id === "string" ? d.child_member_id : "",
          relationship_type: typeof d.relationship_type === "string" ? d.relationship_type : "",
        };
      }).filter((e) => e.parent_member_id && e.child_member_id);

      sendJson(res, origin, 200, { success: true, data: { nodes, edges } });
    } catch (e) {
      console.error("[member-relationships/visual-tree]", e);
      sendJson(res, origin, 500, { success: false, error: e instanceof Error ? e.message : "Failed to build visual tree" });
    }
    return true;
  }

  // GET /api/member-relationships/:memberId/ancestors
  const ancestorsMatch = pn.match(/^\/api(?:\/v1)?\/member-relationships\/([^/]+)\/ancestors$/);
  if (ancestorsMatch && req.method === "GET") {
    const memberId = ancestorsMatch[1];
    try {
      const ancestors = await getMemberAncestors(db, memberId);
      sendJson(res, origin, 200, { success: true, data: ancestors });
    } catch (e) {
      console.error("[member-relationships/ancestors]", e);
      sendJson(res, origin, 500, { success: false, error: e.message });
    }
    return true;
  }

  // GET /api/member-relationships/:memberId/descendants
  const descendantsMatch = pn.match(/^\/api(?:\/v1)?\/member-relationships\/([^/]+)\/descendants$/);
  if (descendantsMatch && req.method === "GET") {
    const memberId = descendantsMatch[1];
    const maxDepth = parseInt(url.searchParams.get("maxDepth") || "10", 10);
    try {
      const descendants = await getMemberDescendants(db, memberId, maxDepth);
      sendJson(res, origin, 200, { success: true, data: descendants });
    } catch (e) {
      console.error("[member-relationships/descendants]", e);
      sendJson(res, origin, 500, { success: false, error: e.message });
    }
    return true;
  }

  // GET /api/member-relationships/:memberId/tree-path
  const pathMatch = pn.match(/^\/api(?:\/v1)?\/member-relationships\/([^/]+)\/tree-path$/);
  if (pathMatch && req.method === "GET") {
    const memberId = pathMatch[1];
    try {
      const path = await getMemberTreePath(db, memberId);
      sendJson(res, origin, 200, { success: true, data: path });
    } catch (e) {
      console.error("[member-relationships/tree-path]", e);
      sendJson(res, origin, 500, { success: false, error: e.message });
    }
    return true;
  }

  // GET /api/member-relationships/:memberId/root
  const rootMatch = pn.match(/^\/api(?:\/v1)?\/member-relationships\/([^/]+)\/root$/);
  if (rootMatch && req.method === "GET") {
    const memberId = rootMatch[1];
    try {
      const rootId = await getMemberRoot(db, memberId);
      sendJson(res, origin, 200, { success: true, data: { root_id: rootId } });
    } catch (e) {
      console.error("[member-relationships/root]", e);
      sendJson(res, origin, 500, { success: false, error: e.message });
    }
    return true;
  }

  // GET /api/member-relationships/:memberId/connected
  const connectedMatch = pn.match(/^\/api(?:\/v1)?\/member-relationships\/([^/]+)\/connected$/);
  if (connectedMatch && req.method === "GET") {
    const memberId = connectedMatch[1];
    try {
      const connected = await getConnectedMembers(db, memberId);
      sendJson(res, origin, 200, { success: true, data: connected });
    } catch (e) {
      console.error("[member-relationships/connected]", e);
      sendJson(res, origin, 500, { success: false, error: e.message });
    }
    return true;
  }

  // GET /api/member-relationships/:memberId/shared-projects - Get members who share projects
  const sharedProjectsMatch = pn.match(/^\/api(?:\/v1)?\/member-relationships\/([^/]+)\/shared-projects$/);
  if (sharedProjectsMatch && req.method === "GET") {
    const memberId = sharedProjectsMatch[1];
    try {
      const members = await getMembersBySharedProjects(db, memberId);
      sendJson(res, origin, 200, { success: true, data: { members } });
    } catch (e) {
      console.error("[member-relationships/shared-projects]", e);
      sendJson(res, origin, 500, { success: false, error: e.message });
    }
    return true;
  }

  // GET /api/member-relationships/:memberId/visible - Get all visible members (tree + projects)
  const visibleMatch = pn.match(/^\/api(?:\/v1)?\/member-relationships\/([^/]+)\/visible$/);
  if (visibleMatch && req.method === "GET") {
    const memberId = visibleMatch[1];
    try {
      const visible = await getVisibleMembersForClient(db, memberId);
      sendJson(res, origin, 200, { success: true, data: visible });
    } catch (e) {
      console.error("[member-relationships/visible]", e);
      sendJson(res, origin, 500, { success: false, error: e.message });
    }
    return true;
  }

  // GET /api/member-relationships/:memberId/tree
  const treeMatch = pn.match(/^\/api(?:\/v1)?\/member-relationships\/([^/]+)\/tree$/);
  if (treeMatch && req.method === "GET") {
    const memberId = treeMatch[1];
    try {
      const tree = await buildMemberTree(db, memberId);
      sendJson(res, origin, 200, { success: true, data: tree });
    } catch (e) {
      console.error("[member-relationships/tree]", e);
      sendJson(res, origin, 500, { success: false, error: e.message });
    }
    return true;
  }

  // GET /api/member-relationships/check-ancestor?ancestor=:id&descendant=:id
  if ((pn === "/api/member-relationships/check-ancestor" || pn === "/api/v1/member-relationships/check-ancestor") && req.method === "GET") {
    const ancestorId = url.searchParams.get("ancestor");
    const descendantId = url.searchParams.get("descendant");
    if (!ancestorId || !descendantId) {
      sendJson(res, origin, 400, { success: false, error: "ancestor and descendant params required" });
      return true;
    }
    try {
      const isAncestor = await isAncestorOf(db, ancestorId, descendantId);
      sendJson(res, origin, 200, { success: true, data: { is_ancestor: isAncestor } });
    } catch (e) {
      console.error("[member-relationships/check-ancestor]", e);
      sendJson(res, origin, 500, { success: false, error: e.message });
    }
    return true;
  }

  // POST /api/member-relationships - Manually create a relationship
  if ((pn === "/api/member-relationships" || pn === "/api/v1/member-relationships") && req.method === "POST") {
    let body;
    try {
      body = await readJsonBody(req);
    } catch (e) {
      sendJson(res, origin, 400, { success: false, error: e.message });
      return true;
    }

    const { parent_member_id, child_member_id, relationship_type, created_by } = body;

    if (!parent_member_id || !child_member_id || !relationship_type) {
      sendJson(res, origin, 400, {
        success: false,
        error: "parent_member_id, child_member_id, and relationship_type are required",
      });
      return true;
    }

    try {
      const relationship = await recordMemberRelationship(db, {
        parentMemberId: parent_member_id,
        childMemberId: child_member_id,
        relationshipType: relationship_type,
        createdBy: created_by || parent_member_id,
      });
      sendJson(res, origin, 201, { success: true, data: relationship });
    } catch (e) {
      console.error("[member-relationships/create]", e);
      sendJson(res, origin, 500, { success: false, error: e.message });
    }
    return true;
  }

  // GET /api/member-relationships/:memberId/parent
  const parentMatch = pn.match(/^\/api(?:\/v1)?\/member-relationships\/([^/]+)\/parent$/);
  if (parentMatch && req.method === "GET") {
    const memberId = parentMatch[1];
    try {
      const ancestors = await getMemberAncestors(db, memberId);
      const directParent = ancestors.length > 0 ? ancestors[ancestors.length - 1] : null;
      sendJson(res, origin, 200, { success: true, data: directParent });
    } catch (e) {
      console.error("[member-relationships/parent]", e);
      sendJson(res, origin, 500, { success: false, error: e.message });
    }
    return true;
  }

  // GET /api/member-relationships/:memberId/children
  const childrenMatch = pn.match(/^\/api(?:\/v1)?\/member-relationships\/([^/]+)\/children$/);
  if (childrenMatch && req.method === "GET") {
    const memberId = childrenMatch[1];
    try {
      const descendants = await getMemberDescendants(db, memberId, 1); // Only direct children
      sendJson(res, origin, 200, { success: true, data: descendants });
    } catch (e) {
      console.error("[member-relationships/children]", e);
      sendJson(res, origin, 500, { success: false, error: e.message });
    }
    return true;
  }

  // POST /api/member-relationships/initialize - Auto-create relationships from existing members
  if ((pn === "/api/member-relationships/initialize" || pn === "/api/v1/member-relationships/initialize") && req.method === "POST") {
    try {
      const result = await initializeMemberRelationships();
      sendJson(res, origin, result.success ? 200 : 503, result);
    } catch (e) {
      console.error("[member-relationships/initialize]", e);
      sendJson(res, origin, 500, { success: false, error: e.message });
    }
    return true;
  }

  // POST /api/member-relationships/reinitialize - Force re-initialization (admin only)
  if ((pn === "/api/member-relationships/reinitialize" || pn === "/api/v1/member-relationships/reinitialize") && req.method === "POST") {
    try {
      const result = await forceReinitializeRelationships();
      sendJson(res, origin, result.success ? 200 : 503, result);
    } catch (e) {
      console.error("[member-relationships/reinitialize]", e);
      sendJson(res, origin, 500, { success: false, error: e.message });
    }
    return true;
  }

  // GET /api/member-relationships/status - Check migration status
  if ((pn === "/api/member-relationships/status" || pn === "/api/v1/member-relationships/status") && req.method === "GET") {
    try {
      const existingRel = await db.collection("member_relationships").limit(1).get();
      const memberCount = await db.collection("members").count().get();

      sendJson(res, origin, 200, {
        success: true,
        data: {
          initialized: !existingRel.empty,
          relationships_exist: !existingRel.empty,
          member_count: memberCount.data().count,
        },
      });
    } catch (e) {
      console.error("[member-relationships/status]", e);
      sendJson(res, origin, 500, { success: false, error: e.message });
    }
    return true;
  }

  return false;
}
