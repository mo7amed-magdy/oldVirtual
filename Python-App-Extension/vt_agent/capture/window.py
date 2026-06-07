import sys
from dataclasses import dataclass

from vt_agent.capture.app_names import normalize_app_display_name


@dataclass(frozen=True, slots=True)
class ForegroundWindow:
    app_name: str
    title: str
    exe_name: str


def get_foreground_window() -> ForegroundWindow:
    if sys.platform != "win32":
        return ForegroundWindow("Unknown", "Unknown", "unknown")
    try:
        import ctypes

        user32 = ctypes.windll.user32
        hwnd = user32.GetForegroundWindow()
        length = user32.GetWindowTextLengthW(hwnd) + 1
        buf = ctypes.create_unicode_buffer(length)
        user32.GetWindowTextW(hwnd, buf, length)
        title = buf.value.strip() or "Unknown"

        pid = ctypes.c_ulong()
        user32.GetWindowThreadProcessId(hwnd, ctypes.byref(pid))
        exe_name = "Unknown"
        try:
            import psutil

            exe_name = psutil.Process(pid.value).name() or "Unknown"
        except Exception:
            pass

        app_name = normalize_app_display_name(exe_name, title, exe_name)
        return ForegroundWindow(app_name, title, exe_name)
    except Exception:
        return ForegroundWindow("Unknown", "Unknown", "unknown")
