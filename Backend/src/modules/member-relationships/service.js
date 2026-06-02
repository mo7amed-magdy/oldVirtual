import { FieldValue } from "firebase-admin/firestore";

/**
 * @typedef {Object} MemberRelationship
 * @property {string} id
 * @property {string} parent_member_id
 * @property {string} child_member_id
 * @property {string} relationship_type
 * @property {Date} created_at
 * @property {string} created_by
 */

/**
 * @typedef {Object} TreeNode
 * @property {string} member_id
 * @property {number} level
 * @property {string} relationship_type
 */

let allRelationshipsCache = null;
let lastLoadTime = 0;
const CACHE_TTL_MS = 2000;

async function getAllRelationships(db) {
  const now = Date.now();
  if (allRelationshipsCache && (now - lastLoadTime < CACHE_TTL_MS)) {
    return allRelationshipsCache;
  }
  const snap = await db.collection("member_relationships").limit(2000).get();
  const rels = snap.docs.map(doc => doc.data());
  allRelationshipsCache = rels;
  lastLoadTime = now;
  return rels;
}

/**
 * Record a new member relationship (who added whom)
 * @param {import("firebase-admin/firestore").Firestore} db
 * @param {Object} params
 * @param {string} params.parentMemberId - The member who did the adding
 * @param {string} params.childMemberId - The member who was added
 * @param {string} params.relationshipType - "invite", "preprovision", "self_signup", "admin_create"
 * @param {string} params.createdBy - Who recorded this
 * @returns {Promise<MemberRelationship>}
 */
export async function recordMemberRelationship(db, {
  parentMemberId,
  childMemberId,
  relationshipType,
  createdBy,
  projects = [],
}) {
  // Check if relationship already exists
  const existing = await db.collection("member_relationships")
    .where("parent_member_id", "==", parentMemberId)
    .where("child_member_id", "==", childMemberId)
    .limit(1)
    .get();

  if (!existing.empty) {
    const doc = existing.docs[0];
    const existingData = doc.data();
    // Update projects if provided and different
    if (projects.length > 0) {
      const mergedProjects = [...new Set([...(existingData.projects || []), ...projects])];
      if (mergedProjects.length !== (existingData.projects || []).length) {
        await db.collection("member_relationships").doc(doc.id).update({
          projects: mergedProjects,
        });
        allRelationshipsCache = null; // Clear cache on update
        return { id: doc.id, ...existingData, projects: mergedProjects };
      }
    }
    return { id: doc.id, ...existingData };
  }

  const id = crypto.randomUUID();
  const relationship = {
    id,
    parent_member_id: parentMemberId,
    child_member_id: childMemberId,
    relationship_type: relationshipType,
    projects: projects || [],
    created_at: new Date(),
    created_by: createdBy,
  };

  await db.collection("member_relationships").doc(id).set(relationship);
  allRelationshipsCache = null; // Clear cache on insert

  // Invalidate cache for both members
  await invalidateTreeCache(db, parentMemberId);
  await invalidateTreeCache(db, childMemberId);

  return relationship;
}

/**
 * Get all ancestors of a member (up the tree)
 * @param {import("firebase-admin/firestore").Firestore} db
 * @param {string} memberId
 * @returns {Promise<TreeNode[]>}
 */
export async function getMemberAncestors(db, memberId) {
  const cache = await getCachedTreeData(db, memberId);
  if (cache?.ancestors) {
    return cache.ancestors;
  }

  const rels = await getAllRelationships(db);
  const childToParent = new Map();
  for (const rel of rels) {
    childToParent.set(rel.child_member_id, {
      parent_id: rel.parent_member_id,
      relationship_type: rel.relationship_type,
    });
  }

  const ancestors = [];
  let currentId = memberId;
  let level = 0;
  const visited = new Set(); // Prevent infinite loops

  while (currentId && !visited.has(currentId)) {
    visited.add(currentId);
    const parent = childToParent.get(currentId);
    if (!parent) break;
    currentId = parent.parent_id;
    level++;

    ancestors.push({
      member_id: currentId,
      level,
      relationship_type: parent.relationship_type,
    });
  }

  return ancestors.reverse(); // Root first
}

