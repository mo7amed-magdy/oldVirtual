import { GoogleAuthProvider, signInWithPopup, signInWithRedirect, type Auth } from "firebase/auth"

function googleProvider(): GoogleAuthProvider {
  const provider = new GoogleAuthProvider()
  provider.setCustomParameters({ prompt: "select_account" })
  return provider
}

/**
 * Prefer popup on localhost (redirect is fragile with dev HMR / Strict Mode).
 * Use redirect on production hosts when popups are often blocked.
 */
export async function signInWithGoogleAccount(auth: Auth): Promise<void> {
  const provider = googleProvider()
  const host = typeof window !== "undefined" ? window.location.hostname : ""
  const preferPopup =
    host === "localhost" || host === "127.0.0.1" || host.endsWith(".localhost")

  if (preferPopup) {
    try {
      await signInWithPopup(auth, provider)
      return
    } catch (e) {
      const code =
        e && typeof e === "object" && "code" in e ? String((e as { code: unknown }).code) : ""
      if (code !== "auth/popup-blocked" && code !== "auth/popup-closed-by-user") {
        throw e
      }
    }
  }

  await signInWithRedirect(auth, provider)
}
