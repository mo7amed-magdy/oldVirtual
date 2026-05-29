#!/usr/bin/env node
/**
 * Safe mechanical edits: strip trailing whitespace per line, ensure final newline.
 * Pass --write to apply; default is dry-run (report only).
 */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { walkBackendSourceFiles } from "./lib/walk-backend.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const BACKEND_ROOT = join(__dirname, "../..");

const write = process.argv.includes("--write");

const files = await walkBackendSourceFiles(BACKEND_ROOT, { skipFixing: false });
let changed = 0;
let inspected = 0;

for (const file of files) {
  inspected++;
  const original = readFileSync(file, "utf8");
  const lines = original.split(/\r?\n/);
  const trimmedLines = lines.map((line) => line.replace(/\s+$/, ""));
  let next = trimmedLines.join("\n");
  if (!next.endsWith("\n")) next += "\n";

  if (next !== original) {
    changed++;
    if (write) {
      writeFileSync(file, next, "utf8");
      console.log(`[fix-format] wrote ${file}`);
    } else {
      console.log(`[fix-format] would change ${file}`);
    }
  }
}

console.log(
  `[fix-format] ${write ? "applied" : "dry-run"}: ${changed}/${inspected} file(s) ${write ? "updated" : "need updates"}.`,
);
if (!write && changed > 0) {
  console.log("[fix-format] Re-run with: node tooling/maintenance/fix-format.mjs --write");
  process.exit(2);
}
