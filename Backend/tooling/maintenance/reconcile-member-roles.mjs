#!/usr/bin/env node
/**
 * Align every member's primary role across `members`, `member_roles`, and `roles`.
 * Run from Backend/: node --env-file-if-exists=.env tooling/maintenance/reconcile-member-roles.mjs
 */
import { connectFirestore } from "../seeds/lib/firestore.mjs";
import { alignMemberRoleTables } from "../../src/modules/members/services/relation-sync.js";

const db = connectFirestore();
const snap = await db.collection("members").limit(500).get();
let aligned = 0;
let failed = 0;

for (const doc of snap.docs) {
  try {
    await alignMemberRoleTables(db, doc.id, "reconcile-script");
    aligned++;
    console.log(`[ok] ${doc.id}`);
  } catch (e) {
    failed++;
    console.error(`[fail] ${doc.id}:`, e instanceof Error ? e.message : e);
  }
}

console.log(`\nDone. aligned=${aligned} failed=${failed} total=${snap.size}`);
process.exit(failed > 0 ? 1 : 0);
