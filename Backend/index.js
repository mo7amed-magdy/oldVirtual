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
import { initializeMemberRelationships } from "./src/modules/member-relationships/migrate.js";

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

    // Auto-initialize member relationships if needed (non-blocking)
    if (db) {
      setTimeout(() => {
        initializeMemberRelationships().then((result) => {
          if (result.alreadyCompleted) {
            console.log("[startup] Member relationships already initialized");
          } else if (result.success) {
            console.log(`[startup] Member relationships initialized: ${result.relationshipsCreated || 0} relationships created`);
          } else {
            console.log("[startup] Member relationships initialization skipped:", result.reason);
          }
        }).catch((err) => {
          console.error("[startup] Member relationships auto-init failed:", err);
        });
      }, 2000); // Delay to let Firebase fully connect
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
