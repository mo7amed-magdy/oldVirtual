# `src/` — runtime API

Loaded by `index.js` on every server start. **Do not** import from `tooling/`.

```
src/
├── app/           HTTP router (handle-request.js)
├── bootstrap/     Org-wide Firestore seeds (startup)
├── config/        Firebase Admin, feature flags
├── core/          HTTP server + logging
├── http/          CORS, JSON body, auth token, responses
├── lib/           Shared libraries (collection names)
└── modules/       Feature domains
    ├── auth/
    ├── members/          services + invite routes
    ├── member-relationships/
    ├── member-onboarding/
    ├── activity/
    ├── clients/
    ├── projects/
    ├── compat/           legacy frontend API (shrink over time)
    └── schema/           generic CRUD + catalog/
        ├── services/     schema-crud.service.js
        └── catalog/      entity definitions
```

Request order in `app/handle-request.js`: auth → invites → relationships → onboarding → activity → projects → clients → **compat** → schema.
