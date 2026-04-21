"use client"

import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { Eye, EyeOff, Globe, ArrowRight, Minus, KeyRound } from "lucide-react"
import { cn } from "@/lib/utils"
import { useTheme } from "@/components/Desktop-APP/theme-context"
import { useAuth } from "@/components/Desktop-APP/auth-context"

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
  const { login } = useAuth()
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
  const [showUiOnlyHint, setShowUiOnlyHint] = useState(false)

  const [recoveryPhone, setRecoveryPhone] = useState("")
  const [recoveryEmail, setRecoveryEmail] = useState("")
  const [recoverSubmitting, setRecoverSubmitting] = useState(false)
  const [recoverNotice, setRecoverNotice] = useState(false)

  const [workEmail, setWorkEmail] = useState("")
  const [workCode, setWorkCode] = useState("")
  const [workSubmitting, setWorkSubmitting] = useState(false)
  const [workVerifiedNotice, setWorkVerifiedNotice] = useState(false)

  const [requestName, setRequestName] = useState("")
  const [requestEmail, setRequestEmail] = useState("")
  const [requestMobile, setRequestMobile] = useState("")
  const [requestSubmitting, setRequestSubmitting] = useState(false)
  const [requestSent, setRequestSent] = useState(false)

  const [wipHover, setWipHover] = useState<"globe" | "sso" | null>(null)
  const [wipClick, setWipClick] = useState<"globe" | "sso" | null>(null)
  const wipClickRef = useRef<"globe" | "sso" | null>(null)
  wipClickRef.current = wipClick

  const ssoAnchorRef = useRef<HTMLDivElement | null>(null)
  const [ssoPopBox, setSsoPopBox] = useState<{ top: number; left: number; width: number } | null>(null)
  const ssoHoverLeaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const showSsoWip = wipHover === "sso" || wipClick === "sso"

  function clearSsoHoverLeaveTimer(): void {
    if (ssoHoverLeaveTimer.current !== null) {
      clearTimeout(ssoHoverLeaveTimer.current)
      ssoHoverLeaveTimer.current = null
    }
  }

  function scheduleClearSsoHover(): void {
    clearSsoHoverLeaveTimer()
    ssoHoverLeaveTimer.current = setTimeout(() => {
      if (wipClickRef.current !== "sso") setWipHover(null)
    }, 120)
  }

  useLayoutEffect(() => {
    if (!showSsoWip) {
      setSsoPopBox(null)
      return
    }
    function updateSsoPopPosition(): void {
      const el = ssoAnchorRef.current
      if (!el) {
        setSsoPopBox(null)
        return
      }
      const r = el.getBoundingClientRect()
      const width = Math.min(272, window.innerWidth - 16)
      let left = r.left + r.width / 2 - width / 2
      left = Math.max(8, Math.min(left, window.innerWidth - width - 8))
      const top = r.bottom + 6
      setSsoPopBox({ top, left, width })
    }
    updateSsoPopPosition()
    window.addEventListener("scroll", updateSsoPopPosition, true)
    window.addEventListener("resize", updateSsoPopPosition)
    return () => {
      window.removeEventListener("scroll", updateSsoPopPosition, true)
      window.removeEventListener("resize", updateSsoPopPosition)
    }
  }, [showSsoWip, loginPane, cardView])

  useEffect(() => {
    if (cardView !== "login") {
      setWipHover(null)
      setWipClick(null)
      setSsoPopBox(null)
      if (ssoHoverLeaveTimer.current !== null) {
        clearTimeout(ssoHoverLeaveTimer.current)
        ssoHoverLeaveTimer.current = null
      }
    }
  }, [cardView])

  useEffect(() => {
    if (loginPane !== "main") {
      setWipHover(null)
      setWipClick((c) => (c === "sso" ? null : c))
      setSsoPopBox(null)
      if (ssoHoverLeaveTimer.current !== null) {
        clearTimeout(ssoHoverLeaveTimer.current)
        ssoHoverLeaveTimer.current = null
      }
    }
  }, [loginPane])

  useEffect(() => {
    if (wipClick === null) return
    function onKey(e: KeyboardEvent): void {
      if (e.key === "Escape") setWipClick(null)
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [wipClick])

  async function handleSignIn(e: React.FormEvent): Promise<void> {
    e.preventDefault()
    try {
      await login()
    } catch (error) {
      console.error("Login failed:", error)
    }
  }

  function handleUiOnlyAuthAction(): void {
    setShowUiOnlyHint(true)
  }

  function handleRequestSubmit(e: React.FormEvent): void {
    e.preventDefault()
    setRequestSubmitting(true)
    setTimeout(() => {
      setRequestSubmitting(false)
      setRequestSent(true)
    }, 600)
  }

  function openRequestAccess(): void {
    setShowUiOnlyHint(false)
    resetLoginFlows()
    setCardView("request")
  }

  function goToLoginView(options?: { resetRequestForm?: boolean }): void {
    setCardView("login")
    setShowUiOnlyHint(false)
    resetLoginFlows()
    setRequestSent(false)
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
    setWorkCode("")
    setWorkSubmitting(false)
    setWorkVerifiedNotice(false)
  }

  function loginPaneClass(isActive: boolean): string {
    return `${loginInnerFade} ${
      isActive ? "z-10 opacity-100" : "pointer-events-none z-0 opacity-0"
    }`
  }

  function handleRecoverySubmit(e: React.FormEvent): void {
    e.preventDefault()
    setRecoverSubmitting(true)
    setRecoverNotice(false)
    setTimeout(() => {
      setRecoverSubmitting(false)
      setRecoverNotice(true)
    }, 650)
  }

  function handleWorkEmailContinue(e: React.FormEvent): void {
    e.preventDefault()
    setWorkSubmitting(true)
    setWorkVerifiedNotice(false)
    setTimeout(() => {
      setWorkSubmitting(false)
      setWorkCode("")
      setLoginPane("work-email-code")
    }, 900)
  }

  function handleWorkCodeVerify(e: React.FormEvent): void {
    e.preventDefault()
    setWorkSubmitting(true)
    setWorkVerifiedNotice(false)
    setTimeout(() => {
      setWorkSubmitting(false)
      setWorkVerifiedNotice(true)
    }, 700)
  }

  const panelFade =
    "col-start-1 row-start-1 flex min-h-0 flex-col transition-opacity duration-300 ease-in-out motion-reduce:transition-none"

  const loginInnerFade =
    "col-start-1 row-start-1 flex min-h-[min(380px,52dvh)] flex-col transition-opacity duration-300 ease-in-out motion-reduce:transition-none"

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
                        Agent Login
                      </h2>
                      <form onSubmit={handleSignIn} className="space-y-3">
                        <div className="relative">
                          <input
                            type="text"
                            value={identifier}
                            onChange={(e) => setIdentifier(e.target.value)}
                            className={cn("h-12 w-full rounded-lg px-4 text-sm outline-none", u.input)}
                            placeholder="Enter Email / Phone No"
                            required
                          />
                          <span className={cn("absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 rounded-full border", u.meter)} />
                        </div>

                        <div className="relative">
                          <input
                            type={showPasscode ? "text" : "password"}
                            value={passcode}
                            onChange={(e) => setPasscode(e.target.value)}
                            className={cn("h-12 w-full rounded-lg px-4 pr-14 text-sm outline-none", u.input)}
                            placeholder="Passcode"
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

                        <button
                          type="button"
                          className={cn("w-full pt-2 text-left text-sm", u.link)}
                          onClick={() => setLoginPane("trouble-menu")}
                        >
                          Having trouble in sign in?
                        </button>

                        <button type="submit" className={cn("mt-2 h-12 w-full rounded-lg", u.btnPrimary)}>
                          Sign in
                        </button>
                        {showUiOnlyHint ? (
                          <p className={cn("pt-2 text-center text-xs leading-snug", u.hint)}>
                            UI preview only — credentials are not checked, stored, or sent anywhere.
                          </p>
                        ) : null}
                      </form>

                      <div className={cn("my-5 flex items-center gap-3 text-sm", u.dividerLabel)}>
                        <div className={cn("h-px flex-1", u.dividerBar)} />
                        <span className="font-medium">Or Sign in with</span>
                        <div className={cn("h-px flex-1", u.dividerBar)} />
                      </div>

                      <div className="grid grid-cols-3 gap-2">
                        <SocialButton
                          icon={<span className="text-lg font-bold">G</span>}
                          label="Google"
                          className={u.social}
                          onClick={() => login()}
                        />
                        <SocialButton
                          icon={<span className="text-lg font-black">A</span>}
                          label="Apple ID"
                          className={u.social}
                          onClick={() => login()}
                        />
                        <div
                          ref={ssoAnchorRef}
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              className="relative min-w-0"
                          onMouseEnter={() => {
                            clearSsoHoverLeaveTimer()
                            setWipHover("sso")
                          }}
                          onMouseLeave={() => {
                            if (wipClickRef.current !== "sso") scheduleClearSsoHover()
                          }}
                        >
                          <button
                            type="button"
                            aria-expanded={showSsoWip}
                            aria-haspopup="true"
                            className={cn("flex h-10 w-full items-center justify-center gap-2 rounded-lg px-2 text-xs font-medium sm:px-3", u.social)}
                            onClick={() => setWipClick((c) => (c === "sso" ? null : "sso"))}
                          >
                            <KeyRound className={cn("h-4 w-4 shrink-0", u.iconMuted)} strokeWidth={2.25} />
                            <span>SSO</span>
                          </button>
                        </div>
                      </div>

                      <button
                        type="button"
                        className={cn("mt-6 w-full text-center text-sm", u.link)}
                        onClick={() => {
                          setShowUiOnlyHint(false)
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
                        Choose an option. This screen stays in the browser only — nothing is sent or verified.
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
                            UI preview only — no lookup or message is sent.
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
                        Enter your email and we&apos;ll send reset instructions — in this preview nothing is mailed.
                      </p>
                      <form onSubmit={handleRecoverySubmit} className="mt-6 flex flex-1 flex-col space-y-3">
                        <input
                          type="email"
                          value={recoveryEmail}
                          onChange={(e) => setRecoveryEmail(e.target.value)}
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
                            UI preview only — no email is sent.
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
                            UI preview only — no lookup or message is sent.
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
                        Enter your work address. After you continue, you&apos;ll wait for a code in your inbox (UI only).
                      </p>
                      <form onSubmit={handleWorkEmailContinue} className="mt-6 flex flex-1 flex-col space-y-3">
                        <input
                          type="email"
                          value={workEmail}
                          onChange={(e) => setWorkEmail(e.target.value)}
                          className={cn("h-12 w-full rounded-lg px-4 text-sm outline-none", u.input)}
                          placeholder="you@company.com"
                          autoComplete="email"
                          required
                        />
                        <button
                          type="submit"
                          disabled={workSubmitting}
                          className={cn("h-12 w-full rounded-lg", u.btnPrimary)}
                        >
                          {workSubmitting ? "Sending..." : "Sign in"}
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
                        We&apos;d send a sign-in code to{" "}
                        <span className={cn("font-semibold", u.bodyStrong)}>{workEmail || "your work email"}</span>.
                        Enter the code below once you receive it — this step is UI only.
                      </p>
                      <form onSubmit={handleWorkCodeVerify} className="mt-6 flex flex-1 flex-col space-y-3">
                        <input
                          type="text"
                          inputMode="numeric"
                          autoComplete="one-time-code"
                          pattern="[0-9]*"
                          maxLength={8}
                          value={workCode}
                          onChange={(e) => setWorkCode(e.target.value.replace(/\D/g, ""))}
                          className={cn("h-12 w-full rounded-lg px-4 text-center text-lg tracking-widest outline-none", u.input)}
                          placeholder="Enter code"
                          required
                        />
                        <button
                          type="submit"
                          disabled={workSubmitting}
                          className={cn("h-12 w-full rounded-lg", u.btnPrimary)}
                        >
                          {workSubmitting ? "Verifying..." : "Verify code"}
                        </button>
                        {workVerifiedNotice ? (
                          <p className={cn("text-center text-xs leading-snug", u.hint)}>
                            UI preview only — the code is not checked against anything.
                          </p>
                        ) : null}
                        <button
                          type="button"
                          className={cn("text-center text-sm", u.link)}
                          onClick={() => {
                            setWorkVerifiedNotice(false)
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
                      </form>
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
                  <span className={cn("text-xs sm:text-sm", u.bodySub)}>UI only — details stay in this browser session.</span>
                </p>

                <div className="mt-6 min-h-0 flex-1 overflow-y-auto pr-1">
                  {requestSent ? (
                    <div className="space-y-4 text-center">
                      <p className={cn("text-sm leading-relaxed", u.body)}>
                        Thanks — this step is UI only; no request was transmitted or stored outside this page.
                      </p>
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
              © {new Date().getFullYear()} Virtual Tracker
              <span className={cn("mx-2 sm:mx-3", u.dot)}>·</span>
              Time tracking and productivity
            </p>
            <p className={cn("mt-1.5", u.footer)}>
              <button type="button" className={cn("font-medium underline-offset-2 hover:underline", u.footerBtn)}>
                Privacy
              </button>
              <span className={cn("mx-2", u.dot)}>·</span>
              <button type="button" className={cn("font-medium underline-offset-2 hover:underline", u.footerBtn)}>
                Terms
              </button>
              <span className={cn("mx-2", u.dot)}>·</span>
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
      {typeof document !== "undefined" && showSsoWip && ssoPopBox !== null
        ? createPortal(
            <div
              role="tooltip"
              style={{
                position: "fixed",
                top: ssoPopBox.top,
                left: ssoPopBox.left,
                width: ssoPopBox.width,
              }}
              className={cn("z-70 rounded-lg px-3 py-2.5 text-center text-xs leading-snug shadow-md", u.wipPopover)}
              onMouseEnter={() => {
                clearSsoHoverLeaveTimer()
                setWipHover("sso")
              }}
              onMouseLeave={() => {
                if (wipClickRef.current !== "sso") scheduleClearSsoHover()
              }}
            >
              SSO sign-in is still in progress. Regular Login is only Available.
            </div>,
            document.body
          )
        : null}
    </div>
  )
}

export default AuthPage
