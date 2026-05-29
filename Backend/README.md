# Virtual Tracker API (Backend)

Node.js HTTP API for Virtual Tracker. Firebase Admin (Auth + Firestore). ESM (`"type": "module"`).

## Quick start

```bash
cd Backend
cp .env.example .env   # Firebase web + admin credentials
npm install
npm run dev            # default port 5712
```

Setup: [docs/firebase-new-project.md](docs/firebase-new-project.md), [docs/firestore-setup.md](docs/firestore-setup.md).

## Layout

| Path | Role |
|------|------|
| `index.js` | Entry: TLS dev workaround, org bootstrap, HTTP listen |
| `server.js` | Re-exports `createServer()` |
| **`src/`** | **Runtime API** — see [src/README.md](src/README.md) |
| **`tooling/`** | **Not loaded by server** — maintenance, seeds, ops — see [tooling/README.md](tooling/README.md) |
| `docs/` | Architecture, entity diagram, setup guides |

Full guide: [docs/DIRECTORY-STRUCTURE.md](docs/DIRECTORY-STRUCTURE.md)  
Entity model: [docs/entity-diagram.md](docs/entity-diagram.md)

## npm scripts

| Script | Purpose |
|--------|---------|
| `dev` / `start` | Run API |
| `sync:firebase-web` | Pull web config into `.env` / local json |
| `fix:all` | Format + syntax scan (`src/`; skips `tooling/` by default) |
| `seed:variants` | Manual UI test fixtures (dev Firebase only) |
| `role:set` | One-off member role (`-- email RoleName`) |
| `roles:reconcile` | Align all members with `member_roles` |

## Variant test data

**Not started with the API.** Use an isolated Firebase project:

```bash
npm run seed:variants
npm run seed:variants -- --dry-run
```

Details: [tooling/seeds/README.md](tooling/seeds/README.md).

## Production

- Set `NODE_ENV=production` and valid Firebase credentials on the host.
- Do **not** run `seed:variants` or `roles:reconcile` against production unless intentional.
- `compat/` is legacy surface — prefer `schema` CRUD + dedicated module routes for new features.
