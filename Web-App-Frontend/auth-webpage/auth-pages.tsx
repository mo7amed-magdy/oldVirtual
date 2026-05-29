"use client"

import React, { useState, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/components/Desktop-APP/auth-context"

type AuthView = "magic" | "password" | "forgot" | "sso" | "signup"

const TESTIMONIALS = [
  {
    quote: "I can't always know what's a 45-minute task and what's a four-hour task. With tools like Virtual Tracker, you can tell.",
    industry: "Marketing Agency",
    employees: "100",
    author: "Solomon Thimothy",
    role: "OneIMS President and Founder",
  },
  {
    quote: "Virtual Tracker allows us to focus on what really matters. We now know more about our business and spend less time managing it, helping us be a better company.",
    industry: "Software Development",
    employees: "50",
    author: "John Parker",
    role: "Co-Founder at Quipro",
  },
]

const G2_BADGES = ["High Performer", "Leader", "Best Results", "Most Implementable"]

function Logo({ dark = false }: { dark?: boolean }) {
  return (
    <div className="flex items-center gap-2">
      <div className="w-8 h-8 rounded-lg flex items-center justify-center overflow-hidden">
        <img src="/stopwatch-black.png" alt="Virtual Tracker" className="w-6 h-6" />
      </div>
      <span className={`font-bold text-lg tracking-tight ${dark ? "text-white" : "text-[#0f172a]"}`}>Virtual Tracker</span>
    </div>
  )
}

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
        {label}{required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      {children}
    </div>
  )
}

const inputCls = "w-full px-4 py-3 rounded-lg border border-slate-200 text-sm text-slate-800 placeholder-slate-400 outline-none focus:border-[#2563eb] focus:ring-2 focus:ring-[#2563eb]/20 transition-all"
const inputFocusCls = "w-full px-4 py-3 rounded-lg border-2 border-[#2563eb] text-sm text-slate-800 placeholder-slate-400 outline-none ring-2 ring-[#2563eb]/20 transition-all"

function BlueBtn({ children, onClick, type = "button" }: { children: React.ReactNode; onClick?: () => void; type?: "button" | "submit" }) {
  return (
    <button
      type={type}
      onClick={onClick}
      className="w-full py-3.5 rounded-lg font-semibold text-sm text-white transition-opacity hover:opacity-90"
      style={{ background: "linear-gradient(90deg, #29b6f6, #1e88e5)" }}
    >
      {children}
    </button>
  )
}

function AuthLink({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick} className="text-[#2563eb] hover:underline font-medium text-sm">
      {children}
    </button>
  )
}

function BackLink({ onClick, label = "Back to sign in" }: { onClick: () => void; label?: string }) {
  return (
    <div className="text-center">
      <button onClick={onClick} className="flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900 mx-auto">
        <svg viewBox="0 0 16 16" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
          <path d="M10 3L5 8l5 5" />
        </svg>
        {label}
      </button>
    </div>
  )
}

function EyeIcon({ open }: { open: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
      {open
        ? <><path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24" /><line x1="1" y1="1" x2="23" y2="23" /></>
        : <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></>
      }
    </svg>
  )
}

// ── Magic link (work email only) ──────────────────────────────────────────────
function MagicLinkView({ onSwitch }: { onSwitch: (v: AuthView) => void }) {
  const { sendWorkEmailLink, clearAuthError } = useAuth()
  const [email, setEmail] = useState("")
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState(false)
  const [rememberMe, setRememberMe] = useState(true)
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-[#1a2035]">Sign in to Virtual Tracker</h1>
      <Field label="Work Email" required>
        <input
          type="email"
          value={email}
          onChange={(e) => {
            clearAuthError()
            setSent(false)
            setEmail(e.target.value)
          }}
          placeholder="Enter your work email"
          className={inputCls}
        />
      </Field>
      {sent ? (
        <p className="text-sm text-slate-600">
          If this email can receive a sign-in link for your account, check your inbox and open the link on this device.
        </p>
      ) : null}
      <div className="flex items-center gap-2.5">
        <input
          id="web-magic-remember"
          type="checkbox"
          checked={rememberMe}
          onChange={(e) => setRememberMe(e.target.checked)}
          className="h-4 w-4 shrink-0 rounded border-slate-300 accent-[#2563eb]"
        />
        <label htmlFor="web-magic-remember" className="cursor-pointer text-sm text-slate-600">
          Remember me on this device
        </label>
      </div>
      <BlueBtn
        onClick={async () => {
          if (!email.trim()) return
          setBusy(true)
          clearAuthError()
          try {
            await sendWorkEmailLink(email.trim(), rememberMe)
            setSent(true)
          } catch {
            /* authError toast from AuthProvider */
          } finally {
            setBusy(false)
          }
        }}
      >
        {busy ? "Sending…" : sent ? "Link sent — check email" : "Log in"}
      </BlueBtn>
      <div className="text-center">
        <button onClick={() => onSwitch("password")} className="text-sm text-slate-500 hover:text-slate-700">
          Log in with email and password
        </button>
      </div>
      <div className="border-t border-slate-200" />
      <p className="text-center text-sm text-slate-500">
        Need an account?{" "}
        <AuthLink onClick={() => onSwitch("signup")}>Get started</AuthLink>
      </p>
    </div>
  )
}

