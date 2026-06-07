import subprocess
import sys
from pathlib import Path

from vt_agent.constants import MAX_URL_LEN, URL_SCRIPT_TIMEOUT_SEC


class BrowserUrlReader:
    def __init__(self, script_path: Path) -> None:
        self._script_path = script_path

    def read_active_url(self) -> str:
        if sys.platform != "win32" or not self._script_path.exists():
            return ""
        try:
            result = subprocess.run(
                [
                    "powershell",
                    "-NoProfile",
                    "-ExecutionPolicy",
                    "Bypass",
                    "-File",
                    str(self._script_path),
                ],
                capture_output=True,
                text=True,
                timeout=URL_SCRIPT_TIMEOUT_SEC,
                check=False,
            )
            url = (result.stdout or "").strip()
            if url.startswith("http://") or url.startswith("https://"):
                return url[:MAX_URL_LEN]
        except (subprocess.SubprocessError, OSError):
            pass
        return ""
