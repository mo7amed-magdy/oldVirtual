/**
 * Manual Firestore seed for Desktop People, Profile, and Projects UI.
 * NOT imported by the API server — run explicitly:
 *
 *   cd Backend
 *   node --env-file-if-exists=.env test-data/seed-variant-data.mjs
 *   node --env-file-if-exists=.env test-data/seed-variant-data.mjs --clear
 *   node --env-file-if-exists=.env test-data/seed-variant-data.mjs --clear-only
 *   node --env-file-if-exists=.env test-data/seed-variant-data.mjs --dry-run
 */
import { connectFirestore } from "./lib/firestore.mjs";
import { batchSetCollection, batchDeleteIds } from "./lib/batch-write.mjs";
import { buildCatalog } from "./variant-catalog/build-catalog.mjs";
import { SEED_TAG } from "./lib/stable-id.mjs";
import { updateTreeCache } from "../src/modules/member-relationships/service.js";

const args = new Set(process.argv.slice(2));
const dryRun = args.has("--dry-run");
const clearOnly = args.has("--clear-only");
const shouldClear = clearOnly || args.has("--clear");
const skipTree = args.has("--skip-tree-cache");

/** Delete order: children before parents where possible */
const WRITE_ORDER = [
  "task_comments",
  "task_subtasks",
  "task_attachments",
  "tasks",
  "invite_projects",
  "invites",
  "client_projects",
  "team_projects",
  "project_member_limits",
  "project_budgets",
  "project_members",
  "projects",
  "client_invoicing",
  "client_budgets",
  "clients",
  "team_members",
  "teams",
  "member_relationships",
  "member_onboarding",
  "limits",
  "time_settings",
  "pay_rates",
  "employment",
  "member_roles",
  "member_presence",
  "members",
  "members_field_data",
  "tax_types",
  "job_types",
  "departments",
  "job_titles",
  "roles",
];

const CLEAR_ORDER = [...WRITE_ORDER, "member_tree_cache"];

/** Remove every doc tagged with this seed (covers v1 IDs and orphans). */
async function clearAllBySeedTag(db) {
  let total = 0;
  for (const collection of CLEAR_ORDER) {
    const snap = await db.collection(collection).where("_seedTag", "==", SEED_TAG).get();
    if (snap.empty) continue;
    const ids = snap.docs.map((d) => d.id);
    total += ids.length;
    console.log(`  tag-delete ${collection}: ${ids.length}`);
    if (!dryRun) await batchDeleteIds(db, collection, ids);
  }
  if (total === 0) console.log("  (no tagged documents found)");
  return total;
}

async function clearSeed(db, registry) {
  await clearAllBySeedTag(db);
  const byCollection = new Map();
  for (const { collection, id } of registry) {
    if (!byCollection.has(collection)) byCollection.set(collection, []);
    byCollection.get(collection).push(id);
  }
  for (const collection of CLEAR_ORDER) {
    const ids = byCollection.get(collection);
    if (!ids?.length) continue;
    console.log(`  id-delete ${collection}: ${ids.length}`);
    if (!dryRun) await batchDeleteIds(db, collection, ids);
  }
}

async function writeSeed(db, collections) {
  for (const collection of WRITE_ORDER) {
    const rows = collections[collection];
    if (!rows?.length) continue;
    console.log(`  write ${collection}: ${rows.length}`);
    if (!dryRun) await batchSetCollection(db, collection, rows);
  }
}

async function rebuildTreeCaches(db, members) {
  const memberIds = members.map((m) => m.id).filter(Boolean);
  console.log(`  rebuild member_tree_cache for ${memberIds.length} members…`);
  if (dryRun) return;
  for (const memberId of memberIds) {
    try {
      await updateTreeCache(db, memberId);
    } catch (e) {
      console.warn(`    tree cache failed for ${memberId}:`, e instanceof Error ? e.message : e);
    }
  }
}

async function main() {
  const db = connectFirestore();
  const { collections, registry, meta } = buildCatalog();
  console.log(`\n=== Variant test data (${SEED_TAG} v${meta.seedVersion ?? "?"}) ===\n`);

  console.log("Planned document counts:");
  for (const [name, count] of Object.entries(meta.counts).sort((a, b) => a[0].localeCompare(b[0]))) {
    console.log(`  ${name}: ${count}`);
  }
  console.log(`  TOTAL: ${registry.length}\n`);

  if (shouldClear) {
    console.log(dryRun ? "[dry-run] Would clear seed documents:\n" : "Clearing seed documents:\n");
    await clearSeed(db, registry);
    if (clearOnly) {
      console.log("\nDone (--clear-only).\n");
      return;
    }
    console.log("");
  }

  console.log(dryRun ? "[dry-run] Would write:\n" : "Writing:\n");
  await writeSeed(db, collections);

  if (!skipTree) {
    await rebuildTreeCaches(db, collections.members);
  }

  console.log("\nSeed complete.");
  console.log("Covers: People (members, teams, invites, onboarding, tree), Profile tabs data, Projects (clients, projects, tasks).");
  console.log("Does NOT create Firebase Auth users or User_profiles — sign in with your account, or link firebase_uid on a member row manually.\n");
}

main().catch((err) => {
  console.error("\nSeed failed:", err instanceof Error ? err.message : err);
  process.exit(1);
});
