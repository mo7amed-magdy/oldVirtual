"use client"

import { Suspense, useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import { useAuth } from "@/components/providers/auth-context"
import { getFirebaseAuth } from "@/lib/firebase/config"
import { Monitor, CheckCircle2, Loader2, AlertCircle } from "lucide-react"
import Link from "next/link"

type LinkState = "loading" | "waiting-auth" | "linking" | "success" | "error"

function AgentAuthInner() {
  const searchParams = useSearchParams()
  const port = searchParams.get("port") || "17389"
  const { isLoggedIn, loading, user } = useAuth()
  const [state, setState] = useState<LinkState>("loading")
  const [message, setMessage] = useState("")

  useEffect(() => {
    if (loading) return
    if (!isLoggedIn || !user) {
      setState("waiting-auth")
      return
    }

    let cancelled = false
    async function linkAgent() {
      setState("linking")
      try {
        const auth = getFirebaseAuth()
        const user = auth.currentUser
        const token = await user?.getIdToken(true)
        if (!token) throw new Error("Could not get auth token")
        const refreshToken =
          user && "refreshToken" in user && typeof user.refreshToken === "string"
            ? user.refreshToken
            : ""
        const res = await fetch(`http://127.0.0.1:${port}/auth`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ idToken: token, refreshToken }),
        })
        if (!res.ok) {
          const json = await res.json().catch(() => ({}))
          throw new Error(json.error || "Virtual Tracker Agent is not running. Start Python-App-Extension\\run.bat first.")
        }
        if (!cancelled) {
          setState("success")
          setMessage("Agent linked. Close this tab, select a task, and click Start timer in Virtual Tracker.")
          window.dispatchEvent(new Event("vt-agent-linked"))
        }
      } catch (e) {
        if (!cancelled) {
          setState("error")
          const isNetwork =
            e instanceof TypeError ||
            (e instanceof Error && /failed to fetch|network|load failed/i.test(e.message))
          setMessage(
            isNetwork
              ? "Cannot reach the agent on this PC. Start Desktop-Agent or Python-App-Extension (run.bat), then refresh."
              : e instanceof Error
                ? e.message
                : "Failed to link agent",
          )
        }
      }
    }

    void linkAgent()
    return () => {
      cancelled = true
    }
  }, [isLoggedIn, loading, user, port])

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 px-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-8 shadow-xl text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/15">
          <Monitor className="h-7 w-7 text-emerald-400" />
        </div>
        <h1 className="text-xl font-bold text-white">Link Virtual Tracker Agent</h1>
        <p className="mt-2 text-sm text-slate-400">
          Sign in with the same account you use in Virtual Tracker. Your token is sent only to the local Python
          agent on this computer.
        </p>

        <div className="mt-8 flex flex-col items-center gap-3">
          {state === "loading" || state === "linking" ? (
            <>
              <Loader2 className="h-8 w-8 animate-spin text-emerald-400" />
              <p className="text-sm text-slate-400">{state === "linking" ? "Linking agent…" : "Loading…"}</p>
            </>
          ) : null}

          {state === "waiting-auth" ? (
            <>
              <AlertCircle className="h-8 w-8 text-amber-400" />
              <p className="text-sm text-slate-300">Please sign in to Virtual Tracker first.</p>
              <Link
                href="/auth"
                className="mt-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-500"
              >
                Go to sign in
              </Link>
            </>
          ) : null}

          {state === "success" ? (
            <>
              <CheckCircle2 className="h-8 w-8 text-emerald-400" />
              <p className="text-sm text-slate-300">{message}</p>
              <Link href="/" className="mt-2 text-sm text-emerald-400 hover:underline">
                Open dashboard
              </Link>
            </>
          ) : null}

          {state === "error" ? (
            <>
              <AlertCircle className="h-8 w-8 text-red-400" />
              <p className="text-sm text-red-300">{message}</p>
              <p className="text-xs text-slate-500 mt-2">
                Run: <code className="text-slate-400">cd Python-App-Extension && run.bat</code>
              </p>
            </>
          ) : null}
        </div>
      </div>
    </div>
  )
}

export default function AgentAuthPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-slate-950">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-400" />
        </div>
      }
    >
      <AgentAuthInner />
    </Suspense>
  )
}
