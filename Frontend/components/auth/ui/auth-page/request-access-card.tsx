"use client"

import React, { useState } from "react"
import { cn } from "@/lib/utils"
import { submitAccessRequest } from "@/lib/auth/access-request"
import { getAuthStyles } from "./style-utils"

interface RequestAccessCardProps {
  isDark: boolean
  isActive: boolean
  onBackToLogin: (options?: { resetRequestForm?: boolean }) => void
}

export function RequestAccessCard({ isDark, isActive, onBackToLogin }: RequestAccessCardProps) {
  const u = getAuthStyles(isDark)

  const [requestName, setRequestName] = useState("")
  const [requestEmail, setRequestEmail] = useState("")
  const [requestMobile, setRequestMobile] = useState("")
  const [requestSubmitting, setRequestSubmitting] = useState(false)
  const [requestSent, setRequestSent] = useState(false)
  const [requestError, setRequestError] = useState<string | null>(null)

  const handleRequestSubmit = async (e: React.FormEvent) => {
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

  const handleBackToLogin = (reset = false) => {
    if (reset) {
      setRequestName("")
      setRequestEmail("")
      setRequestMobile("")
      setRequestSent(false)
      setRequestError(null)
    }
    onBackToLogin({ resetRequestForm: reset })
  }

  const panelFade =
    "col-start-1 row-start-1 flex min-h-0 flex-col transition-opacity duration-300 ease-in-out motion-reduce:transition-none"

  return (
    <div
      className={cn(
        panelFade,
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
            <p className={cn("text-sm leading-relaxed", u.body)}>Thanks — your request was received.</p>
            <button
              type="button"
              onClick={() => handleBackToLogin(true)}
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
              aria-label="Full name"
              autoComplete="name"
              required
            />
            <input
              type="email"
              value={requestEmail}
              onChange={(e) => setRequestEmail(e.target.value)}
              className={cn("h-12 w-full rounded-lg px-4 text-sm outline-none", u.input)}
              placeholder="Email"
              aria-label="Email"
              autoComplete="email"
              required
            />
            <input
              type="tel"
              value={requestMobile}
              onChange={(e) => setRequestMobile(e.target.value)}
              className={cn("h-12 w-full rounded-lg px-4 text-sm outline-none", u.input)}
              placeholder="Mobile number"
              aria-label="Mobile number"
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
              onClick={() => handleBackToLogin(false)}
              className={cn("w-full pt-2 text-center text-sm", u.link)}
            >
              Back to sign in
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
