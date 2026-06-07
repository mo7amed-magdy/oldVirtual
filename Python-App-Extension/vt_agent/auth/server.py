import json
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from typing import Callable

from vt_agent.constants import AUTH_PATH, HEALTH_PATH
from vt_agent.log import log


class AuthServer:
    def __init__(self, port: int, on_token: Callable[[str, str], None]) -> None:
        self._port = port
        self._on_token = on_token
        self._server: ThreadingHTTPServer | None = None
        self._thread: threading.Thread | None = None

    def start(self) -> None:
        if self._thread and self._thread.is_alive():
            return

        handler_cls = self._build_handler()

        def run() -> None:
            self._server = ThreadingHTTPServer(("127.0.0.1", self._port), handler_cls)
            log.info("Auth callback listening on http://127.0.0.1:%s", self._port)
            self._server.serve_forever()

        self._thread = threading.Thread(target=run, name="vt-auth-server", daemon=True)
        self._thread.start()

    def stop(self) -> None:
        if self._server:
            self._server.shutdown()
            self._server.server_close()
            self._server = None

    def _build_handler(self) -> type[BaseHTTPRequestHandler]:
        on_token = self._on_token

        class Handler(BaseHTTPRequestHandler):
            def log_message(self, format: str, *args: object) -> None:
                return

            def _json(self, code: int, payload: dict[str, object]) -> None:
                body = json.dumps(payload).encode("utf-8")
                self.send_response(code)
                self.send_header("Access-Control-Allow-Origin", "*")
                self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
                self.send_header("Access-Control-Allow-Headers", "Content-Type")
                self.send_header("Content-Type", "application/json")
                self.end_headers()
                self.wfile.write(body)

            def do_GET(self) -> None:
                if self.path != HEALTH_PATH:
                    self._json(404, {"success": False, "error": "Not found"})
                    return
                self._json(200, {"ok": True, "agent": "python", "version": "0.2.0"})

            def do_OPTIONS(self) -> None:
                self._json(204, {})

            def do_POST(self) -> None:
                if self.path != AUTH_PATH:
                    self._json(404, {"success": False, "error": "Not found"})
                    return
                length = int(self.headers.get("Content-Length", 0))
                raw = self.rfile.read(length).decode("utf-8") if length else "{}"
                try:
                    parsed = json.loads(raw or "{}")
                    id_token = parsed.get("idToken") if isinstance(parsed.get("idToken"), str) else ""
                    refresh = parsed.get("refreshToken") if isinstance(parsed.get("refreshToken"), str) else ""
                    if not id_token:
                        self._json(400, {"success": False, "error": "idToken required"})
                        return
                    on_token(id_token, refresh)
                    self._json(200, {"success": True})
                except json.JSONDecodeError:
                    self._json(400, {"success": False, "error": "Invalid JSON"})

        return Handler
