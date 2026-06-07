"use client"

import React, { createContext, useContext, useState, useEffect, useRef, ReactNode, useCallback } from "react"
import {
  type User,
  onAuthStateChanged,
  signInWithRedirect,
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
import {
  AuthSessionInvalidatedError,
  handleSuspiciousAuthFailure,
  isSuspiciousAuthError,
  markAuthProjectBound,
  runPostAuthRedirectHygiene,
} from "@/lib/auth/browser-state-hygiene"
import { fetchFirebaseWebConfigFromBackend } from "@/lib/auth/backend-config"
import { cleanFirebaseAuthUrl, consumeAuthRedirectResultOnce } from "@/lib/auth/firebase-auth-bootstrap"
import { signInWithGoogleAccount } from "@/lib/auth/google-sign-in"
import { verifyIdTokenWithBackend, type AuthProfileSnapshot } from "@/lib/auth/verify-session"
import { fetchCurrentMemberWithFallback } from "@/lib/api/members"
import { warmCoreDataForBootstrap } from "@/lib/api/bootstrap-prefetch"
import { clearBootstrapWarm } from "@/lib/api/bootstrap-warm-cache"
import { getMemberRoleLabel } from "@/lib/auth/member-role-access"
import type { Member } from "@/types/people/members"
import { formatAuthError } from "@/lib/auth/format-auth-error"
import { VT_EMAIL_FOR_SIGNIN, VT_REMEMBER_ME_FOR_SIGNIN } from "@/lib/auth/storage-keys"
import { AuthErrorToastHost } from "@/components/layout"
import { ActivityTrackingProvider } from "@/components/activity/activity-tracking-context"
import { AgentStatusProvider } from "@/components/activity/agent-status-context"
import { WebActivityReporter } from "@/components/activity/web-activity-reporter"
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
  /** True while Firebase init or an auth-state sync (verify + member) is in flight. */
  loading: boolean
  /** False until the first auth bootstrap pass finished (safe to render role-aware shell). */
  sessionReady: boolean
  appInitialized: boolean
  appInitProgress: string
  appInitError: string | null
  retryInit: () => Promise<void>
  /** Firestore `members` row for the signed-in user (loaded during bootstrap). */
  currentMember: Member | null
  /** Primary role name from `members` / `member_roles` (default `User`). */
  memberRole: string
  memberId: string | undefined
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

type SyncBackendResult = {
  profile?: AuthProfileSnapshot
  memberId?: string
}

async function syncBackend(user: User): Promise<SyncBackendResult> {
  try {
    const result = await verifyIdTokenWithBackend(user)
    if (!result.success) {
      if (isSuspiciousAuthError(result.error)) {
        await handleSuspiciousAuthFailure()
      }
      console.warn("Backend session verify failed:", result.error)
      throw new Error(result.error || "Backend verify failed")
    }
    const config = await fetchFirebaseWebConfigFromBackend()
    if (config.projectId) markAuthProjectBound(config.projectId)
    return { profile: result.profile, memberId: result.memberId }
  } catch (e) {
    if (e instanceof AuthSessionInvalidatedError) throw e
    const msg = e instanceof Error ? e.message : String(e)
    if (isSuspiciousAuthError(msg)) await handleSuspiciousAuthFailure()
    throw e
  }
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<AuthProfileSnapshot | null>(null)
  const [currentMember, setCurrentMember] = useState<Member | null>(null)
  const [loading, setLoading] = useState(true)
  const [sessionReady, setSessionReady] = useState(false)
  const [appInitialized, setAppInitialized] = useState(false)
  const [appInitProgress, setAppInitProgress] = useState("Loading...")
  const [appInitError, setAppInitError] = useState<string | null>(null)
  
  const [initError, setInitError] = useState<string | null>(null)
  const [authError, setAuthError] = useState<string | null>(null)
  const clearAuthError = useCallback(() => setAuthError(null), [])
  
  const doInitialization = useCallback(async (member: Member | null, firebaseUid?: string | null) => {
    setAppInitialized(false)
    setAppInitError(null)
    setAppInitProgress("Initializing...")
    try {
      await warmCoreDataForBootstrap({
        onProgress: setAppInitProgress,
        currentMember: member,
        firebaseUid: firebaseUid ?? user?.uid ?? null,
      })
      setAppInitialized(true)
    } catch (err) {
      console.error("[AuthProvider] initialization error:", err)
      setAppInitError(err instanceof Error ? err.message : "Failed to initialize application data.")
    }
  }, [user?.uid])

  const retryInit = useCallback(async () => {
    setAppInitialized(false)
    setAppInitError(null)
    setAppInitProgress("Initializing...")
    try {
      await warmCoreDataForBootstrap({
        onProgress: setAppInitProgress,
        currentMember,
        firebaseUid: user?.uid ?? null,
        force: true,
      })
      setAppInitialized(true)
    } catch (err) {
      console.error("[AuthProvider] initialization error:", err)
      setAppInitError(err instanceof Error ? err.message : "Failed to initialize application data.")
    }
  }, [currentMember, user?.uid])
  /** Avoid overlapping OAuth popups (double-clicks, etc.). */
  const oauthPopupLockRef = useRef(false)

  useEffect(() => {
    let unsubscribe: (() => void) | undefined
    let cancelled = false

    ;(async () => {
      let webConfig: Awaited<ReturnType<typeof fetchFirebaseWebConfigFromBackend>> | undefined
      try {
        webConfig = await fetchFirebaseWebConfigFromBackend()
        await initFirebase()
      } catch (e) {
        if (!cancelled) {
          setInitError(e instanceof Error ? e.message : "Could not load authentication configuration from the API")
          setLoading(false)
          setSessionReady(true)
        }
        return
      }
      if (cancelled || !webConfig) return

      const auth = getFirebaseAuth()
      await applyAuthPersistenceRememberMe(auth, true)

      /** Register before redirect completion so the session is observed as soon as Google returns. */
      unsubscribe = onAuthStateChanged(auth, async (next) => {
        if (!next) {
          setUser(null)
          setProfile(null)
          setCurrentMember(null)
          setLoading(false)
          setSessionReady(true)
          return
        }
        setUser(next)
        setLoading(true)
        setSessionReady(false)
        try {
          const { profile: nextProfile, memberId } = await syncBackend(next)
          setProfile(nextProfile ?? null)
          setAuthError(null)
          const member = await fetchCurrentMemberWithFallback(memberId)
          setCurrentMember(member)
          doInitialization(member, next.uid)
        } catch (e) {
          if (e instanceof AuthSessionInvalidatedError) {
            setUser(null)
            setProfile(null)
            setCurrentMember(null)
            setAuthError(null)
            setLoading(false)
            setSessionReady(true)
            return
          }
          const msg = e instanceof Error ? e.message : "Profile sync failed"
          const isNetworkError = msg.includes("Failed to fetch") || msg.includes("network")
          if (!isNetworkError) {
            console.warn("[AuthProvider] verify / profile sync error:", e)
            setAuthError(msg)
          } else {
            console.warn("[AuthProvider] verify / profile sync network error:", e)
          }
          setProfile(null)
          setCurrentMember(null)
        } finally {
          setLoading(false)
          setSessionReady(true)
        }
      })

      if (cancelled) return

      try {
        const redirectCred = await consumeAuthRedirectResultOnce(auth)
        if (redirectCred?.user) {
          cleanFirebaseAuthUrl()
        }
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

      if (!cancelled) {
        runPostAuthRedirectHygiene(webConfig)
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
   * Google: popup on localhost, redirect fallback. Apple: full-page redirect.
   * `consumeAuthRedirectResultOnce` + `onAuthStateChanged` complete redirect-based sessions.
   */
  const runOAuthSignIn = async (rememberMe: boolean, fn: () => Promise<void>) => {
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
    } finally {
      oauthPopupLockRef.current = false
    }
  }

  const signInWithGoogle = (rememberMe = true) =>
    runOAuthSignIn(rememberMe, async () => {
      const auth = getFirebaseAuth()
      await signInWithGoogleAccount(auth)
    })

  const signInWithApple = (rememberMe = true) =>
    runOAuthSignIn(rememberMe, async () => {
      const auth = getFirebaseAuth()
      const provider = new OAuthProvider("apple.com")
      await signInWithRedirect(auth, provider)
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
      setAppInitialized(false)
      clearBootstrapWarm()
      // Set presence to offline before signing out
      const { postActivitySession } = await import("@/lib/api/activity")
      await postActivitySession("stop").catch(() => {})
      const auth = getFirebaseAuth()
      await firebaseSignOut(auth)
    })

  const refreshProfile = useCallback(async () => {
    const auth = getFirebaseAuth()
    const u = auth.currentUser
    if (!u) return
    await reload(u)
    const { profile: nextProfile, memberId } = await syncBackend(u)
    setProfile(nextProfile ?? null)
    setCurrentMember(await fetchCurrentMemberWithFallback(memberId))
    setUser(auth.currentUser)
  }, [])

  const memberRole = getMemberRoleLabel(currentMember)
  const memberId = currentMember?.id

  const value: AuthContextType = {
    user,
    profile,
    isLoggedIn: !!user,
    loading,
    sessionReady,
    currentMember,
    memberRole,
    memberId,
    initError,
    authError,
    appInitialized,
    appInitProgress,
    appInitError,
    retryInit,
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
      <AgentStatusProvider>
        <ActivityTrackingProvider>
          <WebActivityReporter />
          {children}
        </ActivityTrackingProvider>
      </AgentStatusProvider>
      <AuthErrorToastHost message={authError} onDismiss={clearAuthError} />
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
