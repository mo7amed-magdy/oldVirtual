#!/usr/bin/env node
/**
 * Set a member's primary role by work email.
 * Usage: node --env-file-if-exists=.env tooling/maintenance/set-member-role.mjs <email> <roleName>
 */
import { connectFirestore } from "../seeds/lib/firestore.mjs";
import { syncMemberPrimaryRole } from "../../src/modules/members/services/relation-sync.js";

const email = (process.argv[2] || "").trim();
const roleName = (process.argv[3] || "Owner").trim();
if (!email) {
  console.error("Usage: node --env-file-if-exists=.env tooling/maintenance/set-member-role.mjs <email> [roleName]");
  process.exit(1);
}

const db = connectFirestore();
const normalized = email.toLowerCase();

let snap = await db.collection("members").where("work_email", "==", normalized).limit(5).get();
if (snap.empty) {
  snap = await db.collection("members").where("work_email", "==", email).limit(5).get();
}
if (snap.empty) {
  const all = await db.collection("members").limit(500).get();
  const matches = all.docs.filter((d) => {
    const data = d.data() || {};
    const w = typeof data.work_email === "string" ? data.work_email.trim().toLowerCase() : "";
    const p = typeof data.personal_email === "string" ? data.personal_email.trim().toLowerCase() : "";
    return w === normalized || p === normalized;
  });
  if (matches.length) {
    snap = { empty: false, docs: matches, size: matches.length };
  }
}

if (snap.empty) {
  console.error(`No member found for ${email}`);
  process.exit(1);
}

for (const doc of snap.docs) {
  const data = doc.data() || {};
  const name = [data.first_name, data.last_name].filter(Boolean).join(" ").trim() || doc.id;
  console.log(`Found: ${doc.id} (${name}) — was: ${data.role_name || data.role || "(none)"}`);
  await syncMemberPrimaryRole(db, doc.id, roleName, "set-member-role-script");
  const refreshed = await db.collection("members").doc(doc.id).get();
  const r = refreshed.data() || {};
  console.log(`Updated: ${doc.id} -> ${r.role_name || r.role} (role_id: ${r.role_id || ""})`);
}

console.log("\nDone.");
