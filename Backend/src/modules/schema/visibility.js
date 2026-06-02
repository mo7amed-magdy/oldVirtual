import { getAuthAdmin } from "../../config/firebase.js";
import { readIdToken } from "../../http/auth-token.js";
import { getVisibleMemberIds } from "../member-relationships/service.js";

const visibilityCache = new Map();
const CACHE_TTL_MS = 5000;

async function getCachedVisibleMemberIds(db, memberId, roleName) {
  const cached = visibilityCache.get(memberId);
  const now = Date.now();
  if (cached && (now - cached.timestamp < CACHE_TTL_MS)) {
    return cached.data;
  }
  const data = await getVisibleMemberIds(db, memberId, roleName);
  visibilityCache.set(memberId, { data, timestamp: now });
  return data;
}

/**
 * Filter rows based on the current user's visibility rules.
 * @param {import("node:http").IncomingMessage} req 
 * @param {URL} url 
 * @param {import("firebase-admin/firestore").Firestore} db 
 * @param {string} collectionKey 
 * @param {any[]} rows 
 * @returns {Promise<any[]>}
 */
export async function applyVisibilityFilter(req, url, db, collectionKey, rows) {
  if (!rows || rows.length === 0) return rows;
  
  // Only apply to specific collections
  const filterableCollections = ["members", "projects", "tasks", "clients", "invites", "notifications"];
  if (!filterableCollections.includes(collectionKey)) return rows;

  const auth = getAuthAdmin();
  if (!auth) return rows;

  const idToken = readIdToken(req, url);
  if (!idToken) return rows; // Or maybe return [] if strictly authenticated? We'll assume open if no token for now.

  try {
    const decoded = await auth.verifyIdToken(idToken);
    const memberDoc = await db.collection("members").where("firebase_uid", "==", decoded.uid).limit(1).get();
    
    if (memberDoc.empty) return rows;

    const mData = memberDoc.docs[0].data();
    const mId = memberDoc.docs[0].id;
    const mRole = mData.role_name;

    // Fast path: notifications are ALWAYS strictly filtered by recipient_id = mId
    if (collectionKey === "notifications") {
      return rows.filter(r => r.recipient_id === mId);
    }

    const visibleIds = await getCachedVisibleMemberIds(db, mId, mRole);
    
    // null means can see everyone
    if (visibleIds === null) return rows;
    
    const visibleSet = new Set(visibleIds);

    // Apply filtering based on collection type
    if (collectionKey === "members") {
      return rows.filter(r => visibleSet.has(r.id));
    }
    
    if (collectionKey === "invites") {
      // Assuming invites created by visible members
      return rows.filter(r => visibleSet.has(r.created_by));
    }

    if (collectionKey === "projects") {
      // Can see projects where a visible member is part of it (e.g. managers, viewers, members)
      return rows.filter(r => {
        // If the user themselves is in the project, they can see it
        const projectMembers = [
          ...(r.members || []),
          ...(r.managers || []),
          ...(r.viewers || []),
          ...(r.users || [])
        ];
        // Can see if ANY project member is in our visible set
        return projectMembers.some(id => visibleSet.has(id));
      });
    }

    if (collectionKey === "tasks") {
      // Can see tasks assigned to visible members, or created by them
      return rows.filter(r => {
        if (r.assignee_id && visibleSet.has(r.assignee_id)) return true;
        if (r.created_by && visibleSet.has(r.created_by)) return true;
        return false;
      });
    }

    if (collectionKey === "clients") {
      // Can see clients if the clientMember is in visible set, or if they share projects with visible members
      return rows.filter(r => {
        if (r.client_member && visibleSet.has(r.client_member)) return true;
        return false; // Very strict, maybe we should also allow if client has projects we can see.
      });
    }

    return rows;
  } catch (err) {
    console.error("[applyVisibilityFilter] Error:", err);
    return rows; // Default fallback
  }
}
