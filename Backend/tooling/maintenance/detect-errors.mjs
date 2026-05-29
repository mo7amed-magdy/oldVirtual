#!/usr/bin/env node
/**
 * Scan Backend JavaScript sources and run `node --check` on each file.
 * Catches syntax/parsing errors. Does not resolve runtime or import graph issues.
 */
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { walkBackendSourceFiles } from "./lib/walk-backend.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const BACKEND_ROOT = join(__dirname, "../..");

const files = await walkBackendSourceFiles(BACKEND_ROOT, { skipTooling: false });
const failures = [];

for (const file of files) {
  const r = spawnSync(process.execPath, ["--check", file], {
    encoding: "utf8",
    windowsHide: true,
  });
  if (r.status !== 0) {
    failures.push({
      file,
      stderr: (r.stderr || "").trim(),
      stdout: (r.stdout || "").trim(),
    });
  }
}

if (failures.length) {
  console.error(`\n[tooling/maintenance/detect-errors] ${failures.length} file(s) failed syntax check:\n`);
  for (const f of failures) {
    console.error(`--- ${f.file}`);
    if (f.stderr) console.error(f.stderr);
    if (f.stdout) console.error(f.stdout);
    console.error("");
  }
  process.exit(1);
}

console.log(`[tooling/maintenance/detect-errors] OK — ${files.length} file(s) passed node --check.`);
