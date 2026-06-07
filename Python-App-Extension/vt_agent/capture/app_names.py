import re

BROWSER_EXE_NAMES = frozenset(
    {
        "chrome.exe",
        "msedge.exe",
        "firefox.exe",
        "brave.exe",
        "opera.exe",
        "vivaldi.exe",
        "waterfox.exe",
    }
)

EXE_DISPLAY_NAMES: dict[str, str] = {
    "chrome.exe": "Google Chrome",
    "msedge.exe": "Microsoft Edge",
    "firefox.exe": "Mozilla Firefox",
    "brave.exe": "Brave",
    "opera.exe": "Opera",
    "vivaldi.exe": "Vivaldi",
    "cursor.exe": "Cursor",
    "code.exe": "VS Code",
    "devenv.exe": "Visual Studio",
    "explorer.exe": "File Explorer",
    "python.exe": "Python",
    "pythonw.exe": "Python",
    "windowsterminal.exe": "Windows Terminal",
    "wt.exe": "Windows Terminal",
    "powershell.exe": "PowerShell",
    "cmd.exe": "Command Prompt",
    "slack.exe": "Slack",
    "teams.exe": "Microsoft Teams",
    "discord.exe": "Discord",
    "notepad.exe": "Notepad",
    "winword.exe": "Microsoft Word",
    "excel.exe": "Microsoft Excel",
    "powerpnt.exe": "PowerPoint",
    "figma.exe": "Figma",
}

_INVALID_APP_RE = re.compile(
    r"^(current-web-contents|chrome-extension|devtools|blob|data|about):",
    re.IGNORECASE,
)


def is_invalid_app_token(value: str) -> bool:
    text = (value or "").strip()
    if not text or text.lower() == "unknown":
        return True
    lower = text.lower()
    if "://" in text or "media-stream" in lower:
        return True
    if _INVALID_APP_RE.match(text):
        return True
    return False


def app_name_from_title_suffix(title: str) -> str:
    if " - " not in title:
        return ""
    suffix = title.rsplit(" - ", 1)[-1].strip()
    if is_invalid_app_token(suffix):
        return ""
    return suffix


def normalize_app_display_name(raw_name: str, title: str, exe_name: str) -> str:
    exe_key = (exe_name or "").strip().lower()
    candidate = (raw_name or "").strip()

    if is_invalid_app_token(candidate):
        candidate = exe_name.strip() if exe_name else ""
    if is_invalid_app_token(candidate):
        candidate = app_name_from_title_suffix(title)
    if is_invalid_app_token(candidate):
        candidate = "Unknown"

    if exe_key in EXE_DISPLAY_NAMES:
        return EXE_DISPLAY_NAMES[exe_key]

    lower = candidate.lower()
    if lower in EXE_DISPLAY_NAMES:
        return EXE_DISPLAY_NAMES[lower]

    if candidate.lower().endswith(".exe"):
        stem = candidate[:-4].replace(".", " ").strip()
        if stem:
            return stem.title()

    return candidate


def is_browser_exe(exe_name: str) -> bool:
    return (exe_name or "").strip().lower() in BROWSER_EXE_NAMES
