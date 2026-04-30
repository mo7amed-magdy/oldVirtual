import { getApps, initializeApp, type FirebaseApp, type FirebaseOptions } from "firebase/app"
import { getAuth, type Auth } from "firebase/auth"
import { fetchFirebaseWebConfigFromBackend } from "@/lib/auth/backend-config"

let app: FirebaseApp | null = null
let authInstance: Auth | null = null
let initPromise: Promise<FirebaseApp> | null = null

/**
 * Initializes Firebase from public config provided by the Backend.
 */
export async function initFirebase(): Promise<FirebaseApp> {
  if (app) return app
  if (initPromise) return initPromise
  initPromise = (async () => {
    const config: FirebaseOptions = await fetchFirebaseWebConfigFromBackend()
    const existing = getApps()[0]
    if (existing) {
      app = existing
    } else {
      app = initializeApp(config)
    }
    authInstance = getAuth(app)
    return app
  })()
  return initPromise
}

export function getFirebaseAuth(): Auth {
  if (!authInstance) {
    throw new Error("initFirebase() has not completed yet")
  }
  return authInstance
}
