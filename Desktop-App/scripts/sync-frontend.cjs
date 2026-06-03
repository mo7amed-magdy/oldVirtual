/**
 * sync-frontend.js
 *
 * One-way sync: Frontend → Desktop-App/src/frontend/
 *
 * ✅ Only copies files that changed (timestamp + size diff)
 * ✅ Mirrors deletions (if file removed from Frontend, removed here too)
 * ✅ Never touches the original Frontend — everything stays inside Desktop-App
 * ✅ Syncs public/ assets separately into Desktop-App/public/
 *
 * Usage:
 *   node scripts/sync-frontend.js          (normal sync)
 *   node scripts/sync-frontend.js --force  (force re-copy everything)
 *   node scripts/sync-frontend.js --dry    (preview changes without copying)
 */

const fs = require("fs");
const path = require("path");

// ─── Configuration ─────────────────────────────────────────────────────────────

const FRONTEND_ROOT = path.resolve(__dirname, "../../Frontend");
const DEST_FRONTEND = path.resolve(__dirname, "../src/frontend");
const DEST_PUBLIC = path.resolve(__dirname, "../public");

// Directories to sync into src/frontend/
const SYNC_DIRS = [
  "components",
  "hooks",
  "lib",
  "types",
  "constants",
  "styles",
];

// Individual files to sync (src → dest relative paths)
const SYNC_FILES = [
  { src: "app/globals.css", dest: "globals.css" }, // Into src/frontend/globals.css
];

// Public assets to sync into Desktop-App/public/
const SYNC_PUBLIC = [
  "public", // Entire public/ directory
];

// Always excluded names
const EXCLUDE = new Set([
  "node_modules",
  ".next",
  ".git",
  ".env",
  ".env.local",
  ".env.example",
  ".npmrc",
  "tsconfig.tsbuildinfo",
  "package-lock.json",
  "package.json",
  "next.config.mjs",
  "next-env.d.ts",
  "postcss.config.mjs",
]);

// ─── CLI flags ─────────────────────────────────────────────────────────────────

const args = process.argv.slice(2);
const FORCE = args.includes("--force");
const DRY_RUN = args.includes("--dry");

// ─── Stats tracking ────────────────────────────────────────────────────────────

const stats = { copied: 0, skipped: 0, removed: 0, dirsCreated: 0 };

// ─── Helpers ───────────────────────────────────────────────────────────────────

function shouldExclude(name) {
  return EXCLUDE.has(name);
}

function ensureDir(dir) {
  if (!fs.existsSync(dir)) {
    if (!DRY_RUN) {
      fs.mkdirSync(dir, { recursive: true });
    }
    stats.dirsCreated++;
  }
}

function needsUpdate(srcPath, destPath) {
  if (FORCE) return true;
  if (!fs.existsSync(destPath)) return true;

  const srcStat = fs.statSync(srcPath);
  const destStat = fs.statSync(destPath);

  // Copy if source is newer OR sizes differ
  return srcStat.mtimeMs > destStat.mtimeMs || srcStat.size !== destStat.size;
}

function copyFile(srcPath, destPath, label) {
  if (!DRY_RUN) {
    ensureDir(path.dirname(destPath));
    fs.copyFileSync(srcPath, destPath);
  }
  stats.copied++;
  const tag = DRY_RUN ? "[DRY] " : "";
  console.log(`   ${tag}📄 ${label}`);
}

function removeItem(itemPath, label) {
  if (!DRY_RUN) {
    const stat = fs.statSync(itemPath);
    if (stat.isDirectory()) {
      fs.rmSync(itemPath, { recursive: true, force: true });
    } else {
      fs.unlinkSync(itemPath);
    }
  }
  stats.removed++;
  const tag = DRY_RUN ? "[DRY] " : "";
  console.log(`   ${tag}🗑️  ${label} (removed)`);
}

// ─── Core sync logic ──────────────────────────────────────────────────────────

