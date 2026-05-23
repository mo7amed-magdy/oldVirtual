"use client"

import React, { createContext, useContext, useState, useEffect, useRef, ReactNode, useCallback } from "react"
import {
  type User,
  onAuthStateChanged,
  getRedirectResult,
  signInWithPopup,
  GoogleAuthProvider,
  OAuthProvider,
  signOut as firebaseSignOut,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  sendSignInLinkToEmail,
  isSignInWithEmailLink,
  signInWithEmailLink,
  reload,
  updateProfile,
} from "firebase/auth"
import { initFirebase, getFirebaseAuth } from "@/lib/firebase/config"
import { applyAuthPersistenceRememberMe } from "@/lib/auth/auth-persistence"
import { verifyIdTokenWithBackend, type AuthProfileSnapshot } from "@/lib/auth/verify-session"
import { formatAuthError } from "@/lib/auth/format-auth-error"
import { VT_EMAIL_FOR_SIGNIN, VT_REMEMBER_ME_FOR_SIGNIN } from "@/lib/auth/storage-keys"
import { AuthErrorToastHost } from "@/components/Desktop-APP/auth-error-toast-host"
import { MemberPresenceReporter } from "@/components/Desktop-APP/auth/member-presence-reporter"
import { ActivityTrackingProvider } from "@/components/Desktop-APP/activity/activity-tracking-context"
import {
  assertCanRegisterWithEmailAndPassword,
  assertCanSendEmailSignInLink,
  assertCanSendPasswordReset,
  assertCanSignInWithEmailAndPassword,
  describeExistingAccountGuidance,
  errorCodeOf,
  fetchSignInMethodsForEmailSafe,
  instructionWhenNoPasswordOnFile,
  isAccountExistsWithDifferentCredential,
  isAmbiguousEmailPasswordFailureCode,
  messageForAccountExistsWithDifferentCredential,
} from "@/lib/auth/sign-in-method-guard"

export interface AuthContextType {
  user: User | null
  /** Firestore `User_profiles/{uid}` snapshot from the last successful `/api/auth/verify` (same UID as Auth). */
  profile: AuthProfileSnapshot | null
  isLoggedIn: boolean
  loading: boolean
  initError: string | null
  authError: string | null
  clearAuthError: () => void
  signInWithGoogle: (rememberMe?: boolean) => Promise<void>
  signInWithApple: (rememberMe?: boolean) => Promise<void>
  signInWithEmailPassword: (email: string, password: string, rememberMe?: boolean) => Promise<void>
  /** Optional `displayName` is saved to Firebase Auth (e.g. first + last from a signup form). */
  registerWithEmailPassword: (
    email: string,
    password: string,
    options?: { displayName?: string; rememberMe?: boolean },
  ) => Promise<void>
  sendWorkEmailLink: (email: string, rememberMe?: boolean) => Promise<void>
  sendPasswordReset: (email: string) => Promise<void>
  logout: () => Promise<void>
  /** Reloads the Firebase user and re-syncs `profile` from `/api/auth/verify` (e.g. after avatar upload). */
  refreshProfile: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}

interface AuthProviderProps {
  children: ReactNode
}

