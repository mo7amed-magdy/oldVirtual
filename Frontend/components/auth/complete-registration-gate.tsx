"use client"

import { useState } from "react"
import { updatePassword } from "firebase/auth"
import { getFirebaseAuth } from "@/lib/firebase/config"
import { useAuth } from "@/components/providers/auth-context"
import { promotePendingMemberAfterPasswordChange } from "@/lib/auth/promote-pending-member"
import { cn } from "@/lib/utils"
import { useTheme } from "@/components/providers/theme-context"

/**
 * Non-dismissable password step for pre-provisioned accounts; call after `mustChangePassword` is cleared in profile.
 */
export function CompleteRegistrationGate() {
  const { user, refreshProfile } = useAuth()
  const { isDark } = useTheme()
  const [password, setPassword] = useState("")
  const [confirm, setConfirm] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    if (!user) return
    if (password.length < 6) {
      setError("Password must be at least 6 characters.")
      return
    }
    if (password !== confirm) {
      setError("Passwords do not match.")
      return
    }
    setBusy(true)
    try {
      const auth = getFirebaseAuth()
      if (auth.currentUser) {
        await updatePassword(auth.currentUser, password)
      } else {
        await updatePassword(user, password)
      }
      await promotePendingMemberAfterPasswordChange(user)
      await refreshProfile()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update password.")
    } finally {
      setBusy(false)
    }
  }

  if (!user) {
    return null
  }

  return (
    <form
      onSubmit={(e) => void onSubmit(e)}
      onClick={(e) => e.stopPropagation()}
      className={cn(
        "w-full max-w-md space-y-4 rounded-2xl border p-8 shadow-2xl",
        isDark ? "border-slate-600/80 bg-[#101417] text-slate-100" : "border-slate-200 bg-white",
      )}
    >
      <h1 id="vt-must-password-title" className={cn("text-xl font-bold", isDark ? "text-[#dce1fb]" : "text-slate-900")}>
        Choose a new password
      </h1>
      <p className={cn("text-sm", isDark ? "text-[#bccbb9]" : "text-slate-600")}>
        Your account was created by an administrator. Set a new password to finish registration. This step is required
        before you can use the app.
      </p>
      <div>
        <label
          htmlFor="vt-registration-password"
          className={cn("mb-1 block text-xs font-semibold uppercase tracking-wide", isDark ? "text-slate-500" : "text-slate-500")}
        >
          New password
        </label>
        <input
          id="vt-registration-password"
          type="password"
          required
          minLength={6}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={cn(
            "w-full rounded-lg border px-3 py-2 text-sm",
            isDark
              ? "border-slate-600 bg-[#191f31] text-slate-100 placeholder:text-slate-500"
              : "border-slate-200",
          )}
        />
      </div>
      <div>
        <label
          htmlFor="vt-registration-confirm-password"
          className={cn("mb-1 block text-xs font-semibold uppercase tracking-wide", isDark ? "text-slate-500" : "text-slate-500")}
        >
          Confirm password
        </label>
        <input
          id="vt-registration-confirm-password"
          type="password"
          required
          minLength={6}
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          className={cn(
            "w-full rounded-lg border px-3 py-2 text-sm",
            isDark
              ? "border-slate-600 bg-[#191f31] text-slate-100 placeholder:text-slate-500"
              : "border-slate-200",
          )}
        />
      </div>
      {error ? <p className="text-sm text-red-600 dark:text-red-400">{error}</p> : null}
      <button
        type="submit"
        disabled={busy}
        className="w-full rounded-lg bg-blue-600 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
      >
        {busy ? "Saving…" : "Continue"}
      </button>
    </form>
  )
}
