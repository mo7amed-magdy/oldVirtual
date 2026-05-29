# Virtual Tracker — Frontend

Next.js 16 App Router app: single authenticated shell with lazy-loaded feature chunks.

## Structure

```
Frontend/
├── app/              Next routes (/, /auth, /invite, …)
├── components/       UI — see components/README.md
├── lib/              API clients, Firebase, auth helpers
├── hooks/            Shared React hooks
├── constants/        Static labels & table config (mirror feature names)
├── types/            Shared TypeScript types
└── public/           Static assets
```

## Scripts

| Command | Use |
|---------|-----|
| `npm run dev` | Local dev (Turbopack) |
| `npm run dev:webpack` | Dev on Windows if `.next` EPERM issues |
| `npm run type-check` | `tsc --noEmit` — run before deploy |
| `npm run build` | Production build |
| `npm run start` | Serve production build |

## Environment (production)

Set on the host (never commit secrets):

- `NEXT_PUBLIC_API_URL` — backend base URL (HTTPS in production)
- Firebase web config via backend sync or env (see `lib/auth/backend-config.ts`)

Add your production domain in Firebase **Authentication → Authorized domains**.

## Deploy checklist

1. `npm run type-check`
2. `npm run build`
3. `npm run start` (or platform equivalent)
4. Verify login, role-based sidebar, and API calls against live backend
