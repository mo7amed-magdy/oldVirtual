# Virtual Tracker Desktop Agent

Native Windows agent that captures **real desktop screenshots**, **active applications**, and **browser URLs** while your timer is **Active** in the web app.

## Requirements

- Windows 10/11
- Node.js 20+
- Backend + Frontend running locally (or set URLs in `.env`)
- Sign in to the web app with the **same account** as the agent

## Setup

```powershell
cd Desktop-Agent
copy .env.example .env
npm install
npm start
```

On first launch the agent opens **Agent sign-in** in your browser. After you log in, the token is sent to the agent automatically.

## How it works

1. **Sign in** via `/agent-auth` (browser → local callback on port `17389`)
2. In the web app, click **Start timer** (status → **Active**)
3. The agent polls your session every 5 seconds
4. While active it:
   - Captures a **full-screen screenshot** every 1–3 minutes (JPEG, stored in Firestore)
   - Logs the **foreground app** every 30 seconds
   - Logs **browser URLs** when Chrome/Edge address bar is readable (PowerShell UI Automation)

5. View data under **Activity → Screenshots / Apps / URLs** (per member)

## Tray menu

- **Sign in / Re-link account** — open auth page again
- **Open Virtual Tracker** — web dashboard
- **Quit**

## Environment

| Variable | Default |
|----------|---------|
| `VT_API_URL` | `http://localhost:5712` |
| `VT_WEB_URL` | `http://localhost:3000` |
| `VT_AUTH_PORT` | `17389` |

## Notes

- The agent only records while the web timer is **Active** (not Online or Idle).
- macOS/Linux URL capture is limited; Windows is fully supported.
- If `npm install` fails on native modules, run from an elevated terminal or install [Windows Build Tools](https://github.com/nodejs/node-gyp#on-windows).
