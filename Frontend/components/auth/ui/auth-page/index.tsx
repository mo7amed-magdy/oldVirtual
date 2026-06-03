"use client"

import React, { useEffect, useState } from "react"
import { cn } from "@/lib/utils"
import { useTheme } from "@/components/providers/theme-context"
import { useAuth } from "@/components/providers/auth-context"
import { checkEmailExistsInDatabase } from "@/lib/auth/check-email-exists"
import { getAuthStyles } from "./style-utils"
import { AuthHeader } from "./auth-header"
import { AuthFooter } from "./auth-footer"
import { DecorativeSection } from "./decorative-sections"
import { RequestAccessCard } from "./request-access-card"
import { LoginMainPane } from "./login-card/login-main-pane"
import { LoginTroublePane } from "./login-card/login-trouble-pane"
import { LoginRecoveryPane } from "./login-card/login-recovery-pane"
import { LoginWorkEmailPane } from "./login-card/login-work-email-pane"

type CardView = "login" | "request"

type LoginPane =
  | "main"
  | "trouble-menu"
  | "forgot-email"
  | "forgot-password"
  | "forgot-work-mail"
  | "work-email"
  | "work-email-code"

const AuthPage: React.FC = () => {
  const { isDark } = useTheme()
  const {
    loading: authLoading,
    initError,
    clearAuthError,
    signInWithGoogle,
    signInWithApple,
    signInWithEmailPassword,
    registerWithEmailPassword,
    sendWorkEmailLink,
    sendPasswordReset,
  } = useAuth()
  const u = getAuthStyles(isDark)

  const [cardView, setCardView] = useState<CardView>("login")
  const [loginPane, setLoginPane] = useState<LoginPane>("main")
  const [identifier, setIdentifier] = useState("")
  const [passcode, setPasscode] = useState("")
  const [isRegisterMode, setIsRegisterMode] = useState(false)
  const [registerDisplayName, setRegisterDisplayName] = useState("")
  const [rememberMe, setRememberMe] = useState(true)
  const [actionBusy, setActionBusy] = useState(false)
  const [workLinkSent, setWorkLinkSent] = useState(false)

  const [recoveryPhone, setRecoveryPhone] = useState("")
  const [recoveryEmail, setRecoveryEmail] = useState("")
  const [recoverSubmitting, setRecoverSubmitting] = useState(false)
  const [recoverNotice, setRecoverNotice] = useState(false)

  const [workEmail, setWorkEmail] = useState("")
  const [workSubmitting, setWorkSubmitting] = useState(false)
  const [emailExists, setEmailExists] = useState(false)
  const [checkingEmail, setCheckingEmail] = useState(false)

  // Check if email exists in database when identifier changes
  useEffect(() => {
    const email = identifier.trim()
    if (!email || !email.includes("@")) {
      setEmailExists(false)
      setCheckingEmail(false)
      return
    }

    const timeoutId = setTimeout(async () => {
      setCheckingEmail(true)
      const exists = await checkEmailExistsInDatabase(email)
      setEmailExists(exists ?? false)
      setCheckingEmail(false)
    }, 500) // Debounce 500ms

    return () => clearTimeout(timeoutId)
  }, [identifier])

  async function handleSignIn(e: React.FormEvent): Promise<void> {
    e.preventDefault()
    if (!identifier.trim() || !passcode) return
    setActionBusy(true)
    clearAuthError()
    try {
      if (isRegisterMode) {
        await registerWithEmailPassword(identifier.trim(), passcode, {
          displayName: registerDisplayName.trim() ? registerDisplayName.trim() : undefined,
          rememberMe,
        })
      } else {
        await signInWithEmailPassword(identifier.trim(), passcode, rememberMe)
      }
    } catch {
      // authError is set in context
    } finally {
      setActionBusy(false)
    }
  }

  function openRequestAccess(): void {
    resetLoginFlows()
    setCardView("request")
  }

  function goToLoginView(): void {
    setCardView("login")
    resetLoginFlows()
  }

  function resetLoginFlows(): void {
    setLoginPane("main")
    setRecoveryPhone("")
    setRecoveryEmail("")
    setRecoverNotice(false)
    setRecoverSubmitting(false)
    setWorkEmail("")
    setWorkSubmitting(false)
    setWorkLinkSent(false)
    setRegisterDisplayName("")
  }

  async function handleRecoverySubmit(e: React.FormEvent): Promise<void> {
    e.preventDefault()
    if (loginPane === "forgot-password") {
      if (!recoveryEmail.trim()) return
      setRecoverSubmitting(true)
      setRecoverNotice(false)
      try {
        await sendPasswordReset(recoveryEmail.trim())
        setRecoverNotice(true)
      } catch {
        // auth context error
      } finally {
        setRecoverSubmitting(false)
      }
      return
    }
    setRecoverSubmitting(true)
    setRecoverNotice(false)
    setTimeout(() => {
      setRecoverSubmitting(false)
      setRecoverNotice(true)
    }, 400)
  }

  async function handleWorkEmailContinue(e: React.FormEvent): Promise<void> {
    e.preventDefault()
    if (!workEmail.trim()) return
    setWorkSubmitting(true)
    clearAuthError()
    try {
      await sendWorkEmailLink(workEmail.trim(), rememberMe)
      setWorkLinkSent(true)
      setLoginPane("work-email-code")
    } catch {
      // context sets authError
    } finally {
      setWorkSubmitting(false)
    }
  }

  const panelFade =
    "col-start-1 row-start-1 flex min-h-0 flex-col transition-opacity duration-300 ease-in-out motion-reduce:transition-none"

  if (initError) {
    return (
      <div className={cn("flex min-h-dvh flex-col items-center justify-center gap-3 p-6 text-center", u.shell)}>
        <p className="max-w-md text-sm text-red-600">
          {initError} Check that the API is running and Backend/.env has the same public Firebase fields as the Firebase
          console (FIREBASE_API_KEY, …).
        </p>
      </div>
    )
  }

  return (
    <div className={cn("relative flex h-dvh flex-col overflow-hidden transition-colors duration-300", u.shell)}>
      <AuthHeader isDark={isDark} onTryDemo={openRequestAccess} />

      <main className="grid min-h-0 w-full flex-1 grid-cols-12 items-center gap-2 px-3 pb-2 sm:px-4">
        <DecorativeSection isDark={isDark} position="left" />

        <section className="col-span-12 flex min-h-0 flex-col items-center justify-center self-center lg:col-span-6">
          <div className="flex w-full max-w-[430px] flex-col">
            <div
              className={cn(
                "flex h-full max-h-[calc(100dvh-6rem)] min-h-0 w-full flex-col rounded-3xl px-6 pb-6 pt-8 transition-colors duration-300 sm:px-8",
                u.card
              )}
            >
              <div className="grid min-h-0 flex-1 grid-cols-1 grid-rows-1">
                {/* Login View container */}
                <div
                  className={`${panelFade} ${
                    cardView === "login"
                      ? "z-10 opacity-100"
                      : "pointer-events-none z-0 opacity-0"
                  }`}
                  aria-hidden={cardView !== "login"}
                >
                  <div className="mt-2 min-h-0 flex-1 overflow-y-auto pr-1 sm:mt-3">
                    <div className="grid min-h-[min(380px,52dvh)] grid-cols-1 grid-rows-1">
                      
                      {/* Main login form pane */}
                      <LoginMainPane
                        isDark={isDark}
                        isActive={loginPane === "main"}
                        identifier={identifier}
                        setIdentifier={setIdentifier}
                        passcode={passcode}
                        setPasscode={setPasscode}
                        rememberMe={rememberMe}
                        setRememberMe={setRememberMe}
                        isRegisterMode={isRegisterMode}
                        setIsRegisterMode={setIsRegisterMode}
                        registerDisplayName={registerDisplayName}
                        setRegisterDisplayName={setRegisterDisplayName}
                        onSelectTrouble={() => setLoginPane("trouble-menu")}
                        onSelectWorkEmail={() => {
                          clearAuthError()
                          setWorkLinkSent(false)
                          setLoginPane("work-email")
                        }}
                        onRequestAccess={openRequestAccess}
                        onSubmit={handleSignIn}
                        actionBusy={actionBusy}
                        authLoading={authLoading}
                        checkingEmail={checkingEmail}
                        emailExists={emailExists}
                        clearAuthError={clearAuthError}
                        onGoogleSignIn={() => {
                          clearAuthError()
                          void (async () => {
                            setActionBusy(true)
                            try {
                              await signInWithGoogle(rememberMe)
                            } catch {
                              // context sets error
                            } finally {
                              setActionBusy(false)
                            }
                          })()
                        }}
                        onAppleSignIn={() => {
                          clearAuthError()
                          void (async () => {
                            setActionBusy(true)
                            try {
                              await signInWithApple(rememberMe)
                            } catch {
                              // context sets error
                            } finally {
                              setActionBusy(false)
                            }
                          })()
                        }}
                      />

                      {/* Trouble options menu pane */}
                      <LoginTroublePane
                        isDark={isDark}
                        isActive={loginPane === "trouble-menu"}
                        onSelectOption={(opt) => {
                          setRecoverNotice(false)
                          setLoginPane(opt)
                        }}
                        onBackToSignIn={() => setLoginPane("main")}
                      />

                      {/* Recovery input form pane */}
                      <LoginRecoveryPane
                        isDark={isDark}
                        isActive={
                          loginPane === "forgot-email" ||
                          loginPane === "forgot-password" ||
                          loginPane === "forgot-work-mail"
                        }
                        pane={
                          loginPane === "forgot-email" || loginPane === "forgot-password"
                            ? loginPane
                            : "forgot-work-mail"
                        }
                        recoveryPhone={recoveryPhone}
                        setRecoveryPhone={setRecoveryPhone}
                        recoveryEmail={recoveryEmail}
                        setRecoveryEmail={setRecoveryEmail}
                        onSubmit={handleRecoverySubmit}
                        recoverSubmitting={recoverSubmitting}
                        recoverNotice={recoverNotice}
                        onBack={() => {
                          setRecoverNotice(false)
                          setLoginPane("trouble-menu")
                        }}
                        clearAuthError={clearAuthError}
                      />

                      {/* Work email input form pane */}
                      <LoginWorkEmailPane
                        isDark={isDark}
                        isActive={
                          loginPane === "work-email" ||
                          loginPane === "work-email-code"
                        }
                        pane={loginPane === "work-email" ? "work-email" : "work-email-code"}
                        workEmail={workEmail}
                        setWorkEmail={setWorkEmail}
                        rememberMe={rememberMe}
                        setRememberMe={setRememberMe}
                        onSubmit={handleWorkEmailContinue}
                        workSubmitting={workSubmitting}
                        workLinkSent={workLinkSent}
                        onResend={() => {
                          void (async () => {
                            if (!workEmail.trim()) return
                            setWorkSubmitting(true)
                            clearAuthError()
                            try {
                              await sendWorkEmailLink(workEmail.trim(), rememberMe)
                              setWorkLinkSent(true)
                            } finally {
                              setWorkSubmitting(false)
                            }
                          })()
                        }}
                        onChangeEmail={() => {
                          clearAuthError()
                          setWorkLinkSent(false)
                          setLoginPane("work-email")
                        }}
                        onBackToSignIn={() => setLoginPane("main")}
                        clearAuthError={clearAuthError}
                      />

                    </div>
                  </div>
                </div>

                {/* Request Access Card view */}
                <RequestAccessCard
                  isDark={isDark}
                  isActive={cardView === "request"}
                  onBackToLogin={goToLoginView}
                />

              </div>
            </div>
            <AuthFooter isDark={isDark} />
          </div>
        </section>

        <DecorativeSection isDark={isDark} position="right" />
      </main>
    </div>
  )
}

export default AuthPage
