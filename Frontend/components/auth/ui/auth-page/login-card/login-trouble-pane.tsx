"use client"

import React from "react"
import { cn } from "@/lib/utils"
import { getAuthStyles } from "../style-utils"

interface LoginTroublePaneProps {
  isDark: boolean
  isActive: boolean
  onSelectOption: (option: "forgot-email" | "forgot-password" | "forgot-work-mail") => void
  onBackToSignIn: () => void
}

export function LoginTroublePane({
  isDark,
  isActive,
  onSelectOption,
  onBackToSignIn,
}: LoginTroublePaneProps) {
  const u = getAuthStyles(isDark)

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
      <p className={cn("text-center text-lg font-bold", u.heading)}>Having trouble signing in?</p>
      <p className={cn("mt-2 text-center text-sm leading-relaxed", u.bodySub)}>
        Choose an option. Password reset uses your email; phone-based recovery may require an administrator.
      </p>
      <div className="mt-6 flex min-h-0 flex-1 flex-col gap-2">
        <button
          type="button"
          onClick={() => onSelectOption("forgot-email")}
          className={cn(
            "flex w-full flex-col items-start rounded-lg px-4 py-3 text-left text-sm font-semibold transition-colors",
            u.panel
          )}
        >
          I forgot my email
          <span className={cn("mt-0.5 text-xs font-normal", u.panelSub)}>We&apos;ll ask for your phone number</span>
        </button>
        <button
          type="button"
          onClick={() => onSelectOption("forgot-password")}
          className={cn(
            "flex w-full flex-col items-start rounded-lg px-4 py-3 text-left text-sm font-semibold transition-colors",
            u.panel
          )}
        >
          I forgot my password
          <span className={cn("mt-0.5 text-xs font-normal", u.panelSub)}>We&apos;ll ask for your email to send a reset link (UI only)</span>
        </button>
        <button
          type="button"
          onClick={() => onSelectOption("forgot-work-mail")}
          className={cn(
            "flex w-full flex-col items-start rounded-lg px-4 py-3 text-left text-sm font-semibold transition-colors",
            u.panel
          )}
        >
          I forgot my work email
          <span className={cn("mt-0.5 text-xs font-normal", u.panelSub)}>We&apos;ll ask for your phone number</span>
        </button>
      </div>
      <button
        type="button"
        className={cn("mt-6 text-center text-sm", u.link)}
        onClick={onBackToSignIn}
      >
        Back to sign in
      </button>
    </div>
  )
}
