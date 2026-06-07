"use client"

import React, { useState } from "react"
import { Eye, EyeOff, Check } from "lucide-react"
import { cn } from "@/lib/utils"
import { getAuthStyles } from "../style-utils"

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

interface LoginMainPaneProps {
  isDark: boolean
  isActive: boolean
  identifier: string
  setIdentifier: (val: string) => void
  passcode: string
  setPasscode: (val: string) => void
  rememberMe: boolean
  setRememberMe: (val: boolean) => void
  isRegisterMode: boolean
  setIsRegisterMode: React.Dispatch<React.SetStateAction<boolean>>
  registerDisplayName: string
  setRegisterDisplayName: (val: string) => void
  onSelectTrouble: () => void
  onSelectWorkEmail: () => void
  onRequestAccess: () => void
  onSubmit: (e: React.FormEvent) => void
  actionBusy: boolean
  authLoading: boolean
  checkingEmail: boolean
  emailExists: boolean
  onGoogleSignIn: () => void
  onAppleSignIn: () => void
  clearAuthError: () => void
}

export function LoginMainPane({
  isDark,
  isActive,
  identifier,
  setIdentifier,
  passcode,
  setPasscode,
  rememberMe,
  setRememberMe,
  isRegisterMode,
  setIsRegisterMode,
  registerDisplayName,
  setRegisterDisplayName,
  onSelectTrouble,
  onSelectWorkEmail,
  onRequestAccess,
  onSubmit,
  actionBusy,
  authLoading,
  checkingEmail,
  emailExists,
  onGoogleSignIn,
  onAppleSignIn,
  clearAuthError,
}: LoginMainPaneProps) {
  const u = getAuthStyles(isDark)
  const [showPasscode, setShowPasscode] = useState(false)

  const loginInnerFade =
    "col-start-1 row-start-1 flex min-h-[min(380px,52dvh)] flex-col transition-opacity duration-300 ease-in-out motion-reduce:transition-none"

  return (
    <div
      className={cn(
        loginInnerFade,
        isActive ? "z-10 opacity-100" : "pointer-events-none z-0 opacity-0"
      )}
      aria-hidden={!isActive}
    >
      <h2
        className={cn(
          "shrink-0 pb-6 text-center text-3xl font-black leading-tight tracking-tight sm:text-[2rem]",
          u.heading
        )}
      >
        {isRegisterMode ? "Create account" : "Agent Login"}
      </h2>
      <form onSubmit={onSubmit} className="space-y-3">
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
            aria-label="Email address"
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
            aria-label="Your name (optional)"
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
            aria-label={isRegisterMode ? "Password (min. 6 characters)" : "Password"}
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
          onClick={onSelectTrouble}
        >
          Having trouble in sign in?
        </button>

        <button
          type="submit"
          disabled={actionBusy || authLoading}
          className={cn("mt-2 h-12 w-full rounded-lg", u.btnPrimary)}
        >
          {actionBusy || authLoading ? "Please wait…" : isRegisterMode ? "Create account" : "Sign in"}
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
          onClick={onGoogleSignIn}
        />
        <SocialButton
          icon={<span className="text-lg font-black">A</span>}
          label="Apple ID"
          className={u.social}
          onClick={onAppleSignIn}
        />
      </div>

      <button
        type="button"
        className={cn("mt-6 w-full text-center text-sm", u.link)}
        onClick={onSelectWorkEmail}
      >
        Sign in using work email
      </button>
      <p className={cn("mt-2 text-center text-sm", u.bodySub)}>
        Don&apos;t have an account?
        <button
          type="button"
          className={cn("ml-1", u.linkBold)}
          onClick={onRequestAccess}
        >
          Request Now
        </button>
      </p>
    </div>
  )
}