function syncDir(src, dest, rootLabel) {
  ensureDir(dest);

  // Build set of source entries (excluding filtered names)
  const srcEntries = new Set();
  let srcItems = [];

  try {
    srcItems = fs.readdirSync(src, { withFileTypes: true });
  } catch {
    return; // Source dir doesn't exist or can't be read
  }

  for (const entry of srcItems) {
    if (shouldExclude(entry.name)) continue;

    srcEntries.add(entry.name);
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);

    if (entry.isDirectory()) {
      syncDir(srcPath, destPath, rootLabel);
    } else {
      if (needsUpdate(srcPath, destPath)) {
        const label = path.relative(rootLabel, destPath);
        copyFile(srcPath, destPath, label);
      } else {
        stats.skipped++;
      }
    }
  }

  // Mirror: remove files/dirs in dest that no longer exist in src
  let destItems = [];
  try {
    destItems = fs.readdirSync(dest, { withFileTypes: true });
  } catch {
    return;
  }

  for (const entry of destItems) {
    if (!srcEntries.has(entry.name)) {
      const destPath = path.join(dest, entry.name);
      const label = path.relative(rootLabel, destPath);
      removeItem(destPath, label);
    }
  }
}

// ─── Main ──────────────────────────────────────────────────────────────────────

function main() {
  console.log("");
  console.log(
    `🔄 Syncing Frontend → Desktop-App${DRY_RUN ? " [DRY RUN]" : ""}${FORCE ? " [FORCE]" : ""}`
  );
  console.log(`   Source:  ${FRONTEND_ROOT}`);
  console.log(`   Dest:    ${DEST_FRONTEND}`);
  console.log("");

  // Verify Frontend exists
  if (!fs.existsSync(FRONTEND_ROOT)) {
    console.error(`❌ Frontend directory not found: ${FRONTEND_ROOT}`);
    console.error(`   Make sure the Frontend project exists at the expected path.`);
    process.exit(1);
  }

  // 1. Sync source directories into src/frontend/
  console.log("── Source code ──────────────────────────────────");
  for (const dir of SYNC_DIRS) {
    const srcPath = path.join(FRONTEND_ROOT, dir);
    const destPath = path.join(DEST_FRONTEND, dir);

    if (!fs.existsSync(srcPath)) {
      console.log(`   ⚠ Skipping ${dir}/ (not found in Frontend)`);
      continue;
    }

    syncDir(srcPath, destPath, DEST_FRONTEND);
  }

  // 2. Sync individual files
  console.log("");
  console.log("── Individual files ────────────────────────────");
  for (const file of SYNC_FILES) {
    const srcPath = path.join(FRONTEND_ROOT, file.src);
    const destPath = path.join(DEST_FRONTEND, file.dest);

    if (!fs.existsSync(srcPath)) {
      console.log(`   ⚠ Skipping ${file.src} (not found)`);
      continue;
    }

    if (needsUpdate(srcPath, destPath)) {
      copyFile(srcPath, destPath, file.dest);
    } else {
      stats.skipped++;
    }
  }

  // 3. Sync public assets
  console.log("");
  console.log("── Public assets ───────────────────────────────");
  for (const pub of SYNC_PUBLIC) {
    const srcPath = path.join(FRONTEND_ROOT, pub);
    if (!fs.existsSync(srcPath)) {
      console.log(`   ⚠ Skipping ${pub}/ (not found)`);
      continue;
    }

    const stat = fs.statSync(srcPath);
    if (stat.isDirectory()) {
      // Sync contents of public/ into Desktop-App/public/
      syncDir(srcPath, DEST_PUBLIC, DEST_PUBLIC);
    }
  }

  // 4. Summary
  console.log("");
  console.log("────────────────────────────────────────────────");
  console.log(
    `✅ Sync complete: ${stats.copied} copied, ${stats.skipped} unchanged, ${stats.removed} removed, ${stats.dirsCreated} dirs created`
  );
  console.log("");
}

main();
