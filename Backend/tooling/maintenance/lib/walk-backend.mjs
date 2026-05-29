/**
 * Collect source files under the Backend tree (excluding noise dirs).
 * @param {string} backendRoot
 * @param {{ skipTooling?: boolean }} [opts]
 * @returns {Promise<string[]>}
 */
export async function walkBackendSourceFiles(backendRoot, opts = {}) {
  const { skipTooling = true } = opts;
  const skipNames = new Set(["node_modules", ".git", "dist", "build", ".next", "coverage"]);
  if (skipTooling) skipNames.add("tooling");

  const exts = new Set([".js", ".mjs", ".cjs"]);
  const out = [];

  async function walk(dir) {
    const { readdir } = await import("node:fs/promises");
    const { join } = await import("node:path");
    const entries = await readdir(dir, { withFileTypes: true });
    for (const e of entries) {
      if (skipNames.has(e.name)) continue;
      const p = join(dir, e.name);
      if (e.isDirectory()) {
        await walk(p);
      } else if (e.isFile()) {
        const lower = e.name.toLowerCase();
        const dot = lower.lastIndexOf(".");
        const ext = dot >= 0 ? lower.slice(dot) : "";
        if (exts.has(ext)) out.push(p);
      }
    }
  }

  await walk(backendRoot);
  return out.sort();
}