/**
 * Get all descendants of a member (down the tree)
 * @param {import("firebase-admin/firestore").Firestore} db
 * @param {string} memberId
 * @param {number} maxDepth - Maximum depth to traverse (default: 10)
 * @returns {Promise<TreeNode[]>}
 */
export async function getMemberDescendants(db, memberId, maxDepth = 10) {
  const cache = await getCachedTreeData(db, memberId);
  if (cache?.descendants) {
    return cache.descendants;
  }

  const rels = await getAllRelationships(db);
  const parentToChildren = new Map();
  for (const rel of rels) {
    if (!parentToChildren.has(rel.parent_member_id)) {
      parentToChildren.set(rel.parent_member_id, []);
    }
    parentToChildren.get(rel.parent_member_id).push(rel);
  }

  const descendants = [];
  const queue = [{ id: memberId, level: 0 }];
  const visited = new Set();

  while (queue.length > 0) {
    const { id, level } = queue.shift();

    if (level >= maxDepth || visited.has(id)) continue;
    visited.add(id);

    const children = parentToChildren.get(id) || [];
    for (const rel of children) {
      if (!visited.has(rel.child_member_id)) {
        descendants.push({
          member_id: rel.child_member_id,
          level: level + 1,
          relationship_type: rel.relationship_type,
        });
        queue.push({ id: rel.child_member_id, level: level + 1 });
      }
    }
  }

  return descendants;
}

/**
 * Get the full tree path from root to this member
 * @param {import("firebase-admin/firestore").Firestore} db
 * @param {string} memberId
 * @returns {Promise<string[]>} - Array of member IDs from root to this member
 */
export async function getMemberTreePath(db, memberId) {
  const ancestors = await getMemberAncestors(db, memberId);
  const path = ancestors.map(a => a.member_id);
  path.push(memberId);
  return path;
}

/**
 * Check if member A is an ancestor of member B
 * @param {import("firebase-admin/firestore").Firestore} db
 * @param {string} potentialAncestorId
 * @param {string} memberId
 * @returns {Promise<boolean>}
 */
export async function isAncestorOf(db, potentialAncestorId, memberId) {
  const path = await getMemberTreePath(db, memberId);
  return path.includes(potentialAncestorId);
}

/**
 * Get the root (top-most ancestor) of a member's tree
 * @param {import("firebase-admin/firestore").Firestore} db
 * @param {string} memberId
 * @returns {Promise<string|null>} - Root member ID or null
 */
export async function getMemberRoot(db, memberId) {
  const ancestors = await getMemberAncestors(db, memberId);
  return ancestors.length > 0 ? ancestors[0].member_id : memberId;
}

/**
 * Get all members in the same tree (connected component)
 * @param {import("firebase-admin/firestore").Firestore} db
 * @param {string} memberId
 * @returns {Promise<{root_id: string, members: string[]}>}
 */
export async function getConnectedMembers(db, memberId) {
  const rootId = await getMemberRoot(db, memberId);
  const descendants = await getMemberDescendants(db, rootId);
  const members = [rootId, ...descendants.map(d => d.member_id)];

  return {
    root_id: rootId,
    members: [...new Set(members)], // Deduplicate
  };
}

/**
 * Get members who share projects with the given member (for client visibility)
 * @param {import("firebase-admin/firestore").Firestore} db
 * @param {string} memberId
 * @returns {Promise<string[]>} - Array of member IDs who share at least one project
 */
export async function getMembersBySharedProjects(db, memberId) {
  // Get the member's projects
  const memberDoc = await db.collection("members").doc(memberId).get();
  if (!memberDoc.exists) return [];

  const memberData = memberDoc.data();
  const memberProjects = memberData.projects || [];

  if (memberProjects.length === 0) return [];

  // Find all members who share at least one project
  const sharedMemberIds = new Set();

  // Query members collection for each project
  for (const projectId of memberProjects) {
    const membersWithProject = await db.collection("members")
      .where("projects", "array-contains", projectId)
      .limit(100)
      .get();

    for (const doc of membersWithProject.docs) {
      if (doc.id !== memberId) {
        sharedMemberIds.add(doc.id);
      }
    }
  }

  return Array.from(sharedMemberIds);
}