async function syncBackend(user: User): Promise<AuthProfileSnapshot | undefined> {
  const result = await verifyIdTokenWithBackend(user)
  if (!result.success) {
    console.warn("Backend session verify failed:", result.error)
    throw new Error(result.error || "Backend verify failed")
  }
  return result.profile
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<AuthProfileSnapshot | null>(null)
  const [loading, setLoading] = useState(true)
  const [initError, setInitError] = useState<string | null>(null)
  const [authError, setAuthError] = useState<string | null>(null)
  const clearAuthError = useCallback(() => setAuthError(null), [])
  /** Avoid overlapping OAuth popups (double-clicks, etc.). */
  const oauthPopupLockRef = useRef(false)

  useEffect(() => {
    let unsubscribe: (() => void) | undefined
    let cancelled = false

    ;(async () => {
      try {
        await initFirebase()
      } catch (e) {
        if (!cancelled) {
          setInitError(e instanceof Error ? e.message : "Could not load authentication configuration from the API")
          setLoading(false)
        }
        return
      }
      if (cancelled) return

      const auth = getFirebaseAuth()

      /** Register before `getRedirectResult` so the session is observed as soon as the redirect completes. */
      unsubscribe = onAuthStateChanged(auth, async (next) => {
        setUser(next)
        if (!next) {
          setProfile(null)
          setLoading(false)
          return
        }
        try {
          const nextProfile = await syncBackend(next)
          setProfile(nextProfile ?? null)
          setAuthError(null)
        } catch (e) {
          // Don't show network errors as toasts - just log them
          const msg = e instanceof Error ? e.message : "Profile sync failed"
          const isNetworkError = msg.includes("Failed to fetch") || msg.includes("network")
          if (!isNetworkError) {
            console.warn("[AuthProvider] verify / profile sync error:", e)
            setAuthError(msg)
          } else {
            console.warn("[AuthProvider] verify / profile sync network error:", e)
          }
          setProfile(null)
        } finally {
          setLoading(false)
        }
      })

      if (cancelled) return

      try {
        await getRedirectResult(auth)
      } catch (e) {
        if (!cancelled) {
          if (isAccountExistsWithDifferentCredential(e)) {
            const m = await messageForAccountExistsWithDifferentCredential(auth, e)
            setAuthError(m)
          } else {
            setAuthError(formatAuthError(e))
          }
        }
      }

      if (cancelled) return

      if (typeof window !== "undefined" && isSignInWithEmailLink(auth, window.location.href)) {
        const stored = window.localStorage.getItem(VT_EMAIL_FOR_SIGNIN)
        const email =
          stored ||
          window.prompt("Confirm your work email to finish signing in (same address you used before):")?.trim() ||
          ""
        if (email) {
          const methods = await fetchSignInMethodsForEmailSafe(auth, email)
          try {
            assertCanUseEmailLinkCompletion(methods, email)
            const rememberFlag = window.localStorage.getItem(VT_REMEMBER_ME_FOR_SIGNIN)
            const rememberMe = rememberFlag !== "0"
            await applyAuthPersistenceRememberMe(auth, rememberMe)
            await signInWithEmailLink(auth, email, window.location.href)
            window.localStorage.removeItem(VT_EMAIL_FOR_SIGNIN)
            window.localStorage.removeItem(VT_REMEMBER_ME_FOR_SIGNIN)
            window.history.replaceState({}, document.title, window.location.pathname)
          } catch (e) {
            if (!cancelled) {
              setAuthError(e instanceof Error ? e.message : formatAuthError(e))
            }
          }
        }
      }
    })()

    return () => {
      cancelled = true
      unsubscribe?.()
    }
  }, [])

  const withError = async (fn: () => Promise<void>) => {
    setAuthError(null)
    try {
      await fn()
    } catch (e) {
      setAuthError(formatAuthError(e))
      throw e
    }
  }

  const withErrorCustom = async (fn: () => Promise<void>) => {
    setAuthError(null)
    try {
      await fn()
    } catch (e) {
      const msg = e instanceof Error && e.message && !e.message.startsWith("Firebase:") ? e.message : formatAuthError(e)
      setAuthError(msg)
      throw e
    }
  }

  /**
   * Google / Apple via {@link signInWithPopup} (separate window). Errors surface on `authError`; callers need not catch.
   * `Cross-Origin-Opener-Policy: same-origin-allow-popups` (middleware + next.config) helps the SDK read `popup.closed`.
   */
  const runOAuthPopup = async (rememberMe: boolean, fn: () => Promise<void>) => {
    if (oauthPopupLockRef.current) {
      setAuthError("A sign-in is already in progress. Please wait a moment and try again.")
      return
    }
    oauthPopupLockRef.current = true
    setAuthError(null)
    const auth = getFirebaseAuth()
    try {
      await applyAuthPersistenceRememberMe(auth, rememberMe)
      await fn()
    } catch (e) {
      if (isAccountExistsWithDifferentCredential(e)) {
        const m = await messageForAccountExistsWithDifferentCredential(auth, e)
        setAuthError(m)
      } else {
        setAuthError(formatAuthError(e))
      }
      /* Do not rethrow: avoids unhandled promise rejections in callers; errors are shown via authError toast. */
    } finally {
      oauthPopupLockRef.current = false
    }
  }

  const signInWithGoogle = (rememberMe = true) =>
    runOAuthPopup(rememberMe, async () => {
      const auth = getFirebaseAuth()
      const provider = new GoogleAuthProvider()
      provider.setCustomParameters({ prompt: "select_account" })
      const result = await signInWithPopup(auth, provider)
      // Explicitly sync profile after successful sign-in
      if (result.user) {
        try {
          const profile = await syncBackend(result.user)
          setProfile(profile ?? null)
        } catch (e) {
          console.warn("[signInWithGoogle] profile sync failed:", e)
          // Don't block sign-in on profile sync failure, but show error
          setAuthError(e instanceof Error ? e.message : "Profile sync failed after sign-in")
        }
      }
    })

  const signInWithApple = (rememberMe = true) =>
    runOAuthPopup(rememberMe, async () => {
      const auth = getFirebaseAuth()
      const provider = new OAuthProvider("apple.com")
      const result = await signInWithPopup(auth, provider)
      // Explicitly sync profile after successful sign-in
      if (result.user) {
        try {
          const profile = await syncBackend(result.user)
          setProfile(profile ?? null)
        } catch (e) {
          console.warn("[signInWithApple] profile sync failed:", e)
          setAuthError(e instanceof Error ? e.message : "Profile sync failed after sign-in")
        }
      }
    })

  const signInWithEmailPassword = (email: string, password: string, rememberMe = true) =>
    withErrorCustom(async () => {
      const auth = getFirebaseAuth()
      await applyAuthPersistenceRememberMe(auth, rememberMe)
      const trimmed = email.trim()
      const methodsBefore = await fetchSignInMethodsForEmailSafe(auth, trimmed)
      assertCanSignInWithEmailAndPassword(methodsBefore, trimmed)
      try {
        await signInWithEmailAndPassword(auth, trimmed, password)
      } catch (e) {
        const code = errorCodeOf(e)
        if (isAmbiguousEmailPasswordFailureCode(code)) {
          const methodsAfter = await fetchSignInMethodsForEmailSafe(auth, trimmed)
          if (methodsAfter && methodsAfter.length > 0 && !methodsAfter.includes("password")) {
            throw new Error(instructionWhenNoPasswordOnFile(methodsAfter))
          }
        }
        throw e
      }
    })

  const registerWithEmailPassword = (
    email: string,
    password: string,
    options?: { displayName?: string; rememberMe?: boolean },
  ) =>
    withErrorCustom(async () => {
      const auth = getFirebaseAuth()
      const rememberMe = options?.rememberMe !== false
      await applyAuthPersistenceRememberMe(auth, rememberMe)
      const trimmed = email.trim()
      const methods = await fetchSignInMethodsForEmailSafe(auth, trimmed)
      assertCanRegisterWithEmailAndPassword(methods, trimmed)
      try {
        const cred = await createUserWithEmailAndPassword(auth, trimmed, password)
        const dn = typeof options?.displayName === "string" ? options.displayName.trim() : ""
        if (dn.length > 0 && cred.user) {
          await updateProfile(cred.user, { displayName: dn })
        }
      } catch (e) {
        if (errorCodeOf(e) === "auth/email-already-in-use") {
          const m = await fetchSignInMethodsForEmailSafe(auth, trimmed)
          if (m && m.length > 0) {
            throw new Error(`This email is already in use. ${describeExistingAccountGuidance(m)}`)
          }
        }
        throw e
      }
    })

  const sendWorkEmailLink = (email: string, rememberMe = true) =>
    withErrorCustom(async () => {
      if (typeof window === "undefined") return
      const auth = getFirebaseAuth()
      const trimmed = email.trim()
      const methods = await fetchSignInMethodsForEmailSafe(auth, trimmed)
      assertCanSendEmailSignInLink(methods, trimmed)
      const actionCodeSettings = {
        url: `${window.location.origin}${window.location.pathname}`,
        handleCodeInApp: true,
      }
      window.localStorage.setItem(VT_EMAIL_FOR_SIGNIN, trimmed)
      window.localStorage.setItem(VT_REMEMBER_ME_FOR_SIGNIN, rememberMe ? "1" : "0")
      await sendSignInLinkToEmail(auth, trimmed, actionCodeSettings)
    })

  const sendPasswordReset = (email: string) =>
    withErrorCustom(async () => {
      const auth = getFirebaseAuth()
      if (typeof window === "undefined") {
        throw new Error("Password reset is only available in the browser")
      }
      const trimmed = email.trim()
      const methods = await fetchSignInMethodsForEmailSafe(auth, trimmed)
      assertCanSendPasswordReset(methods, trimmed)
      await sendPasswordResetEmail(auth, trimmed, { url: `${window.location.origin}${window.location.pathname}` })
    })

  const logout = () =>
    withError(async () => {
      // Set presence to offline before signing out
      const { postMemberPresence } = await import("@/lib/auth/presence")
      const { postActivitySession } = await import("@/lib/api/activity")
      await postActivitySession("stop").catch(() => {})
      await postMemberPresence("offline")
      const auth = getFirebaseAuth()
      await firebaseSignOut(auth)
    })

  const refreshProfile = useCallback(async () => {
    const auth = getFirebaseAuth()
    const u = auth.currentUser
    if (!u) return
    await reload(u)
    const nextProfile = await syncBackend(u)
    setProfile(nextProfile ?? null)
    setUser(auth.currentUser)
  }, [])

  const value: AuthContextType = {
    user,
    profile,
    isLoggedIn: !!user,
    loading,
    initError,
    authError,
    clearAuthError,
    signInWithGoogle,
    signInWithApple,
    signInWithEmailPassword,
    registerWithEmailPassword,
    sendWorkEmailLink,
    sendPasswordReset,
    logout,
    refreshProfile,
  }

  return (
    <AuthContext.Provider value={value}>
      <ActivityTrackingProvider>
        {children}
      </ActivityTrackingProvider>
      <AuthErrorToastHost message={authError} onDismiss={clearAuthError} />
      <MemberPresenceReporter />
    </AuthContext.Provider>
  )
}

/**
 * If the user already uses Google/Apple/password only, completing an email link is blocked (same “first method” rule).
 */
function assertCanUseEmailLinkCompletion(methods: string[] | null, email: string): void {
  if (methods === null || methods.length === 0) return
  if (methods.includes("emailLink")) return
  if (methods.includes("password")) {
    throw new Error(
      `This email is registered with a password. Sign in with your email and password on the main form, not via the link, for ${email}.`
    )
  }
  if (methods.includes("google.com")) {
    throw new Error(
      `This email is registered with Google. Sign in with the Google button on this page, not the email link, for ${email}.`
    )
  }
  if (methods.includes("apple.com")) {
    throw new Error(
      `This email is registered with Apple. Sign in with the Apple button on this page, not the email link, for ${email}.`
    )
  }
}
