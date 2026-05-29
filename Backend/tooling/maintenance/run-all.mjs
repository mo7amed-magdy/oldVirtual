#!/usr/bin/env node
/**
 * Pipeline: (1) apply safe format fixes (2) re-scan syntax.
 * Exit 1 if syntax errors remain; exit 2 if format-only changes were needed (dry-format already applied in step 1 with --write).
 */
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const exec = (args) =>
  spawnSync(process.execPath, args, {
    cwd: join(__dirname, "../.."),
    stdio: "inherit",
    windowsHide: true,
  });

console.log("[tooling/maintenance/run-all] Step 1/2 — safe format fixes…");
let r = exec([join(__dirname, "fix-format.mjs"), "--write"]);
if (r.status !== 0) process.exit(r.status ?? 1);

console.log("[tooling/maintenance/run-all] Step 2/2 — syntax detection…");
r = exec([join(__dirname, "detect-errors.mjs")]);
process.exit(r.status ?? 1);
