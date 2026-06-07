import time
from typing import Any, Callable

import requests

from vt_agent.client.firebase import FirebaseTokenService
from vt_agent.constants import (
    EVENT_POST_TIMEOUT_SEC,
    EVENT_SOURCE,
    HTTP_TIMEOUT_SEC,
    REGISTER_SOURCE,
    TOKEN_REFRESH_BUFFER_MS,
)
from vt_agent.types import ActivityEvent


class ApiClient:
    def __init__(self, api_url: str) -> None:
        self._api_url = api_url.rstrip("/")
        self._session = requests.Session()
        self._firebase = FirebaseTokenService(self._api_url, self._session)
        self.id_token: str | None = None
        self.refresh_token: str | None = None
        self.on_tokens_refreshed: Callable[[str, str], None] | None = None

    def close(self) -> None:
        self._session.close()

    def set_tokens(self, id_token: str, refresh_token: str = "") -> None:
        self.id_token = id_token or None
        self.refresh_token = refresh_token or None

    @property
    def is_authenticated(self) -> bool:
        return bool(self.id_token)

    def _auth_headers(self) -> dict[str, str]:
        if not self.id_token:
            return {}
        return {"Authorization": f"Bearer {self.id_token}"}

    def refresh_token_if_needed(self) -> bool:
        if not self.id_token:
            return False
        if not self.refresh_token:
            return True
        exp = FirebaseTokenService.id_token_expiry_ms(self.id_token)
        if exp and exp > time.time() * 1000 + TOKEN_REFRESH_BUFFER_MS:
            return True
        refreshed = self._firebase.refresh(self.refresh_token)
        if not refreshed:
            return False
        self.id_token, self.refresh_token = refreshed
        if self.on_tokens_refreshed:
            self.on_tokens_refreshed(self.id_token, self.refresh_token)
        return True

    def fetch_session(self) -> dict[str, Any] | None:
        if not self.refresh_token_if_needed():
            return None
        try:
            res = self._session.get(
                f"{self._api_url}/api/activity/session",
                headers=self._auth_headers(),
                timeout=HTTP_TIMEOUT_SEC,
            )
            if not res.ok:
                return None
            return res.json().get("data")
        except requests.RequestException:
            return None

    def post_events(self, session_id: str, events: list[ActivityEvent]) -> bool:
        if not self.id_token or not events:
            return False
        if not self.refresh_token_if_needed():
            return False
        try:
            res = self._session.post(
                f"{self._api_url}/api/activity/events",
                headers={**self._auth_headers(), "Content-Type": "application/json"},
                json={"sessionId": session_id, "events": events, "source": EVENT_SOURCE},
                timeout=EVENT_POST_TIMEOUT_SEC,
            )
            if not res.ok:
                from vt_agent.log import log

                log.warning("Event upload failed (%s): %s", res.status_code, res.text[:200])
            return res.ok
        except requests.RequestException:
            return False

    def register_agent(self) -> bool:
        if not self.refresh_token_if_needed():
            return False
        try:
            res = self._session.post(
                f"{self._api_url}/api/activity/agent/register",
                headers={**self._auth_headers(), "Content-Type": "application/json"},
                json={"source": REGISTER_SOURCE},
                timeout=HTTP_TIMEOUT_SEC,
            )
            return res.ok
        except requests.RequestException:
            return False