// ── Email + password ──────────────────────────────────────────────────────────
function PasswordView({ onSwitch }: { onSwitch: (v: AuthView) => void }) {
  const { signInWithEmailPassword, clearAuthError } = useAuth()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPw, setShowPw] = useState(false)
  const [busy, setBusy] = useState(false)
  const [rememberMe, setRememberMe] = useState(true)
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-[#1a2035]">Sign in to Virtual Tracker</h1>
      <Field label="Work Email" required>
        <input
          type="email"
          value={email}
          onChange={e => {
            clearAuthError()
            setEmail(e.target.value)
          }}
          placeholder="Enter email"
          className={inputCls}
        />
      </Field>
      <Field label="Password" required>
        <div className="relative">
          <input
            type={showPw ? "text" : "password"}
            value={password}
            onChange={e => {
              clearAuthError()
              setPassword(e.target.value)
            }}
            placeholder="Enter password"
            className={inputCls}
          />
          <button type="button" onClick={() => setShowPw(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
            <EyeIcon open={showPw} />
          </button>
        </div>
      </Field>
      <div className="flex items-center gap-2.5">
        <input
          id="web-password-remember"
          type="checkbox"
          checked={rememberMe}
          onChange={(e) => setRememberMe(e.target.checked)}
          className="h-4 w-4 shrink-0 rounded border-slate-300 accent-[#2563eb]"
        />
        <label htmlFor="web-password-remember" className="cursor-pointer text-sm text-slate-600">
          Remember me on this device
        </label>
      </div>
      <div className="text-right -mt-2">
        <AuthLink onClick={() => onSwitch("forgot")}>Forgot your password?</AuthLink>
      </div>
      <BlueBtn
        onClick={async () => {
          if (!email.trim() || !password) return
          setBusy(true)
          try {
            await signInWithEmailPassword(email, password, rememberMe)
          } catch {
            /* authError toast from AuthProvider */
          } finally {
            setBusy(false)
          }
        }}
      >
        {busy ? "Signing in…" : "Sign in"}
      </BlueBtn>
      <div className="text-center">
        <AuthLink onClick={() => onSwitch("sso")}>Log in with SSO</AuthLink>
      </div>
      <div className="text-center">
        <button onClick={() => onSwitch("magic")} className="text-sm text-slate-500 hover:text-slate-700">
          Log in with work email
        </button>
      </div>
      <div className="border-t border-slate-200" />
      <p className="text-center text-sm text-slate-500">
        Don't have an account?{" "}
        <AuthLink onClick={() => onSwitch("signup")}>Get started</AuthLink>
      </p>
    </div>
  )
}

// ── SSO (enterprise IdP not implemented; route users to password sign-in) ──
function SSOView({ onSwitch }: { onSwitch: (v: AuthView) => void }) {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-[#1a2035]">Log in with SSO</h1>
      <p className="text-sm text-slate-500">
        Organization SSO is not enabled here. Use email and password, the work email magic link, or open the home app and sign in with Google or Apple.
      </p>
      <BlueBtn onClick={() => onSwitch("password")}>Continue with email &amp; password</BlueBtn>
      <BackLink onClick={() => onSwitch("magic")} label="Back to work email" />
      <div className="border-t border-slate-200" />
      <p className="text-center text-sm text-slate-500">
        Need an account?{" "}
        <AuthLink onClick={() => onSwitch("signup")}>Get started</AuthLink>
      </p>
    </div>
  )
}

// ── Forgot password ───────────────────────────────────────────────────────────
function ForgotView({ onSwitch }: { onSwitch: (v: AuthView) => void }) {
  const { sendPasswordReset, clearAuthError } = useAuth()
  const [email, setEmail] = useState("")
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState(false)
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-[#1a2035]">Forgot your password?</h1>
      <Field label="Work Email" required>
        <input
          type="email"
          value={email}
          onChange={(e) => {
            clearAuthError()
            setSent(false)
            setEmail(e.target.value)
          }}
          placeholder="Enter email"
          className={inputCls}
        />
      </Field>
      {sent ? <p className="text-sm text-slate-600">If an account exists for this email, you will receive reset instructions shortly.</p> : null}
      <BlueBtn
        onClick={async () => {
          if (!email.trim()) return
          setBusy(true)
          clearAuthError()
          try {
            await sendPasswordReset(email.trim())
            setSent(true)
          } catch {
            /* authError toast */
          } finally {
            setBusy(false)
          }
        }}
      >
        {busy ? "Sending…" : sent ? "Email sent" : "Send instructions"}
      </BlueBtn>
      <BackLink onClick={() => onSwitch("password")} />
      <div className="border-t border-slate-200" />
      <p className="text-center text-sm text-slate-500">
        Need an account?{" "}
        <AuthLink onClick={() => onSwitch("signup")}>Join Virtual Tracker for free</AuthLink>
      </p>
    </div>
  )
}

// ── Sign up ───────────────────────────────────────────────────────────────────
function SignupView({ onSwitch }: { onSwitch: (v: AuthView) => void }) {
  const { registerWithEmailPassword, clearAuthError } = useAuth()
  const [form, setForm] = useState({ firstName: "", lastName: "", email: "", password: "" })
  const [showPw, setShowPw] = useState(false)
  const [agreed, setAgreed] = useState(false)
  const [busy, setBusy] = useState(false)
  const [rememberMe, setRememberMe] = useState(true)
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm(f => ({ ...f, [k]: e.target.value }))
  return (
    <div className="space-y-5">
      <div className="mb-2"><Logo /></div>
      <div>
        <h1 className="text-3xl font-extrabold text-[#1a2035] mb-1">Boost Productivity</h1>
        <p className="text-slate-500 text-sm leading-relaxed">Maximize productivity with real-time insights, automated timesheets, budget costing, and more.</p>
      </div>
      <Field label="First name" required>
        <input type="text" value={form.firstName} onChange={set("firstName")} placeholder="Enter your first name" className={form.firstName ? inputFocusCls : inputCls} />
      </Field>
      <Field label="Last name" required>
        <input type="text" value={form.lastName} onChange={set("lastName")} placeholder="Enter your last name" className={inputCls} />
      </Field>
      <Field label="Work email" required>
        <input type="email" value={form.email} onChange={set("email")} placeholder="Enter your work email" className={inputCls} />
      </Field>
      <Field label="Password" required>
        <div className="relative">
          <input type={showPw ? "text" : "password"} value={form.password} onChange={set("password")} placeholder="Enter 6 or more characters" className={inputCls} />
          <button type="button" onClick={() => setShowPw(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
            <EyeIcon open={showPw} />
          </button>
        </div>
      </Field>
      <div className="flex items-center gap-2.5">
        <input
          id="web-signup-remember"
          type="checkbox"
          checked={rememberMe}
          onChange={(e) => setRememberMe(e.target.checked)}
          className="h-4 w-4 shrink-0 rounded border-slate-300 accent-[#7c3aed]"
        />
        <label htmlFor="web-signup-remember" className="cursor-pointer text-sm text-slate-600">
          Remember me on this device
        </label>
      </div>
      <div className="flex items-start gap-2.5">
        <input type="checkbox" id="agree" checked={agreed} onChange={e => setAgreed(e.target.checked)} className="mt-0.5 w-4 h-4 rounded border-slate-300 accent-[#7c3aed]" />
        <label htmlFor="agree" className="text-xs text-slate-600 leading-relaxed">
          I agree to the{" "}
          <a href="#" className="text-[#2563eb] hover:underline">Terms</a>,{" "}
          <a href="#" className="text-[#2563eb] hover:underline">Privacy Policy</a>{" "}
          and <a href="#" className="text-[#2563eb] hover:underline">DPA</a>
          <span className="text-red-500 ml-0.5">*</span>
        </label>
      </div>
      <button
        type="button"
        disabled={!agreed || busy || !form.email.trim() || form.password.length < 6}
        onClick={async () => {
          if (!agreed || !form.email.trim() || form.password.length < 6) return
          setBusy(true)
          clearAuthError()
          try {
            const displayName = `${form.firstName.trim()} ${form.lastName.trim()}`.trim()
            await registerWithEmailPassword(form.email.trim(), form.password, {
              displayName: displayName || undefined,
              rememberMe,
            })
          } catch {
            /* authError toast */
          } finally {
            setBusy(false)
          }
        }}
        className="w-full py-3.5 rounded-full font-semibold text-sm text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        style={{ background: "linear-gradient(90deg, #9333ea, #7c3aed)" }}
      >
        {busy ? "Creating account…" : "Create my account"}
      </button>
      <p className="text-center text-xs text-slate-400">No credit card required</p>
      <p className="text-center text-sm text-slate-500">
        Already have an account?{" "}
        <AuthLink onClick={() => onSwitch("magic")}>Sign in</AuthLink>
      </p>
    </div>
  )
}

// ── Sign-in branding panel ────────────────────────────────────────────────────
function SignInPanel() {
  return (
    <div className="hidden lg:flex flex-col justify-between p-10 h-full text-white" style={{
      background: "linear-gradient(160deg, #3b5fe2 0%, #2563eb 50%, #1d4ed8 100%)"
    }}>
      <div className="text-2xl font-black leading-tight">Welcome to our<br />community</div>
      <div className="space-y-4">
        <div className="w-12 h-px bg-white/40" />
        <div className="flex gap-1">
          {[1,2,3,4,5].map(i => (
            <svg key={i} viewBox="0 0 16 16" className="w-5 h-5" fill="#f59e0b">
              <path d="M8 1l1.8 3.6L14 5.3l-3 2.9.7 4.1L8 10.4l-3.7 1.9.7-4.1-3-2.9 4.2-.7z" />
            </svg>
          ))}
        </div>
        <p className="text-white/85 text-sm leading-relaxed max-w-xs">
          Virtual Tracker allows us to focus on what really matters. We now know more about our business and spend less time managing it, helping us be a better company.
        </p>
        <div className="flex items-center gap-3 pt-1">
          <div className="w-10 h-10 rounded-full bg-white/20 border-2 border-white/30 flex items-center justify-center">
            <svg viewBox="0 0 24 24" className="w-5 h-5 text-white" fill="none" stroke="currentColor" strokeWidth="1.5">
              <circle cx="12" cy="8" r="4" /><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" strokeLinecap="round" />
            </svg>
          </div>
          <div>
            <div className="font-bold text-sm">John Parker</div>
            <div className="text-white/60 text-xs">Co-Founder at Quipro</div>
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Sign-up branding panel ────────────────────────────────────────────────────
function SignUpPanel() {
  const [idx, setIdx] = useState(0)
  const t = TESTIMONIALS[idx]
  return (
    <div className="hidden lg:flex flex-col justify-end h-full relative overflow-hidden" style={{ background: "#2a3fd4" }}>
      <div className="absolute top-0 left-0 w-64 h-64 rounded-full opacity-40" style={{ background: "#f0c040", transform: "translate(-30%, -30%)" }} />
      <div className="absolute bottom-0 left-0 w-72 h-72 rounded-full" style={{ background: "#1a2744", transform: "translate(-20%, 20%)" }} />
      <div className="relative p-10 space-y-6">
        <div className="rounded-2xl p-6 space-y-4" style={{ background: "rgba(255,255,255,0.12)", backdropFilter: "blur(12px)" }}>
          <div className="text-4xl font-black text-white/30">"</div>
          <p className="text-white text-sm leading-relaxed">{t.quote}</p>
          <div className="border-t border-white/20 pt-4 space-y-1">
            <div className="text-white font-bold text-sm">Industry: {t.industry}</div>
            <div className="text-white font-bold text-sm">Employees: {t.employees}</div>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <div className="text-white font-bold">{t.author}</div>
              <div className="text-white/60 text-xs">{t.role}</div>
            </div>
            <div className="flex gap-2">
              <button onClick={() => setIdx(i => (i - 1 + TESTIMONIALS.length) % TESTIMONIALS.length)} className="w-8 h-8 rounded-full border border-white/30 flex items-center justify-center hover:bg-white/10 transition-colors">
                <svg viewBox="0 0 16 16" className="w-4 h-4 text-white" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M10 3L5 8l5 5" /></svg>
              </button>
              <button onClick={() => setIdx(i => (i + 1) % TESTIMONIALS.length)} className="w-8 h-8 rounded-full border border-white/30 flex items-center justify-center hover:bg-white/10 transition-colors">
                <svg viewBox="0 0 16 16" className="w-4 h-4 text-white" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M6 3l5 5-5 5" /></svg>
              </button>
            </div>
          </div>
        </div>
        <div className="text-center space-y-3">
          <div className="flex items-center gap-3 justify-center">
            <div className="h-px flex-1 bg-white/20" />
            <span className="text-white/70 text-xs font-semibold">An award winning platform</span>
            <div className="h-px flex-1 bg-white/20" />
          </div>
          <div className="flex justify-center gap-2">
            {G2_BADGES.map(b => (
              <div key={b} className="w-16 h-20 rounded-lg bg-white flex flex-col items-center justify-center p-1.5 shadow-lg">
                <div className="text-[8px] text-slate-400 mb-0.5">SPRING 2026</div>
                <div className="w-4 h-4 rounded-sm bg-red-500 flex items-center justify-center mb-1">
                  <span className="text-white text-[7px] font-black">G</span>
                </div>
                <div className="text-[8px] font-black text-slate-800 text-center leading-tight">{b}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Animated view wrapper ─────────────────────────────────────────────────────
function AnimatedView({ viewKey, children }: { viewKey: string; children: React.ReactNode }) {
  const [displayed, setDisplayed] = React.useState(children)
  const [animKey, setAnimKey] = React.useState(viewKey)
  const [phase, setPhase] = React.useState<"in" | "out">("in")
  const pendingRef = useRef<{ key: string; children: React.ReactNode } | null>(null)

  useEffect(() => {
    if (viewKey === animKey) return
    pendingRef.current = { key: viewKey, children }
    setPhase("out")
    const t = setTimeout(() => {
      if (pendingRef.current) {
        setDisplayed(pendingRef.current.children)
        setAnimKey(pendingRef.current.key)
        pendingRef.current = null
      }
      setPhase("in")
    }, 180)
    return () => clearTimeout(t)
  }, [viewKey])

  return (
    <>
      <style>{`
        @keyframes vt-fade-in {
          from { opacity: 0; transform: translateY(10px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes vt-fade-out {
          from { opacity: 1; transform: translateY(0); }
          to   { opacity: 0; transform: translateY(-10px); }
        }
        .vt-fade-in  { animation: vt-fade-in  0.22s cubic-bezier(0.4,0,0.2,1) both; }
        .vt-fade-out { animation: vt-fade-out 0.18s cubic-bezier(0.4,0,0.2,1) both; }
      `}</style>
      <div className={phase === "out" ? "vt-fade-out" : "vt-fade-in"}>
        {displayed}
      </div>
    </>
  )
}

// ── Root ──────────────────────────────────────────────────────────────────────
export default function AuthPage() {
  const router = useRouter()
  const { isLoggedIn, loading: authLoading } = useAuth()
  const [view, setView] = useState<AuthView>("magic")
  const isSignup = view === "signup"

  useEffect(() => {
    if (authLoading) return
    if (isLoggedIn) router.push("/")
  }, [isLoggedIn, authLoading, router])

  const viewContent = (
    <>
      {view === "magic"    && <MagicLinkView onSwitch={setView} />}
      {view === "password" && <PasswordView  onSwitch={setView} />}
      {view === "forgot"   && <ForgotView    onSwitch={setView} />}
      {view === "sso"      && <SSOView        onSwitch={setView} />}
      {view === "signup"   && <SignupView     onSwitch={setView} />}
    </>
  )

  const FormPanel = (
    <div className="flex-1 flex flex-col bg-white">
      {!isSignup && (
        <div className="flex justify-start p-6">
          <Logo />
        </div>
      )}
      <div className="flex-1 flex items-center justify-center px-8 py-12">
        <div className="w-full max-w-md">
          <AnimatedView viewKey={view}>{viewContent}</AnimatedView>
        </div>
      </div>
    </div>
  )

  const BrandPanel = (
    <div className="lg:w-[42%] flex-shrink-0">
      {isSignup ? <SignUpPanel /> : <SignInPanel />}
    </div>
  )

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-4">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-slate-800" />
          <p className="text-sm font-medium text-slate-500">Loading session...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex" style={{ fontFamily: "'DM Sans', 'Segoe UI', sans-serif" }}>
      {isSignup ? (
        <>{BrandPanel}{FormPanel}</>
      ) : (
        <>{FormPanel}{BrandPanel}</>
      )}
    </div>
  )
}