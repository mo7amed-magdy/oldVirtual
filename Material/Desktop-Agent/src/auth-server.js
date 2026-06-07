import http from "node:http";
import { AUTH_PORT } from "./config.js";

/**
 * @param {{ onToken: (payload: { idToken: string; refreshToken?: string }) => void }} handlers
 */
export function startAuthServer(handlers) {
  const server = http.createServer((req, res) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");

    if (req.method === "GET" && req.url === "/health") {
      res.writeHead(200, { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" });
      res.end(JSON.stringify({ ok: true, agent: "electron" }));
      return;
    }

    if (req.method === "OPTIONS") {
      res.writeHead(204);
      res.end();
      return;
    }

    if (req.method === "POST" && req.url === "/auth") {
      let body = "";
      req.on("data", (chunk) => {
        body += chunk;
      });
      req.on("end", () => {
        try {
          const parsed = JSON.parse(body || "{}");
          const token = typeof parsed.idToken === "string" ? parsed.idToken : "";
          const refreshToken =
            typeof parsed.refreshToken === "string" ? parsed.refreshToken : "";
          if (!token) {
            res.writeHead(400, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ success: false, error: "idToken required" }));
            return;
          }
          handlers.onToken({ idToken: token, refreshToken: refreshToken || undefined });
          res.writeHead(200, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ success: true }));
        } catch {
          res.writeHead(400, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ success: false, error: "Invalid JSON" }));
        }
      });
      return;
    }

    res.writeHead(404);
    res.end();
  });

  server.listen(AUTH_PORT, "127.0.0.1", () => {
    console.log(`[agent] Auth callback listening on http://127.0.0.1:${AUTH_PORT}`);
  });

  return server;
}
