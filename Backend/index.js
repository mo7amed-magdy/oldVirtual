import { createServer } from "./server.js";

const port = Number.parseInt(process.env.PORT ?? "3001", 10);
const server = createServer();

server.on("error", (err) => {
  if (err.code === "EADDRINUSE") {
    console.error(
      `Port ${port} is already in use. Stop the other process or set PORT in Backend/.env, e.g.:` +
        `\n  $env:PORT=3002; npm start`,
    );
    process.exit(1);
  }
  throw err;
});

server.listen(port, () => {
  console.log(`API server listening on http://localhost:${port}`);
});
