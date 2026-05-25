# Virtual Tracker API (Backend)

Node.js HTTP API for the Virtual Tracker desktop app. Uses Firebase Admin (Auth + Firestore).

## Quick start

```bash
cd Backend
cp .env.example .env   # fill Firebase web + admin credentials
npm install
npm run dev            # default port 5712
```

See [docs/firebase-new-project.md](docs/firebase-new-project.md) for Firebase setup and [docs/firestore-setup.md](docs/firestore-setup.md) for indexes.

## Layout

Full directory guide: **[docs/DIRECTORY-STRUCTURE.md](docs/DIRECTORY-STRUCTURE.md)**

| Path | Role |
|------|------|
| `index.js` | Process entry: TLS dev fix, org entity bootstrap, HTTP listen |
| `server.js` | Re-exports `createServer()` from `src/core` |
| `src/app/` | Request router — wires `/api/*` to feature modules |
| `src/bootstrap/` | Org-wide Firestore seeds on startup |
| `src/config/` | Firebase Admin + feature flags (activity) |
| `src/http/` | CORS, JSON body, response helpers |
| `src/modules/` | Feature routes and services (auth, members, clients, …) |
| `docs/` | Architecture and setup documentation |
| `scripts/` | One-off maintenance scripts |

Entity model and API map: [docs/entity-diagram.md](docs/entity-diagram.md).

## Variant test data (manual)

Rich Firestore fixtures for People, Profile, and Projects UI testing live in [test-data/](test-data/). They are **not** started with the API — run explicitly:

```bash
node --env-file-if-exists=.env test-data/seed-variant-data.mjs
```
