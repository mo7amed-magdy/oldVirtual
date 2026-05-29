/**
 * User-facing text for common Firebase Auth errors. Many map to Console configuration, not app bugs.
 */
export function formatAuthError(err: unknown): string {
  const code =
    err && typeof err === "object" && err !== null && "code" in err
      ? String((err as { code: unknown }).code)
      : ""
  if (code === "auth/operation-not-allowed") {
    return "This sign-in method is disabled for your Firebase project. In Firebase Console open Authentication → Sign-in method, then enable the method you are using: Email/Password, Google, Apple, or Email link (passwordless)."
  }
  if (code === "auth/admin-restricted-operation") {
    return "This operation is blocked by your Firebase project settings. Check Authentication in the Firebase Console and any App Check / blocking rules."
  }
  if (code === "auth/unauthorized-domain") {
    return "This site's domain is not allowed. In Firebase Console: Authentication → Settings → Authorized domains, add this app's host (e.g. localhost and your production domain)."
  }
  if (code === "auth/popup-blocked") {
    return "Your browser blocked the Google sign-in popup. Allow popups for this site, or try again after disabling strict popup blockers."
  }
  if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request") {
    return "Sign-in was interrupted (for example, a second sign-in was started, or the popup was blocked). Wait a moment and try again, or refresh the page."
  }
  if (code === "auth/account-exists-with-different-credential") {
    return "This email is already registered with a different sign-in method. Use the same method you used the first time (email/password, Google, or Apple), or the message above may have more detail."
  }
  if (code === "auth/email-already-in-use") {
    return "This email is already in use. Sign in with the same method you used when you first created the account."
  }
  if (code === "auth/invalid-credential" || code === "auth/invalid-login-credentials") {
    return "Incorrect email or password. If you never set a password for this app, use Google, Apple, or “Sign in with work email” instead."
  }
  if (code === "auth/user-not-found") {
    return "No account with that email, or Firebase hid the details. Check spelling, or try Google, Apple, or work-email link if you signed up that way."
  }
  if (err instanceof Error) {
    return err.message
  }
  return String(err)
}
