# Backend tooling

Scripts here are **not loaded by the API server** (`index.js` / `src/`). Run them manually or from npm scripts when needed.

| Folder | Purpose | When to use |
|--------|---------|-------------|
| **`maintenance/`** | Format, syntax scan, one-off Firestore repairs | `npm run fix:all` in CI/dev; `role:set` / `roles:reconcile` only after schema/role changes |
| **`seeds/`** | Variant UI test fixtures (`_seedTag`) | Dev/QA on an isolated Firebase project — never production |
| **`ops/`** | Firebase web config sync | New project or rotated web API keys |

## npm scripts

```bash
npm run fix:all              # whitespace + syntax (src/ only skips tooling/)
npm run sync:firebase-web    # .env / firebase-web.local.json
npm run seed:variants        # seed variant test data
npm run seed:variants -- --dry-run
npm run role:set -- email@example.com Owner
npm run roles:reconcile
```

Runtime API code lives only under **`../src/`**.
