// Node.js 26+ Windows SSL certificate fix for development
// This allows Firebase Admin SDK to connect to Google's servers
if (process.env.NODE_ENV !== "production") {
  process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";
}

import { createServer } from "./server.js";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { getDb } from "./src/config/firebase.js";
import { logStartup, logDbStatus, logError } from "./src/core/logger.js";
import { ensureOrganizationEntities } from "./src/bootstrap/entity-bootstrap.js";

let activeServer = null;

function resolvePort(rawPort) {
  const parsed = Number.parseInt(rawPort ?? "", 10);
  return Number.isFinite(parsed) ? parsed : 5712;
}

function registerServerErrorHandler(server, port) {
  server.on("error", (err) => {
    if (err?.code === "EADDRINUSE") {
      console.error(
        `Port ${port} is already in use. Stop the other process or set PORT in Backend/.env, e.g.:` +
          `\n  $env:PORT=5712; npm start`,
      );
      process.exit(1);
    }
    logError(err, "server");
    throw err;
  });
}

// Graceful shutdown
process.on("SIGTERM", () => {
  console.log("\n[shutdown] SIGTERM received, closing server...");
  if (activeServer) {
    activeServer.close(() => process.exit(0));
    return;
  }
  process.exit(0);
});
process.on("SIGINT", () => {
  console.log("\n[shutdown] SIGINT received, closing server...");
  if (activeServer) {
    activeServer.close(() => process.exit(0));
    return;
  }
  process.exit(0);
});

export function startServer(port = resolvePort(process.env.PORT)) {
  const server = createServer();
  activeServer = server;
  registerServerErrorHandler(server, port);

  server.listen(port, async () => {
    const db = getDb();
    logDbStatus(!!db, db ? null : "Firebase Admin not initialized");

    let version = "0.0.0";
    try {
      const pkgPath = new URL("./package.json", import.meta.url);
      const pkg = JSON.parse(readFileSync(pkgPath, "utf8"));
      if (typeof pkg.version === "string" && pkg.version.trim()) {
        version = pkg.version;
      }
    } catch {
      // Keep default version fallback.
    }

    const routes = [
      "/health",
      "/api/members",
      "/api/roles",
      "/api/member-roles",
      "/api/member-onboarding",
      "/api/member-relationships",
      "/api/invites",
      "/api/invite-projects",
      "/api/job-titles",
      "/api/departments",
      "/api/job-types",
      "/api/tax-types",
      "/api/employment",
      "/api/clients",
      "/api/client-budgets",
      "/api/client-invoicing",
      "/api/client-projects",
      "/api/projects",
      "/api/project-members",
      "/api/project-budgets",
      "/api/project-member-limits",
      "/api/tasks",
      "/api/task-comments",
      "/api/task-attachments",
      "/api/teams",
      "/api/team-members",
      "/api/team-projects",
      "/api/pay-rates",
      "/api/time-settings",
      "/api/limits",
    ];

    logStartup({
      version,
      port,
      nodeEnv: process.env.NODE_ENV || "development",
      routes,
    });

    console.log(`API server listening on http://localhost:${port}`);

    // Org-wide entity diagram bootstrap (roles, lookups, org options, relationships)
    if (db) {
      setTimeout(() => {
        ensureOrganizationEntities(db, "startup")
          .then((result) => {
            const n = result.created?.length ?? 0;
            console.log(`[startup] Entity diagram bootstrap: ${n} item(s) ensured`);
          })
          .catch((err) => {
            console.error("[startup] Entity diagram bootstrap failed:", err);
          });
      }, 2000);
    }
  });
  return server;
}

function isDirectExecution() {
  if (!process.argv[1]) return false;
  return import.meta.url === pathToFileURL(process.argv[1]).href;
}

if (isDirectExecution()) {
  startServer();
}