/**
 * Get all visible members for a client (tree + project-based)
 * @param {import("firebase-admin/firestore").Firestore} db
 * @param {string} memberId
 * @returns {Promise<{root_id: string, tree_members: string[], project_members: string[], all_visible: string[]}>}
 */
export async function getVisibleMembersForClient(db, memberId) {
  // Get tree-based members
  const treeData = await getConnectedMembers(db, memberId);

  // Get project-based members
  const projectMembers = await getMembersBySharedProjects(db, memberId);

  // Combine and deduplicate
  const allVisible = [...new Set([...treeData.members, ...projectMembers])];

  return {
    root_id: treeData.root_id,
    tree_members: treeData.members,
    project_members: projectMembers,
    all_visible: allVisible,
  };
}

/**
 * Get visible member IDs based on role hierarchy rules
 * @param {import("firebase-admin/firestore").Firestore} db
 * @param {string} memberId
 * @param {string} roleName
 * @returns {Promise<string[] | null>} - Array of visible member IDs, or null if can see all
 */
export async function getVisibleMemberIds(db, memberId, roleName) {
  if (!roleName) return [memberId];
  const role = roleName.trim().toLowerCase().replace(/\s+/g, "");
  
  if (["superadmin", "owner", "admin"].includes(role)) {
    return null; // Can see everyone (Admin matches frontend behavior)
  }
  
  if (role === "supermanager") {
    // Super Managers have broad operational access across their hierarchy
    const descendants = await getMemberDescendants(db, memberId, 100);
    return [memberId, ...descendants.map(d => d.member_id)];
  }
  
  if (role === "manager") {
    // Managers see their connected tree (ancestors + descendants)
    const connected = await getConnectedMembers(db, memberId);
    return connected.members;
  }
  
  if (role === "client") {
    const visibility = await getVisibleMembersForClient(db, memberId);
    return visibility.all_visible;
  }
  
  // Employee L2/L1/L0 (including legacy bare "employee"), Viewer: can only see themselves
  return [memberId];
}

/**
 * Build a tree structure for display
 * @param {import("firebase-admin/firestore").Firestore} db
 * @param {string} rootMemberId
 * @returns {Promise<Object>} - Tree structure
 */
export async function buildMemberTree(db, rootMemberId) {
  const descendants = await getMemberDescendants(db, rootMemberId);

  // Build adjacency list
  const children = new Map();
  children.set(rootMemberId, []);

  for (const desc of descendants) {
    if (!children.has(desc.member_id)) {
      children.set(desc.member_id, []);
    }
  }

  // Populate parent-child relationships in memory
  const rels = await getAllRelationships(db);
  for (const rel of rels) {
    if (children.has(rel.parent_member_id)) {
      children.get(rel.parent_member_id).push({
        member_id: rel.child_member_id,
        relationship_type: rel.relationship_type,
      });
    }
  }

  // Build nested tree
  function buildNode(memberId) {
    const nodeChildren = children.get(memberId) || [];
    return {
      member_id: memberId,
      children: nodeChildren.map(child => ({
        ...child,
        ...buildNode(child.member_id),
      })),
    };
  }

  return buildNode(rootMemberId);
}

// Cache management

async function getCachedTreeData(db, memberId) {
  const cache = await db.collection("member_tree_cache").doc(memberId).get();
  if (!cache.exists) return null;
  return cache.data();
}

async function invalidateTreeCache(db, memberId) {
  await db.collection("member_tree_cache").doc(memberId).delete().catch(() => {});
}

/**
 * Update tree cache for a member (call this after tree modifications)
 * @param {import("firebase-admin/firestore").Firestore} db
 * @param {string} memberId
 */
export async function updateTreeCache(db, memberId) {
  const [ancestors, descendants] = await Promise.all([
    getMemberAncestors(db, memberId),
    getMemberDescendants(db, memberId),
  ]);

  const rootId = ancestors.length > 0 ? ancestors[0].member_id : memberId;
  const depth = ancestors.length;

  await db.collection("member_tree_cache").doc(memberId).set({
    id: memberId,
    ancestors,
    descendants,
    root_id: rootId,
    depth,
    updated_at: new Date(),
  });
}
