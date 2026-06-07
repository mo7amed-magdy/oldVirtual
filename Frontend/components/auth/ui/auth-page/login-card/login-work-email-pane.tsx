"use client"

import React from "react"
import { cn } from "@/lib/utils"
import { getAuthStyles } from "../style-utils"

interface LoginWorkEmailPaneProps {
  isDark: boolean
  isActive: boolean
  pane: "work-email" | "work-email-code"
  workEmail: string
  setWorkEmail: (val: string) => void
  rememberMe: boolean
  setRememberMe: (val: boolean) => void
  onSubmit: (e: React.FormEvent) => void
  workSubmitting: boolean
  workLinkSent: boolean
  onResend: () => void
  onChangeEmail: () => void
  onBackToSignIn: () => void
  clearAuthError: () => void
}

export function LoginWorkEmailPane({
  isDark,
  isActive,
  pane,
  workEmail,
  setWorkEmail,
  rememberMe,
  setRememberMe,
  onSubmit,
  workSubmitting,
  workLinkSent,
  onResend,
  onChangeEmail,
  onBackToSignIn,
  clearAuthError,
}: LoginWorkEmailPaneProps) {
  const u = getAuthStyles(isDark)

  const loginInnerFade =
    "col-start-1 row-start-1 flex min-h-[min(380px,52dvh)] flex-col transition-opacity duration-300 ease-in-out motion-reduce:transition-none"

  if (pane === "work-email") {
    return (
      <div
        className={cn(
          loginInnerFade,
          isActive ? "z-10 opacity-100" : "pointer-events-none z-0 opacity-0"
        )}
        aria-hidden={!isActive}
      >
        <p className={cn("text-center text-base font-bold", u.heading)}>Sign in with work email</p>
        <p className={cn("mt-2 text-center text-sm leading-relaxed", u.bodySub)}>
          We&apos;ll email you a sign-in link. This device must open the same browser tab. Add this URL to
          Firebase Console → Auth → Settings → Authorized domains.
        </p>
        <form onSubmit={onSubmit} className="mt-6 flex flex-1 flex-col space-y-3">
          <input
            type="email"
            value={workEmail}
            onChange={(e) => {
              clearAuthError()
              setWorkEmail(e.target.value)
            }}
            className={cn("h-12 w-full rounded-lg px-4 text-sm outline-none", u.input)}
            placeholder="you@company.com"
            aria-label="Work email address"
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
            {workSubmitting ? "Sending…" : "Email me a link"}
          </button>
          <button
            type="button"
            className={cn("pt-2 text-center text-sm", u.link)}
            onClick={onBackToSignIn}
          >
            Back to Email & Password Login
          </button>
        </form>
      </div>
    )
  }

  return (
    <div
      className={cn(
        loginInnerFade,
        isActive ? "z-10 opacity-100" : "pointer-events-none z-0 opacity-0"
      )}
      aria-hidden={!isActive}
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
          onClick={onResend}
        >
          {workSubmitting ? "Sending…" : "Resend link"}
        </button>
        <button
          type="button"
          className={cn("text-center text-sm", u.link)}
          onClick={onChangeEmail}
        >
          Use a different email
        </button>
        <button
          type="button"
          className={cn("pt-1 text-center text-sm", u.link)}
          onClick={onBackToSignIn}
        >
          Back to sign in
        </button>
      </div>
    </div>
  )
}
