"use client"

import React from "react"
import { cn } from "@/lib/utils"
import { getAuthStyles } from "../style-utils"

interface LoginRecoveryPaneProps {
  isDark: boolean
  isActive: boolean
  pane: "forgot-email" | "forgot-password" | "forgot-work-mail"
  recoveryPhone: string
  setRecoveryPhone: (val: string) => void
  recoveryEmail: string
  setRecoveryEmail: (val: string) => void
  onSubmit: (e: React.FormEvent) => void
  recoverSubmitting: boolean
  recoverNotice: boolean
  onBack: () => void
  clearAuthError: () => void
}

export function LoginRecoveryPane({
  isDark,
  isActive,
  pane,
  recoveryPhone,
  setRecoveryPhone,
  recoveryEmail,
  setRecoveryEmail,
  onSubmit,
  recoverSubmitting,
  recoverNotice,
  onBack,
  clearAuthError,
}: LoginRecoveryPaneProps) {
  const u = getAuthStyles(isDark)

  const loginInnerFade =
    "col-start-1 row-start-1 flex min-h-[min(380px,52dvh)] flex-col transition-opacity duration-300 ease-in-out motion-reduce:transition-none"

  if (pane === "forgot-email") {
    return (
      <div
        className={cn(
          loginInnerFade,
          isActive ? "z-10 opacity-100" : "pointer-events-none z-0 opacity-0"
        )}
        aria-hidden={!isActive}
      >
        <p className={cn("text-center text-base font-bold", u.heading)}>Forgot your email?</p>
        <p className={cn("mt-2 text-sm leading-relaxed", u.bodySub)}>
          Enter the phone number associated with your account.
        </p>
        <form onSubmit={onSubmit} className="mt-6 flex flex-1 flex-col space-y-3">
          <input
            type="tel"
            value={recoveryPhone}
            onChange={(e) => setRecoveryPhone(e.target.value)}
            className={cn("h-12 w-full rounded-lg px-4 text-sm outline-none", u.input)}
            placeholder="Phone number"
            aria-label="Phone number"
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
            onClick={onBack}
          >
            Back
          </button>
        </form>
      </div>
    )
  }

  if (pane === "forgot-password") {
    return (
      <div
        className={cn(
          loginInnerFade,
          isActive ? "z-10 opacity-100" : "pointer-events-none z-0 opacity-0"
        )}
        aria-hidden={!isActive}
      >
        <p className={cn("text-center text-base font-bold", u.heading)}>Reset your password</p>
        <p className={cn("mt-2 text-sm leading-relaxed", u.bodySub)}>
          Enter your email and we&apos;ll send reset instructions from Firebase.
        </p>
        <form onSubmit={onSubmit} className="mt-6 flex flex-1 flex-col space-y-3">
          <input
            type="email"
            value={recoveryEmail}
            onChange={(e) => {
              clearAuthError()
              setRecoveryEmail(e.target.value)
            }}
            className={cn("h-12 w-full rounded-lg px-4 text-sm outline-none", u.input)}
            placeholder="Email address"
            aria-label="Email address"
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
            onClick={onBack}
          >
            Back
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
      <p className={cn("text-center text-base font-bold", u.heading)}>Forgot your work email?</p>
      <p className={cn("mt-2 text-sm leading-relaxed", u.bodySub)}>
        Enter the phone number we can use to help recover your work email.
      </p>
      <form onSubmit={onSubmit} className="mt-6 flex flex-1 flex-col space-y-3">
        <input
          type="tel"
          value={recoveryPhone}
          onChange={(e) => setRecoveryPhone(e.target.value)}
          className={cn("h-12 w-full rounded-lg px-4 text-sm outline-none", u.input)}
          placeholder="Phone number"
          aria-label="Phone number"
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
          onClick={onBack}
        >
          Back
        </button>
      </form>
    </div>
  )
}
