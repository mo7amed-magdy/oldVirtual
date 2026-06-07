import os
from dataclasses import dataclass
from pathlib import Path

PACKAGE_ROOT = Path(__file__).resolve().parent
PROJECT_ROOT = PACKAGE_ROOT.parent
SCRIPTS_DIR = PROJECT_ROOT / "scripts"
ENV_FILE = PROJECT_ROOT / ".env"
STORE_FILE = PROJECT_ROOT / "agent-store.json"


def _load_env_file() -> None:
    if not ENV_FILE.exists():
        return
    for line in ENV_FILE.read_text(encoding="utf-8").splitlines():
        text = line.strip()
        if not text or text.startswith("#") or "=" not in text:
            continue
        key, _, val = text.partition("=")
        key = key.strip()
        val = val.strip().strip('"').strip("'")
        if key and key not in os.environ:
            os.environ[key] = val


@dataclass(frozen=True, slots=True)
class Settings:
    api_url: str
    web_url: str
    auth_port: int
    store_path: Path
    url_script_path: Path

    @classmethod
    def load(cls) -> "Settings":
        _load_env_file()
        return cls(
            api_url=os.environ.get("VT_API_URL", "http://localhost:5712").rstrip("/"),
            web_url=os.environ.get("VT_WEB_URL", "http://localhost:3000").rstrip("/"),
            auth_port=int(os.environ.get("VT_AUTH_PORT", "17389")),
            store_path=STORE_FILE,
            url_script_path=SCRIPTS_DIR / "get-browser-url.ps1",
        )

    @property
    def agent_auth_url(self) -> str:
        from vt_agent.constants import AGENT_AUTH_PATH

        return f"{self.web_url}{AGENT_AUTH_PATH}?port={self.auth_port}"


settings = Settings.load()
