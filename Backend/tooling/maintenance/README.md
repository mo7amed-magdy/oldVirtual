# Maintenance utilities

One-off and repeatable **non-runtime** tasks: format, syntax scan, Firestore role alignment.

## Safe for CI / every dev session

- **`fix-format.mjs`** — trailing whitespace + final newline
- **`detect-errors.mjs`** — `node --check` on all Backend `*.js` / `*.mjs`
- **`run-all.mjs`** — format `--write` then detect

```bash
npm run fix:all
# or
npm run fix:format:write
npm run fix:detect
```

## Run only when needed (data surgery)

Requires `.env` + Firestore credentials. Use on **dev/staging** unless you know the impact.

| Script | npm | Purpose |
|--------|-----|---------|
| `set-member-role.mjs` | `npm run role:set -- email Owner` | Set one member's primary role |
| `reconcile-member-roles.mjs` | `npm run roles:reconcile` | Align all members with `member_roles` |

```bash
node --env-file-if-exists=.env tooling/maintenance/reconcile-member-roles.mjs
node --env-file-if-exists=.env tooling/maintenance/set-member-role.mjs you@example.com Owner
```

## Exit codes

| Script | `0` | non-zero |
|--------|-----|----------|
| `detect-errors` | all OK | syntax failures |
| `fix-format` | clean or written | `2` dry-run found changes |
| `run-all` | format + syntax pass | inherited from detect |
