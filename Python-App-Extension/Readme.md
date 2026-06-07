# Virtual Tracker Python Agent

Native Windows agent — **screenshots**, **foreground apps**, and **browser URLs** while the web timer is **Active**.

## Quick start

```powershell
cd Python-App-Extension
copy .env.example .env
run.bat
```

Or: `python -m vt_agent`

## Backend

```env
ACTIVITY_DESKTOP_AGENT_INGEST_ENABLED=true
```

Restart the API after changing env vars.

## Project layout

```
Python-App-Extension/
├── main.py                 # Thin entry (delegates to vt_agent)
├── run.bat                 # venv + install + launch
├── pyproject.toml          # Package metadata
├── requirements.txt
├── scripts/
│   └── get-browser-url.ps1 # Chrome/Edge/Firefox URL via UI Automation
└── vt_agent/
    ├── __main__.py         # CLI entry
    ├── constants.py        # Timing & API limits
    ├── config.py           # Settings from .env
    ├── types.py            # Typed activity events
    ├── log.py              # Structured logging
    ├── auth/
    │   ├── server.py       # Local token callback (:17389)
    │   └── tokens.py       # Token persistence
    ├── client/
    │   ├── api.py          # Activity API (session, events)
    │   └── firebase.py     # Token refresh
    ├── capture/
    │   ├── activity.py     # Mouse/keyboard score
    │   ├── screen.py       # Full-screen JPEG (mss, reused per thread)
    │   ├── window.py       # Foreground app/title
    │   ├── browser_url.py  # PowerShell URL reader
    │   └── events.py       # Event builder
    ├── core/
    │   ├── controller.py   # Wires auth + API + tracker
    │   └── tracker.py      # 5s poll, capture while active
    └── ui/
        ├── app.py          # Main window
        ├── tray.py         # System tray
        └── theme.py        # Colors & copy
```

## Environment

| Variable | Default |
|----------|---------|
| `VT_API_URL` | `http://localhost:5712` |
| `VT_WEB_URL` | `http://localhost:3000` |
| `VT_AUTH_PORT` | `17389` |

## Production

```env
VT_API_URL=https://api.yourdomain.com
VT_WEB_URL=https://app.yourdomain.com
```

Install on **each employee PC**. Do not run alongside the Electron Desktop Agent (same auth port).

## Capture behavior

| Feature | Interval |
|---------|----------|
| Session poll | 5s |
| Screenshot | 90–210s (random) |
| App + URL log | 30s |

Data appears under **Activity → Screenshots / Apps / URLs**.
