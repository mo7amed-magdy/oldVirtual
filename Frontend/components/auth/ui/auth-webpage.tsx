"use client"

import React, { useEffect, useMemo, useState } from "react"
import { Eye, EyeOff, Globe, ArrowRight, Minus, Check } from "lucide-react"
import { cn } from "@/lib/utils"
import { useTheme } from "@/components/providers/theme-context"
import { useAuth } from "@/components/providers/auth-context"
import { submitAccessRequest } from "@/lib/auth/access-request"
import { checkEmailExistsInDatabase } from "@/lib/auth/check-email-exists"

function SocialButton({
  icon,
  label,
  onClick,
  className,
}: {
  icon: React.ReactNode
  label: string
  onClick: () => void
  className?: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex h-10 items-center justify-center gap-2 rounded-lg px-3 text-xs font-medium transition-colors",
        className
      )}
    >
      {icon}
      <span>{label}</span>
    </button>
  )
}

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
  const u = useMemo(
    () => ({
      shell: isDark ? "bg-[#151b2d]" : "bg-[#f0f4f8]",
      header: isDark ? "border-b border-white/10 bg-[#151b2d]" : "border-b border-slate-200/70 bg-[#f0f4f8]",
      brandTitle: isDark ? "text-[#dce1fb]" : "text-[#171c1f]",
      brandLink: isDark ? "text-[#bccbb9] hover:text-[#dce1fb]" : "text-[#171c1f]/65 hover:text-[#171c1f]",
      globeBtn: isDark ? "text-[#bccbb9] hover:bg-[#191f31]/60 hover:text-[#4be277]" : "text-slate-600 hover:bg-[#e4e9ed] hover:text-[#6b38d4]",
      wipPopover: isDark
        ? "border border-white/10 bg-[#191f31] text-[#dce1fb] shadow-lg"
        : "border border-slate-200 bg-white text-slate-600 shadow-md",
      tryDemo: isDark
        ? "bg-[#4be277] text-[#0c1324] shadow-[0_2px_12px_rgba(75,226,119,0.2)] hover:bg-[#3dd66a]"
        : "bg-[#6b38d4] text-white shadow-sm hover:bg-[#5a2db8]",
      decoHollow: isDark ? "border-[#3d4a3d]/50 bg-[#151b2d]" : "border-slate-300 bg-[#f0f4f8]",
      decoAccent: isDark ? "bg-[#4be277]/35" : "bg-[#6b38d4]/20",
      card: isDark
        ? "bg-[#101417] shadow-[0_8px_40px_0_rgba(75,226,119,0.04)]"
        : "bg-white shadow-lg",
      heading: isDark ? "text-[#dce1fb]" : "text-[#171c1f]",
      body: isDark ? "text-[#bccbb9]" : "text-[#171c1f]/70",
      bodyMuted: isDark ? "text-[#bccbb9]/90" : "text-slate-600",
      bodySub: isDark ? "text-[#bccbb9]/75" : "text-slate-500",
      bodyStrong: isDark ? "text-[#dce1fb]" : "text-[#171c1f]",
      input: isDark
        ? "border border-white/10 bg-[#1a2235] text-[#dce1fb] placeholder:text-[#bccbb9]/45 focus:border-[#4be277]/50"
        : "border border-slate-200 bg-white text-[#171c1f] placeholder:text-slate-400 focus:border-[#6b38d4]/50",
      btnPrimary: isDark
        ? "bg-[#4be277] font-bold text-[#0c1324] transition-colors hover:bg-[#3dd66a] disabled:cursor-not-allowed disabled:opacity-70"
        : "bg-[#6b38d4] font-bold text-white transition-colors hover:bg-[#5a2db8] disabled:cursor-not-allowed disabled:opacity-70",
      btnOutline: isDark
        ? "border border-white/10 bg-[#191f31] font-bold text-[#dce1fb] transition-colors hover:bg-[#2e3447]"
        : "border border-slate-200 bg-slate-50 font-bold text-[#171c1f] transition-colors hover:bg-slate-100",
      link: isDark ? "font-semibold text-[#bccbb9] hover:text-[#dce1fb]" : "font-semibold text-[#171c1f]/80 hover:text-[#171c1f]",
      linkBold: isDark ? "font-bold text-[#dce1fb] hover:text-white" : "font-bold text-[#171c1f] hover:text-[#6b38d4]",
      dividerBar: isDark ? "bg-[#3d4a3d]/50" : "bg-slate-200",
      dividerLabel: isDark ? "text-[#bccbb9]" : "text-slate-500",
      social: isDark
        ? "border border-white/10 bg-[#191f31] text-[#dce1fb] hover:bg-[#2e3447]"
        : "border border-slate-200 bg-white text-[#171c1f] hover:bg-slate-50",
      panel: isDark
        ? "border border-white/10 bg-[#191f31] text-[#dce1fb] hover:bg-[#2e3447]"
        : "border border-slate-200 bg-slate-50 text-[#171c1f] hover:bg-slate-100/90",
      panelSub: isDark ? "text-[#bccbb9]" : "text-slate-500",
      hint: isDark ? "text-[#bccbb9]/80" : "text-slate-500",
      eyeBtn: isDark ? "text-[#bccbb9]" : "text-slate-500",
      meter: isDark ? "border-[#3d4a3d]/60 bg-[#191f31]" : "border-slate-300 bg-white",
      footer: isDark ? "text-[#bccbb9]" : "text-slate-600",
      footerBtn: isDark ? "text-[#bccbb9] hover:text-[#dce1fb]" : "text-slate-500 hover:text-[#171c1f]",
      dot: isDark ? "text-[#3d4a3d]" : "text-slate-300",
      iconMuted: isDark ? "text-[#bccbb9]" : "text-slate-500",
    }),
    [isDark]
  )

  const [cardView, setCardView] = useState<CardView>("login")
  const [loginPane, setLoginPane] = useState<LoginPane>("main")
  const [identifier, setIdentifier] = useState("")
  const [passcode, setPasscode] = useState("")
  const [showPasscode, setShowPasscode] = useState(false)
  const [isRegisterMode, setIsRegisterMode] = useState(false)
  /** Shown only in register mode; sent to Firebase Auth `displayName` when non-empty. */
  const [registerDisplayName, setRegisterDisplayName] = useState("")
  /** Firebase Auth persistence: local vs session-only (applies to password, OAuth, register, and email link). */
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

  const [requestName, setRequestName] = useState("")
  const [requestEmail, setRequestEmail] = useState("")
  const [requestMobile, setRequestMobile] = useState("")
  const [requestSubmitting, setRequestSubmitting] = useState(false)
  const [requestSent, setRequestSent] = useState(false)
  const [requestError, setRequestError] = useState<string | null>(null)

  const [wipHover, setWipHover] = useState<"globe" | null>(null)
  const [wipClick, setWipClick] = useState<"globe" | null>(null)

  useEffect(() => {
    if (cardView !== "login") {
      setWipHover(null)
      setWipClick(null)
    }
  }, [cardView])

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

  async function handleRequestSubmit(e: React.FormEvent): Promise<void> {
    e.preventDefault()
    setRequestError(null)
    setRequestSubmitting(true)
    try {
      await submitAccessRequest({
        name: requestName.trim(),
        email: requestEmail.trim(),
        phone: requestMobile.trim(),
      })
      setRequestSent(true)
    } catch (err) {
      setRequestError(err instanceof Error ? err.message : "Request failed")
    } finally {
      setRequestSubmitting(false)
    }
  }

  function openRequestAccess(): void {
    resetLoginFlows()
    setCardView("request")
  }

  function goToLoginView(options?: { resetRequestForm?: boolean }): void {
    setCardView("login")
    resetLoginFlows()
    setRequestSent(false)
    setRequestError(null)
    if (options?.resetRequestForm === true) {
      setRequestName("")
      setRequestEmail("")
      setRequestMobile("")
    }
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

  function loginPaneClass(isActive: boolean): string {
    return `${loginInnerFade} ${
      isActive ? "z-10 opacity-100" : "pointer-events-none z-0 opacity-0"
    }`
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

  const loginInnerFade =
    "col-start-1 row-start-1 flex min-h-[min(380px,52dvh)] flex-col transition-opacity duration-300 ease-in-out motion-reduce:transition-none"

  if (initError) {
    return (
      <div className={cn("flex min-h-dvh flex-col items-center justify-center gap-3 p-6 text-center", u.shell)}>
        <p className="max-w-md text-sm text-red-600">
          {initError} Check that the API is running and Backend/.env has the same public Firebase fields as the Firebase
          console (FIREBASE_API_KEY, ΓÇª).
        </p>
      </div>
    )
  }

  return (
    <div className={cn("relative flex h-dvh flex-col overflow-hidden transition-colors duration-300", u.shell)}>
      <header
        className={cn(
          "flex w-full shrink-0 items-center justify-between px-3 pb-1.5 pt-2 transition-colors duration-300 sm:px-4",
          u.header
        )}
      >
        <div className="flex items-center gap-2">
          <img
            src={isDark ? "/stopwatch-green.png" : "/stopwatch-black.png"}
            alt="Virtual Tracker"
            className="h-8 w-8 shrink-0"
            width={32}
            height={32}
          />
          <div>
            <h1 className={cn("text-xl font-black leading-none tracking-tight", u.brandTitle)}>Virtual Tracker</h1>
            <button
              type="button"
              className={cn("mt-0.5 inline-flex items-center gap-0.5 text-xs leading-tight", u.brandLink)}
            >
              virtualtracker.com
              <ArrowRight className="h-3 w-3" />
            </button>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div
            className="relative"
            onMouseEnter={() => setWipHover("globe")}
            onMouseLeave={() => setWipHover(null)}
          >
            <button
              type="button"
              aria-expanded={wipHover === "globe" || wipClick === "globe"}
              aria-haspopup="true"
              className={cn("rounded-full p-2 transition-colors sm:p-2.5", u.globeBtn)}
              onClick={() => setWipClick((c) => (c === "globe" ? null : "globe"))}
            >
              <Globe className="h-5 w-5 sm:h-6 sm:w-6" strokeWidth={2} />
            </button>
            {wipHover === "globe" || wipClick === "globe" ? (
              <div
                role="tooltip"
                className={cn(
                  "absolute right-0 top-full z-70 mt-1.5 w-[min(17rem,calc(100vw-2rem))] rounded-lg px-3 py-2.5 text-left text-xs leading-snug",
                  u.wipPopover
                )}
              >
                Translation is still in progress. Only English is available right now.
              </div>
            ) : null}
          </div>
          <button
            type="button"
            onClick={openRequestAccess}
            className={cn(
              "rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors sm:px-5 sm:py-3 sm:text-base",
              u.tryDemo
            )}
          >
            Try Demo now
          </button>
        </div>
      </header>

      <main className="grid min-h-0 w-full flex-1 grid-cols-12 items-center gap-2 px-3 pb-2 sm:px-4">
        <section className="relative col-span-3 hidden h-full items-center lg:flex">
          <div className={cn("absolute left-1 top-[25%] h-16 w-32 border sm:left-2", u.decoHollow)} />
          <div className={cn("absolute bottom-[15%] left-1 h-44 w-16 sm:left-2", u.decoAccent)} />
          <div className={cn("absolute bottom-[15%] left-16 h-32 w-16 border sm:left-20", u.decoHollow)} />
        </section>

        <section className="col-span-12 flex min-h-0 flex-col items-center justify-center self-center lg:col-span-6">
          <div className="flex w-full max-w-[430px] flex-col">
          <div
            className={cn(
              "flex h-full max-h-[calc(100dvh-6rem)] min-h-0 w-full flex-col rounded-3xl px-6 pb-6 pt-8 transition-colors duration-300 sm:px-8",
              u.card
            )}
          >
            <div className="grid min-h-0 flex-1 grid-cols-1 grid-rows-1">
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
                    <div
                      className={loginPaneClass(loginPane === "main")}
                      aria-hidden={loginPane !== "main"}
                    >
                      <h2
                        className={cn(
                          "shrink-0 pb-6 text-center text-3xl font-black leading-tight tracking-tight sm:text-[2rem]",
                          u.heading
                        )}
                      >
                        {isRegisterMode ? "Create account" : "Agent Login"}
                      </h2>
                      <form onSubmit={handleSignIn} className="space-y-3">
                        <div className="relative">
                          <input
                            type="email"
                            autoComplete="email"
                            value={identifier}
                            onChange={(e) => {
                              clearAuthError()
                              setIdentifier(e.target.value)
                            }}
                            className={cn("h-12 w-full rounded-lg px-4 pr-10 text-sm outline-none", u.input)}
                            placeholder="Email address"
                            required
                          />
                          {checkingEmail ? (
                            <span className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 rounded-full bg-slate-200 dark:bg-slate-700 animate-pulse" />
                          ) : emailExists ? (
                            <span className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 rounded-full bg-green-500 flex items-center justify-center">
                              <Check className="w-2.5 h-2.5 text-white" />
                            </span>
                          ) : identifier.trim().includes("@") ? (
                            <span className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 rounded-full border border-slate-300 dark:border-slate-600" />
                          ) : null}
                        </div>

                        {isRegisterMode ? (
                          <input
                            type="text"
                            autoComplete="name"
                            value={registerDisplayName}
                            onChange={(e) => {
                              clearAuthError()
                              setRegisterDisplayName(e.target.value)
                            }}
                            className={cn("h-12 w-full rounded-lg px-4 text-sm outline-none", u.input)}
                            placeholder="Your name (optional)"
                          />
                        ) : null}

                        <div className="relative">
                          <input
                            type={showPasscode ? "text" : "password"}
                            value={passcode}
                            onChange={(e) => {
                              clearAuthError()
                              setPasscode(e.target.value)
                            }}
                            className={cn("h-12 w-full rounded-lg px-4 pr-14 text-sm outline-none", u.input)}
                            placeholder={isRegisterMode ? "Password (min. 6 characters)" : "Password"}
                            minLength={isRegisterMode ? 6 : undefined}
                            autoComplete={isRegisterMode ? "new-password" : "current-password"}
                            required
                          />
                          <button
                            type="button"
                            onClick={() => setShowPasscode((v) => !v)}
                            className={cn("absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold", u.eyeBtn)}
                          >
                            {showPasscode ? (
                              <span className="inline-flex items-center gap-1"><EyeOff className="h-3.5 w-3.5" />Hide</span>
                            ) : (
                              <span className="inline-flex items-center gap-1"><Eye className="h-3.5 w-3.5" />Show</span>
                            )}
                          </button>
                        </div>

                        <div className="flex items-center gap-2.5 pt-0.5">
                          <input
                            id="vt-remember-me"
                            type="checkbox"
                            checked={rememberMe}
                            onChange={(e) => setRememberMe(e.target.checked)}
                            className={cn(
                              "h-4 w-4 shrink-0 rounded border accent-blue-600",
                              isDark ? "border-white/20 bg-[#1a2235]" : "border-slate-300 bg-white",
                            )}
                          />
                          <label htmlFor="vt-remember-me" className={cn("cursor-pointer select-none text-sm", u.body)}>
                            Remember me on this device
                          </label>
                        </div>

                        <button
                          type="button"
                          className={cn("w-full pt-2 text-left text-sm", u.link)}
                          onClick={() => setLoginPane("trouble-menu")}
                        >
                          Having trouble in sign in?
                        </button>

                        <button
                          type="submit"
                          disabled={actionBusy || authLoading}
                          className={cn("mt-2 h-12 w-full rounded-lg", u.btnPrimary)}
                        >
                          {actionBusy || authLoading ? "Please waitΓÇª" : isRegisterMode ? "Create account" : "Sign in"}
                        </button>
                        <p className={cn("pt-1 text-center text-xs", u.bodySub)}>
                          {isRegisterMode ? "Already have an account?" : "New here?"}{" "}
                          <button
                            type="button"
                            className={cn("font-semibold", u.linkBold)}
                            onClick={() => {
                              clearAuthError()
                              setIsRegisterMode((v) => {
                                if (v) setRegisterDisplayName("")
                                return !v
                              })
                            }}
                          >
                            {isRegisterMode ? "Sign in" : "Create an account"}
                          </button>
                        </p>
                      </form>

                      <div className={cn("my-5 flex items-center gap-3 text-sm", u.dividerLabel)}>
                        <div className={cn("h-px flex-1", u.dividerBar)} />
                        <span className="font-medium">Or Sign in with</span>
                        <div className={cn("h-px flex-1", u.dividerBar)} />
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <SocialButton
                          icon={<span className="text-lg font-bold">G</span>}
                          label="Google"
                          className={u.social}
                          onClick={() => {
                            clearAuthError()
                            void (async () => {
                              setActionBusy(true)
                              try {
                                await signInWithGoogle(rememberMe)
                              } catch {
                                /* errors surface via authError toast */
                              } finally {
                                setActionBusy(false)
                              }
                            })()
                          }}
                        />
                        <SocialButton
                          icon={<span className="text-lg font-black">A</span>}
                          label="Apple ID"
                          className={u.social}
                          onClick={() => {
                            clearAuthError()
                            void (async () => {
                              setActionBusy(true)
                              try {
                                await signInWithApple(rememberMe)
                              } catch {
                                /* errors surface via authError toast */
                              } finally {
                                setActionBusy(false)
                              }
                            })()
                          }}
                        />
                      </div>

                      <button
                        type="button"
                        className={cn("mt-6 w-full text-center text-sm", u.link)}
                        onClick={() => {
                          clearAuthError()
                          setWorkLinkSent(false)
                          setLoginPane("work-email")
                        }}
                      >
                        Sign in using work email
                      </button>
                      <p className={cn("mt-2 text-center text-sm", u.bodySub)}>
                        Don&apos;t have an account?
                        <button
                          type="button"
                          className={cn("ml-1", u.linkBold)}
                          onClick={openRequestAccess}
                        >
                          Request Now
                        </button>
                      </p>
                    </div>

                    <div
                      className={loginPaneClass(loginPane === "trouble-menu")}
                      aria-hidden={loginPane !== "trouble-menu"}
                    >
                      <p className={cn("text-center text-lg font-bold", u.heading)}>Having trouble signing in?</p>
                      <p className={cn("mt-2 text-center text-sm leading-relaxed", u.bodySub)}>
                        Choose an option. Password reset uses your email; phone-based recovery may require an administrator.
                      </p>
                      <div className="mt-6 flex min-h-0 flex-1 flex-col gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setRecoverNotice(false)
                            setLoginPane("forgot-email")
                          }}
                          className={cn("flex w-full flex-col items-start rounded-lg px-4 py-3 text-left text-sm font-semibold transition-colors", u.panel)}
                        >
                          I forgot my email
                          <span className={cn("mt-0.5 text-xs font-normal", u.panelSub)}>We&apos;ll ask for your phone number</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setRecoverNotice(false)
                            setLoginPane("forgot-password")
                          }}
                          className={cn("flex w-full flex-col items-start rounded-lg px-4 py-3 text-left text-sm font-semibold transition-colors", u.panel)}
                        >
                          I forgot my password
                          <span className={cn("mt-0.5 text-xs font-normal", u.panelSub)}>We&apos;ll ask for your email to send a reset link (UI only)</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setRecoverNotice(false)
                            setLoginPane("forgot-work-mail")
                          }}
                          className={cn("flex w-full flex-col items-start rounded-lg px-4 py-3 text-left text-sm font-semibold transition-colors", u.panel)}
                        >
                          I forgot my work email
                          <span className={cn("mt-0.5 text-xs font-normal", u.panelSub)}>We&apos;ll ask for your phone number</span>
                        </button>
                      </div>
                      <button
                        type="button"
                        className={cn("mt-6 text-center text-sm", u.link)}
                        onClick={() => setLoginPane("main")}
                      >
                        Back to sign in
                      </button>
                    </div>

                    <div
                      className={loginPaneClass(loginPane === "forgot-email")}
                      aria-hidden={loginPane !== "forgot-email"}
                    >
                      <p className={cn("text-center text-base font-bold", u.heading)}>Forgot your email?</p>
                      <p className={cn("mt-2 text-sm leading-relaxed", u.bodySub)}>
                        Enter the phone number associated with your account.
                      </p>
                      <form onSubmit={handleRecoverySubmit} className="mt-6 flex flex-1 flex-col space-y-3">
                        <input
                          type="tel"
                          value={recoveryPhone}
                          onChange={(e) => setRecoveryPhone(e.target.value)}
                          className={cn("h-12 w-full rounded-lg px-4 text-sm outline-none", u.input)}
                          placeholder="Phone number"
                          autoComplete="tel"
                          required
                        />
                        <button
                          type="submit"
                          disabled={recoverSubmitting}
                          className={cn("h-12 w-full rounded-lg", u.btnPrimary)}
                        >
                          {recoverSubmitting ? "Please wait..." : "Continue"}
                        </button>
                        {recoverNotice ? (
                          <p className={cn("text-center text-xs leading-snug", u.hint)}>
                            If your phone is on file, a workspace admin can help recover your sign-in. No automated lookup is
                            available from this form.
                          </p>
                        ) : null}
                        <button
                          type="button"
                          className={cn("pt-2 text-center text-sm", u.link)}
                          onClick={() => {
                            setRecoverNotice(false)
                            setLoginPane("trouble-menu")
                          }}
                        >
                          Back
                        </button>
                      </form>
                    </div>

                    <div
                      className={loginPaneClass(loginPane === "forgot-password")}
                      aria-hidden={loginPane !== "forgot-password"}
                    >
                      <p className={cn("text-center text-base font-bold", u.heading)}>Reset your password</p>
                      <p className={cn("mt-2 text-sm leading-relaxed", u.bodySub)}>
                        Enter your email and we&apos;ll send reset instructions from Firebase.
                      </p>
                      <form onSubmit={handleRecoverySubmit} className="mt-6 flex flex-1 flex-col space-y-3">
                        <input
                          type="email"
                          value={recoveryEmail}
                          onChange={(e) => {
                            clearAuthError()
                            setRecoveryEmail(e.target.value)
                          }}
                          className={cn("h-12 w-full rounded-lg px-4 text-sm outline-none", u.input)}
                          placeholder="Email address"
                          autoComplete="email"
                          required
                        />
                        <button
                          type="submit"
                          disabled={recoverSubmitting}
                          className={cn("h-12 w-full rounded-lg", u.btnPrimary)}
                        >
                          {recoverSubmitting ? "Please wait..." : "Send reset email"}
                        </button>
                        {recoverNotice ? (
                          <p className={cn("text-center text-xs leading-snug", u.hint)}>
                            If the address exists, Firebase will send a reset link. Check spam folders too.
                          </p>
                        ) : null}
                        <button
                          type="button"
                          className={cn("pt-2 text-center text-sm", u.link)}
                          onClick={() => {
                            setRecoverNotice(false)
                            setLoginPane("trouble-menu")
                          }}
                        >
                          Back
                        </button>
                      </form>
                    </div>

                    <div
                      className={loginPaneClass(loginPane === "forgot-work-mail")}
                      aria-hidden={loginPane !== "forgot-work-mail"}
                    >
                      <p className={cn("text-center text-base font-bold", u.heading)}>Forgot your work email?</p>
                      <p className={cn("mt-2 text-sm leading-relaxed", u.bodySub)}>
                        Enter the phone number we can use to help recover your work email.
                      </p>
                      <form onSubmit={handleRecoverySubmit} className="mt-6 flex flex-1 flex-col space-y-3">
                        <input
                          type="tel"
                          value={recoveryPhone}
                          onChange={(e) => setRecoveryPhone(e.target.value)}
                          className={cn("h-12 w-full rounded-lg px-4 text-sm outline-none", u.input)}
                          placeholder="Phone number"
                          autoComplete="tel"
                          required
                        />
                        <button
                          type="submit"
                          disabled={recoverSubmitting}
                          className={cn("h-12 w-full rounded-lg", u.btnPrimary)}
                        >
                          {recoverSubmitting ? "Please wait..." : "Continue"}
                        </button>
                        {recoverNotice ? (
                          <p className={cn("text-center text-xs leading-snug", u.hint)}>
                            Contact your IT admin with the phone you used. Automated recovery of work email is not
                            available here.
                          </p>
                        ) : null}
                        <button
                          type="button"
                          className={cn("pt-2 text-center text-sm", u.link)}
                          onClick={() => {
                            setRecoverNotice(false)
                            setLoginPane("trouble-menu")
                          }}
                        >
                          Back
                        </button>
                      </form>
                    </div>

                    <div
                      className={loginPaneClass(loginPane === "work-email")}
                      aria-hidden={loginPane !== "work-email"}
                    >
                      <p className={cn("text-center text-base font-bold", u.heading)}>Sign in with work email</p>
                      <p className={cn("mt-2 text-center text-sm leading-relaxed", u.bodySub)}>
                        We&apos;ll email you a sign-in link. This device must open the same browser tab. Add this URL to
                        Firebase Console ΓåÆ Auth ΓåÆ Settings ΓåÆ Authorized domains.
                      </p>
                      <form onSubmit={handleWorkEmailContinue} className="mt-6 flex flex-1 flex-col space-y-3">
                        <input
                          type="email"
                          value={workEmail}
                          onChange={(e) => {
                            clearAuthError()
                            setWorkEmail(e.target.value)
                          }}
                          className={cn("h-12 w-full rounded-lg px-4 text-sm outline-none", u.input)}
                          placeholder="you@company.com"
                          autoComplete="email"
                          required
                        />
                        <div className="flex items-center gap-2.5">
                          <input
                            id="vt-remember-me-work-email"
                            type="checkbox"
                            checked={rememberMe}
                            onChange={(e) => setRememberMe(e.target.checked)}
                            className={cn(
                              "h-4 w-4 shrink-0 rounded border accent-blue-600",
                              isDark ? "border-white/20 bg-[#1a2235]" : "border-slate-300 bg-white",
                            )}
                          />
                          <label htmlFor="vt-remember-me-work-email" className={cn("cursor-pointer select-none text-sm", u.body)}>
                            Remember me on this device
                          </label>
                        </div>
                        <button
                          type="submit"
                          disabled={workSubmitting}
                          className={cn("h-12 w-full rounded-lg", u.btnPrimary)}
                        >
                          {workSubmitting ? "SendingΓÇª" : "Email me a link"}
                        </button>
                        <button
                          type="button"
                          className={cn("pt-2 text-center text-sm", u.link)}
                          onClick={() => setLoginPane("main")}
                        >
                          Back to Email & Password Login
                        </button>
                      </form>
                    </div>

                    <div
                      className={loginPaneClass(loginPane === "work-email-code")}
                      aria-hidden={loginPane !== "work-email-code"}
                    >
                      <p className={cn("text-center text-base font-bold", u.heading)}>Check your email</p>
                      <p className={cn("mt-2 text-center text-sm leading-relaxed", u.bodySub)}>
                        We sent a sign-in link to{" "}
                        <span className={cn("font-semibold", u.bodyStrong)}>{workEmail || "your work email"}</span>. Open
                        the link in this browser to finish. If the inbox is empty, check spam or request another link
                        below.
                      </p>
                      {workLinkSent ? (
                        <p className={cn("mt-3 text-center text-xs leading-snug text-emerald-600")}>Link request sent.</p>
                      ) : null}
                      <div className="mt-6 flex flex-1 flex-col space-y-3">
                        <button
                          type="button"
                          className={cn("h-12 w-full rounded-lg", u.btnPrimary)}
                          disabled={workSubmitting || !workEmail.trim()}
                          onClick={() => {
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
                        >
                          {workSubmitting ? "SendingΓÇª" : "Resend link"}
                        </button>
                        <button
                          type="button"
                          className={cn("text-center text-sm", u.link)}
                          onClick={() => {
                            clearAuthError()
                            setWorkLinkSent(false)
                            setLoginPane("work-email")
                          }}
                        >
                          Use a different email
                        </button>
                        <button
                          type="button"
                          className={cn("pt-1 text-center text-sm", u.link)}
                          onClick={() => setLoginPane("main")}
                        >
                          Back to sign in
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div
                className={`${panelFade} ${
                  cardView === "request"
                    ? "z-10 opacity-100"
                    : "pointer-events-none z-0 opacity-0"
                }`}
                aria-hidden={cardView !== "request"}
              >
                <h2
                  className={cn(
                    "shrink-0 pb-6 text-center text-3xl font-black leading-tight tracking-tight sm:text-[2rem]",
                    u.heading
                  )}
                >
                  Request access
                </h2>
                <p className={cn("shrink-0 text-center text-sm leading-relaxed sm:text-base", u.body)}>
                  Share your details so we can follow up about Virtual Tracker.
                  <br />
                  <span className={cn("text-xs sm:text-sm", u.bodySub)}>
                    Submitted to your workspace API when the Backend and Firestore are configured.
                  </span>
                </p>

                <div className="mt-6 min-h-0 flex-1 overflow-y-auto pr-1">
                  {requestSent ? (
                    <div className="space-y-4 text-center">
                      <p className={cn("text-sm leading-relaxed", u.body)}>Thanks ΓÇö your request was received.</p>
                      <button
                        type="button"
                        onClick={() => goToLoginView({ resetRequestForm: true })}
                        className={cn("h-12 w-full rounded-lg", u.btnOutline)}
                      >
                        Back to sign in
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleRequestSubmit} className="space-y-3">
                      {requestError ? (
                        <p className="text-center text-xs text-red-500" role="alert">
                          {requestError}
                        </p>
                      ) : null}
                      <input
                        type="text"
                        value={requestName}
                        onChange={(e) => setRequestName(e.target.value)}
                        className={cn("h-12 w-full rounded-lg px-4 text-sm outline-none", u.input)}
                        placeholder="Full name"
                        autoComplete="name"
                        required
                      />
                      <input
                        type="email"
                        value={requestEmail}
                        onChange={(e) => setRequestEmail(e.target.value)}
                        className={cn("h-12 w-full rounded-lg px-4 text-sm outline-none", u.input)}
                        placeholder="Email"
                        autoComplete="email"
                        required
                      />
                      <input
                        type="tel"
                        value={requestMobile}
                        onChange={(e) => setRequestMobile(e.target.value)}
                        className={cn("h-12 w-full rounded-lg px-4 text-sm outline-none", u.input)}
                        placeholder="Mobile number"
                        autoComplete="tel"
                        required
                      />
                      <button
                        type="submit"
                        disabled={requestSubmitting}
                        className={cn("mt-2 h-12 w-full rounded-lg", u.btnPrimary)}
                      >
                        {requestSubmitting ? "Sending..." : "Send request"}
                      </button>
                      <button
                        type="button"
                        onClick={() => goToLoginView()}
                        className={cn("w-full pt-2 text-center text-sm", u.link)}
                      >
                        Back to sign in
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </div>
          </div>
          <footer className={cn("mt-5 w-full px-1 text-center text-xs leading-relaxed sm:mt-6 sm:text-sm", u.footer)}>
            <p>
              ┬⌐ {new Date().getFullYear()} Virtual Tracker
              <span className={cn("mx-2 sm:mx-3", u.dot)}>┬╖</span>
              Time tracking and productivity
            </p>
            <p className={cn("mt-1.5", u.footer)}>
              <button type="button" className={cn("font-medium underline-offset-2 hover:underline", u.footerBtn)}>
                Privacy
              </button>
              <span className={cn("mx-2", u.dot)}>┬╖</span>
              <button type="button" className={cn("font-medium underline-offset-2 hover:underline", u.footerBtn)}>
                Terms
              </button>
              <span className={cn("mx-2", u.dot)}>┬╖</span>
              <button type="button" className={cn("font-medium underline-offset-2 hover:underline", u.footerBtn)}>
                Help
              </button>
            </p>
          </footer>
          </div>
        </section>

        <section className="relative col-span-3 hidden h-full items-center lg:flex">
          <div className={cn("absolute right-1 top-[28%] flex h-14 w-14 items-center justify-center border sm:right-2", u.decoHollow)}>
            <Minus className={cn("h-4 w-4", u.iconMuted)} />
          </div>
          <div className={cn("absolute bottom-[16%] right-14 h-36 w-16 sm:right-20", u.decoAccent)} />
          <div className={cn("absolute bottom-[15%] right-0 h-32 w-20 border", u.decoHollow)} />
        </section>
      </main>
    </div>
  )
}

export default AuthPage
