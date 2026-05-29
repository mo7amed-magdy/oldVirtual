"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { resolvePublicInvite, registerViaInviteToken } from "@/lib/api/members"

export function InviteAcceptForm({ token }: { token: string }) {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [pageError, setPageError] = useState<string | null>(null)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [emailLocked, setEmailLocked] = useState(false)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirm, setConfirm] = useState("")
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const inv = await resolvePublicInvite(token)
        if (cancelled) return
        setEmailLocked(inv.emailLocked)
        setEmail(inv.emailLocked ? inv.email : inv.email || "")
      } catch (e) {
        if (!cancelled) setPageError(e instanceof Error ? e.message : "Invalid or expired invite.")
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [token])

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSubmitError(null)
    if (password.length < 6) {
      setSubmitError("Password must be at least 6 characters.")
      return
    }
    if (password !== confirm) {
      setSubmitError("Passwords do not match.")
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setSubmitError("Enter a valid email.")
      return
    }
    setBusy(true)
    try {
      await registerViaInviteToken(token, { email: email.trim(), password })
      router.replace("/?signedUp=1")
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Could not create account.")
    } finally {
      setBusy(false)
    }
  }

  if (loading) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600 shadow-sm">
        Loading invite…
      </div>
    )
  }

  if (pageError) {
    return (
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-8 text-center text-sm text-amber-900 shadow-sm">
        {pageError}
      </div>
    )
  }

  return (
    <form onSubmit={(e) => void onSubmit(e)} className="space-y-4 rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
      <h1 className="text-xl font-bold text-slate-900">Join Virtual Tracker</h1>
      <p className="text-sm text-slate-600">Create your sign-in. You will use this email and password to log in.</p>
      <div>
        <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">Email</label>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          readOnly={emailLocked}
          className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm read-only:bg-slate-50"
        />
      </div>
      <div>
        <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">Password</label>
        <input
          type="password"
          required
          minLength={6}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
        />
      </div>
      <div>
        <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">Confirm password</label>
        <input
          type="password"
          required
          minLength={6}
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
        />
      </div>
      {submitError ? <p className="text-sm text-red-600">{submitError}</p> : null}
      <button
        type="submit"
        disabled={busy}
        className="w-full rounded-lg bg-blue-600 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
      >
        {busy ? "Creating account…" : "Create account"}
      </button>
    </form>
  )
}
