# Switch to a new Firebase project

Use this when the current project hits **quota exceeded** (Firestore reads/writes, Auth, Storage, etc.) and you want a fresh Firebase project.

This app reads Firebase **only from the Backend** for the web client config (`/api/auth/firebase-config`). You do **not** need `NEXT_PUBLIC_FIREBASE_*` in the Frontend.

---

## 1. Create the Firebase project

1. Open [Firebase Console](https://console.firebase.google.com/) → **Add project**.
2. Name it (e.g. `virtual-tracker-dev-2`) → continue.
3. **Google Analytics** is optional (can disable).
4. Wait until the project is ready.

**Billing:** Spark (free) has tight Firestore/Auth limits. For real usage or heavy dev seed data, attach **Blaze (pay-as-you-go)** with a budget alert.

---

## 2. Enable products

### Authentication

1. **Build → Authentication → Get started**
2. **Sign-in method** — enable what you use in the app:
   - **Email/Password** (required for email login)
   - **Google** (optional; add support email)
   - **Apple** (optional)
3. **Settings → Authorized domains** — ensure these exist:
   - `localhost`
   - Your production domain when you deploy

### Firestore

1. **Build → Firestore Database → Create database**
2. Start in **production mode** (rules can be tightened later).
3. Pick a **region** (e.g. `us-central1`) — cannot change later easily.

### Storage (profile avatars)

1. **Build → Storage → Get started**
2. Use default bucket (same project).

---

## 3. Register the web app (client config)

1. **Project settings** (gear) → **Your apps** → **Web** (`</>`) → **Add app**.
2. Register app (nickname e.g. `virtual-tracker-web`).
3. Auto-sync (recommended):

```bash
cd Backend
npm run sync:firebase-web
```

4. Or copy the `firebaseConfig` values into **`Backend/.env`** or `firebase-web.local.json` (see `firebase-web.local.json.example`):

```env
FIREBASE_API_KEY=...
FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_STORAGE_BUCKET=your-project-id.firebasestorage.app
FIREBASE_MESSAGING_SENDER_ID=...
FIREBASE_APP_ID=1:...:web:...
FIREBASE_MEASUREMENT_ID=G-...   # optional
```

`FIREBASE_PROJECT_ID` must match the new project everywhere (env + service account JSON).

---

## 4. Backend Admin credentials (required)

The API uses **Firebase Admin** for Firestore, Auth verify, Storage. Pick **one** method:

### Option A — Local JSON file (recommended for dev)

1. **Project settings → Service accounts**
2. **Generate new private key** → download JSON
3. Save as:

   `Backend/firebase-admin.local.json`

   (Already in `.gitignore` — never commit this file.)

### Option B — Environment variables

In `Backend/.env`, either paste the full JSON on one line:

```env
FIREBASE_SERVICE_ACCOUNT={"type":"service_account","project_id":"your-project-id",...}
```

Or split fields:

```env
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-...@your-project-id.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
```

### Option C — Path variable

```env
GOOGLE_APPLICATION_CREDENTIALS=D:\path\to\your-service-account.json
```

---

## 5. Frontend env (unchanged pattern)

`Frontend/.env` only needs the API URL:

```env
NEXT_PUBLIC_API_URL=http://localhost:5712
```

Restart the Frontend dev server after any env change.

---

## 6. Deploy Firestore indexes

From the repo root (or `Backend/` where `firebase.json` lives):

```bash
cd Backend
firebase login
firebase use --add
# select your NEW project id

firebase deploy --only firestore:indexes --project YOUR_NEW_PROJECT_ID
```

See also [firestore-setup.md](firestore-setup.md) if queries fail with “requires an index”.

---

## 7. Restart and verify

1. Stop Backend and Frontend dev servers.
2. Start Backend:

   ```bash
   cd Backend
   npm run dev
   ```

3. Check config (browser or curl):

   `http://localhost:5712/api/auth/firebase-config`

   Response should show `success: true` and `config.projectId` = **your new project id**.

4. Start Frontend:

   ```bash
   cd Frontend
   npm run dev
   ```

5. Open the app in a **private/incognito** window (or sign out) so old Auth tokens from the old project are not reused.

6. Sign up / sign in again — **users and Firestore data do not migrate** automatically.

---

## 8. Optional: demo data on the new project

The old seed script was removed after one run. To populate test members/projects again, you would need a new seed script or manual data entry. New project = empty database.

---

## Checklist

| Step | Done |
|------|------|
| New Firebase project created | ☐ |
| Auth providers enabled + `localhost` authorized | ☐ |
| Firestore database created | ☐ |
| Storage enabled | ☐ |
| Web app config → `Backend/.env` `FIREBASE_*` | ☐ |
| Service account → `firebase-admin.local.json` (or env) | ☐ |
| `FIREBASE_PROJECT_ID` matches in env + service account | ☐ |
| `firebase deploy --only firestore:indexes` | ☐ |
| Backend restarted, `/api/auth/firebase-config` OK | ☐ |
| Frontend `NEXT_PUBLIC_API_URL` points to Backend | ☐ |
| Signed in with new account (not old project token) | ☐ |

---

## Troubleshooting

| Symptom | Fix |
|---------|-----|
| `Firebase Admin is not configured` | Add service account (step 4). |
| `Firebase web app config is not set` | Fill all `FIREBASE_*` vars in `Backend/.env`. |
| `PERMISSION_DENIED` / rules | New Firestore starts with production rules; Admin SDK bypasses rules — usually means wrong project/credentials. |
| `RESOURCE_EXHAUSTED` / quota | Confirm Backend `.env` points to the **new** project; old project still hit if env not updated. After quota resets, use app throttles (presence light lookup, bootstrap session cache, dev polling) so Spark is not exhausted again — see `Frontend/lib/config/firestore-throttle.ts`. |
| Login works but no data | Expected — new empty Firestore. |
| Google sign-in fails | Enable Google provider; add `localhost` to authorized domains. |
| Index errors in logs | Run `firebase deploy --only firestore:indexes` for the new project. |

---

## Files to update (summary)

| File | What to change |
|------|----------------|
| `Backend/.env` | All `FIREBASE_*` web config values |
| `Backend/firebase-admin.local.json` | Replace with new project's service account JSON |
| `Frontend/.env` | `NEXT_PUBLIC_API_URL` only (if port/host changed) |

Do **not** commit `.env` or `firebase-admin.local.json`.
