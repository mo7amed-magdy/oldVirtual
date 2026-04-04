"use client"

import { useState, useRef, useEffect, createContext, useContext } from "react"
import { motion } from "framer-motion"
import { Check, Star, Zap, Building2, TrendingUp, Info } from "lucide-react"
import NumberFlow from "@number-flow/react"
import confetti from "canvas-confetti"
import { cn } from "@/lib/utils"

// ─── Types ─────────────────────────────────────────────────────────────────────

type Cycle = "monthly" | "quarterly" | "yearly"

interface Plan {
  name: string
  description: string
  icon: React.ReactNode
  monthlyPrice: number
  quarterlyPrice: number
  yearlyPrice: number
  note: string
  highlight: string[]   // top 4 best features — shown bold/dark
  features: string[]    // remaining features — shown dimmed
  addons?: string[]
  support: string[]
  inheritLabel?: string
  isPopular?: boolean
  cta: string
  borderColor: string
  badgeColor: string
  checkColor: string
  highlightCheck: string
}

interface Addon {
  id: number
  name: string
  icon: React.ReactNode
  pricePerSeat: number
  features: string[]
}

// ─── Context ───────────────────────────────────────────────────────────────────

const CycleContext = createContext<{ cycle: Cycle; setCycle: (c: Cycle) => void }>({
  cycle: "monthly",
  setCycle: () => {},
})

// ─── Data ──────────────────────────────────────────────────────────────────────

const PLANS: Plan[] = [
  {
    name: "Starter",
    description: "Perfect for small teams getting started with time tracking.",
    icon: <Zap className="w-5 h-5" />,
    monthlyPrice: 4.99,
    quarterlyPrice: 4.24,
    yearlyPrice: 3.49,
    note: "2 seat minimum",
    borderColor: "border-slate-200",
    badgeColor: "bg-slate-100 text-slate-500",
    checkColor: "text-slate-300",
    highlightCheck: "text-emerald-500",
    cta: "Choose Starter plan",
    support: ["Two-day email support SLA"],
    highlight: [
      "Time tracking",
      "Timesheets",
      "Activity levels",
      "Clients & Invoices",
    ],
    features: [
      "Limited screenshots",
      "Limited app & URL tracking",
      "Limited reports",
      "Limited payments",
    ],
  },
  {
    name: "Grow",
    description: "For growing teams who need deeper visibility and controls.",
    icon: <TrendingUp className="w-5 h-5" />,
    monthlyPrice: 7.5,
    quarterlyPrice: 6.37,
    yearlyPrice: 5.25,
    note: "2 seat minimum",
    borderColor: "border-slate-200",
    badgeColor: "bg-slate-100 text-slate-500",
    checkColor: "text-slate-300",
    highlightCheck: "text-emerald-500",
    cta: "Choose Grow plan",
    inheritLabel: "All Starter features, plus:",
    support: ["One-day email support SLA"],
    addons: ["Tasks"],
    highlight: [
      "Reports",
      "Project budgets",
      "Expenses",
      "Idle timeout",
    ],
    features: [
      "1 integration",
      "Work breaks",
      "Limited screenshots",
      "Limited app & URL tracking",
    ],
  },
  {
    name: "Team",
    description: "Advanced tracking features for productive, accountable teams.",
    icon: <Star className="w-5 h-5 fill-white" />,
    monthlyPrice: 10,
    quarterlyPrice: 8.5,
    yearlyPrice: 7,
    note: "2 seat minimum",
    borderColor: "border-blue-400",
    badgeColor: "bg-blue-500 text-white",
    checkColor: "text-blue-200",
    highlightCheck: "text-blue-500",
    isPopular: true,
    cta: "Choose Team plan",
    inheritLabel: "All Grow features, plus:",
    support: ["Chat support", "One-day email support SLA"],
    addons: ["Insights", "Tasks"],
    highlight: [
      "Unlimited screenshots",
      "Payments & payroll",
      "Unlimited integrations",
      "Scheduling & attendance",
    ],
    features: [
      "Unlimited app & URL tracking",
      "Auto discard idle time",
      "Overtime",
      "Time off & holidays",
    ],
  },
  {
    name: "Enterprise",
    description: "Advanced controls and compliance for large organizations.",
    icon: <Building2 className="w-5 h-5" />,
    monthlyPrice: 25,
    quarterlyPrice: 25,
    yearlyPrice: 25,
    note: "Billed annually",
    borderColor: "border-slate-200",
    badgeColor: "bg-slate-800 text-white",
    checkColor: "text-slate-300",
    highlightCheck: "text-emerald-500",
    cta: "Let's talk",
    inheritLabel: "All Team features, plus:",
    support: ["Concierge setup", "Assigned account rep", "Two-hour email support SLA"],
    addons: ["Locations", "Insights", "Tasks", "Silent app"],
    highlight: [
      "HIPAA compliance",
      "SOC-2 Type II compliance",
      "Single sign-on",
      "Enterprise deployment",
    ],
    features: [
      "Higher limits on public API",
      "Pay by bank debit (ACH)",
      "Account provisioning",
      "Concierge setup",
    ],
  },
]

const FREE_FEATURES = [
  "Time tracking",
  "Timesheets",
  "Activity levels",
  "Clients & Invoices",
  "Limited screenshots",
  "Limited reports",
  "Limited payments",
  "Limited support SLA",
]

const ADDONS: Addon[] = [
  {
    id: 1,
    name: "Insights",
    icon: (
      <svg viewBox="0 0 32 32" className="w-8 h-8" fill="none">
        <path d="M8 24l6-8 4 4 6-10" stroke="#3b82f6" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="8" cy="24" r="2" fill="#3b82f6" />
        <circle cx="14" cy="16" r="2" fill="#3b82f6" />
        <circle cx="18" cy="20" r="2" fill="#3b82f6" />
        <circle cx="24" cy="10" r="2" fill="#3b82f6" />
      </svg>
    ),
    pricePerSeat: 2.5,
    features: [
      "Unusual activity detection",
      "Unproductive apps & URLs",
      "Team leaderboard",
      "Smart notifications",
      "Focus & meeting time",
      "Core, non-core and unproductive work",
    ],
  },
  {
    id: 2,
    name: "Silent app",
    icon: (
      <svg viewBox="0 0 32 32" className="w-8 h-8" fill="none">
        <rect x="6" y="10" width="20" height="14" rx="3" stroke="#3b82f6" strokeWidth="2" />
        <path d="M11 10V8a5 5 0 0110 0v2" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round" />
        <circle cx="16" cy="17" r="2" fill="#3b82f6" />
      </svg>
    ),
    pricePerSeat: 2.5,
    features: [
      "Track time and activity in the background on company-owned devices",
      "Auto start/stop time tracking policies",
    ],
  },
  {
    id: 3,
    name: "Tasks",
    icon: (
      <svg viewBox="0 0 32 32" className="w-8 h-8" fill="none">
        <path d="M8 10h16M8 16h10M8 22h12" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="24" cy="22" r="4" fill="#10b981" />
        <path d="M22 22l1.5 1.5L26 20" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
    pricePerSeat: 2.5,
    features: [
      "Kanban view",
      "Timeline view",
      "Task comments",
      "Start / Due dates",
      "Labels and attachments",
    ],
  },
  {
    id: 4,
    name: "More screenshots",
    icon: (
      <svg viewBox="0 0 32 32" className="w-8 h-8" fill="none">
        <rect x="4" y="8" width="24" height="18" rx="3" stroke="#3b82f6" strokeWidth="2" />
        <circle cx="16" cy="17" r="4" stroke="#3b82f6" strokeWidth="2" />
        <path d="M12 8l2-3h4l2 3" stroke="#3b82f6" strokeWidth="2" strokeLinejoin="round" />
      </svg>
    ),
    pricePerSeat: 2.5,
    features: [
      "Allow up to 10 screenshots every 10 minutes for team members",
      "Includes all secondary monitors in use",
    ],
  },
  {
    id: 5,
    name: "Data retention",
    icon: (
      <svg viewBox="0 0 32 32" className="w-8 h-8" fill="none">
        <ellipse cx="16" cy="10" rx="10" ry="4" stroke="#3b82f6" strokeWidth="2" />
        <path d="M6 10v12c0 2.2 4.5 4 10 4s10-1.8 10-4V10" stroke="#3b82f6" strokeWidth="2" />
        <path d="M6 16c0 2.2 4.5 4 10 4s10-1.8 10-4" stroke="#3b82f6" strokeWidth="2" />
      </svg>
    ),
    pricePerSeat: 1.67,
    features: [
      "Data retention extended to 6 years",
      "Time & activity data",
      "Calendar & limits",
      "Finances",
    ],
  },
  {
    id: 6,
    name: "Locations",
    icon: (
      <svg viewBox="0 0 32 32" className="w-8 h-8" fill="none">
        <path d="M16 4C11.6 4 8 7.6 8 12c0 6 8 16 8 16s8-10 8-16c0-4.4-3.6-8-8-8z" stroke="#3b82f6" strokeWidth="2" />
        <circle cx="16" cy="12" r="3" stroke="#3b82f6" strokeWidth="2" />
      </svg>
    ),
    pricePerSeat: 3.33,
    features: [
      "Location tracking on mobile",
      "Job sites with geofences",
      "Work orders",
      "Jobs",
    ],
  },
]

// Inline small SVG icons for addon badges inside plan cards (w-4 h-4 — smaller than text)
const ADDON_SMALL_ICONS: Record<string, React.ReactNode> = {
  Insights: (
    <svg viewBox="0 0 32 32" className="w-4 h-4 shrink-0" fill="none">
      <path d="M8 24l6-8 4 4 6-10" stroke="#3b82f6" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="8" cy="24" r="2" fill="#3b82f6" />
      <circle cx="14" cy="16" r="2" fill="#3b82f6" />
      <circle cx="18" cy="20" r="2" fill="#3b82f6" />
      <circle cx="24" cy="10" r="2" fill="#3b82f6" />
    </svg>
  ),
  "Silent app": (
    <svg viewBox="0 0 32 32" className="w-4 h-4 shrink-0" fill="none">
      <rect x="6" y="10" width="20" height="14" rx="3" stroke="#3b82f6" strokeWidth="2" />
      <path d="M11 10V8a5 5 0 0110 0v2" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round" />
      <circle cx="16" cy="17" r="2" fill="#3b82f6" />
    </svg>
  ),
  Tasks: (
    <svg viewBox="0 0 32 32" className="w-4 h-4 shrink-0" fill="none">
      <path d="M8 10h16M8 16h10M8 22h12" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="24" cy="22" r="4" fill="#10b981" />
      <path d="M22 22l1.5 1.5L26 20" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Locations: (
    <svg viewBox="0 0 32 32" className="w-4 h-4 shrink-0" fill="none">
      <path d="M16 4C11.6 4 8 7.6 8 12c0 6 8 16 8 16s8-10 8-16c0-4.4-3.6-8-8-8z" stroke="#3b82f6" strokeWidth="2" />
      <circle cx="16" cy="12" r="3" stroke="#3b82f6" strokeWidth="2" />
    </svg>
  ),
}

const CYCLE_OPTIONS: { k: Cycle; label: string; badge?: string }[] = [
  { k: "monthly",   label: "Monthly" },
  { k: "quarterly", label: "Quarterly", badge: "Save 15%" },
  { k: "yearly",    label: "Yearly",    badge: "Save 30%" },
]

// ─── Cycle Toggle ──────────────────────────────────────────────────────────────

function CycleToggle() {
  const { cycle, setCycle } = useContext(CycleContext)
  const btnRefs = useRef<(HTMLButtonElement | null)[]>([])
  const yearlyBtnRef = useRef<HTMLButtonElement | null>(null)
  const [pillStyle, setPillStyle] = useState<React.CSSProperties>({})

  useEffect(() => {
    const idx = CYCLE_OPTIONS.findIndex(o => o.k === cycle)
    const btn = btnRefs.current[idx]
    if (btn) setPillStyle({ width: btn.offsetWidth, transform: `translateX(${btn.offsetLeft}px)` })
  }, [cycle])

  const handleChange = (c: Cycle) => {
    if (c === cycle) return
    setCycle(c)
    if (c === "yearly" && yearlyBtnRef.current) {
      const rect = yearlyBtnRef.current.getBoundingClientRect()
      confetti({
        particleCount: 70,
        spread: 70,
        origin: {
          x: (rect.left + rect.width / 2) / window.innerWidth,
          y: (rect.top + rect.height / 2) / window.innerHeight,
        },
        colors: ["#3b82f6", "#10b981", "#f59e0b"],
        ticks: 250,
        gravity: 1.2,
        decay: 0.94,
        startVelocity: 28,
      })
    }
  }

  return (
    <div className="flex justify-center mb-10">
      <div className="relative flex w-fit items-center rounded-full bg-slate-100 p-1">
        <motion.div
          className="absolute left-0 top-0 h-full rounded-full bg-blue-500 p-1"
          style={pillStyle}
          transition={{ type: "spring", stiffness: 500, damping: 38 }}
        />
        {CYCLE_OPTIONS.map((opt, i) => (
          <button
            key={opt.k}
            ref={el => {
              btnRefs.current[i] = el
              if (opt.k === "yearly") yearlyBtnRef.current = el
            }}
            onClick={() => handleChange(opt.k)}
            className={cn(
              "relative z-10 flex items-center gap-2 rounded-full px-5 py-2 text-sm font-medium transition-colors whitespace-nowrap",
              cycle === opt.k ? "text-white" : "text-slate-500 hover:text-slate-700"
            )}
          >
            {opt.label}
            {opt.badge && (
              <span className={cn(
                "hidden sm:inline text-[10px] font-bold px-1.5 py-0.5 rounded-full transition-colors",
                cycle === opt.k ? "bg-white/20 text-white" : "bg-emerald-100 text-emerald-600"
              )}>
                {opt.badge}
              </span>
            )}
          </button>
        ))}
      </div>
    </div>
  )
}

// ─── Addon Badge (inside plan card) ───────────────────────────────────────────

function AddonBadge({ name }: { name: string }) {
  return (
    <div className="flex items-center justify-between py-1.5 px-2">
      <div className="flex items-center gap-2">
        {/* icon is w-4 h-4 — intentionally smaller than the text (text-sm = 14px) */}
        {ADDON_SMALL_ICONS[name]}
        <span className="text-sm font-semibold text-slate-700">{name}</span>
      </div>
      <Info className="w-4 h-4 text-slate-400 shrink-0" />
    </div>
  )
}

// ─── Plan Card ────────────────────────────────────────────────────────────────

function PlanCard({ plan, index }: { plan: Plan; index: number }) {
  const { cycle } = useContext(CycleContext)

  const price =
    cycle === "monthly"   ? plan.monthlyPrice   :
    cycle === "quarterly" ? plan.quarterlyPrice :
    plan.yearlyPrice

  const perLabel =
    cycle === "monthly"   ? "per seat / mo" :
    cycle === "quarterly" ? "per seat / mo, billed quarterly" :
    "per seat / mo, billed yearly"

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.08, type: "spring", stiffness: 140, damping: 20 }}
      className={cn(
        "relative flex flex-col rounded-2xl border-2 bg-white p-7 transition-shadow hover:shadow-lg",
        plan.borderColor,
        plan.isPopular && "shadow-blue-100 shadow-xl"
      )}
    >
      {/* Popular badge — centered pill above card (from reference) */}
      {plan.isPopular && (
        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2">
          <div className="bg-blue-500 py-1.5 px-4 rounded-full flex items-center gap-1.5 shadow-sm">
            <Star className="w-3.5 h-3.5 text-white fill-white shrink-0" />
            <span className="text-white text-xs font-semibold whitespace-nowrap">Most Popular</span>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex items-center gap-3 mb-3">
        <span className={cn("w-10 h-10 rounded-full flex items-center justify-center shrink-0", plan.badgeColor)}>
          {plan.icon}
        </span>
        <h3 className="text-base font-bold text-slate-800">{plan.name}</h3>
      </div>

      <p className="text-sm text-slate-500 mb-4 leading-relaxed">{plan.description}</p>

      {/* Price */}
      <div className="mb-1">
        <span className="text-4xl font-black text-slate-900 tracking-tight">
          <NumberFlow
            value={price}
            format={{ style: "currency", currency: "USD", minimumFractionDigits: 2 }}
          />
        </span>
        <p className="text-[11px] text-slate-400 mt-0.5">{perLabel}</p>
        <p className="text-[11px] text-slate-400">{plan.note}</p>
      </div>

      {/* CTA */}
      <button
        className={cn(
          "w-full py-2.5 rounded-xl text-sm font-bold transition-all mt-5 mb-5",
          plan.isPopular
            ? "bg-blue-500 hover:bg-blue-600 text-white shadow-sm shadow-blue-200"
            : "border border-slate-200 text-slate-700 hover:bg-slate-50"
        )}
      >
        {plan.cta}
      </button>

      {plan.inheritLabel && (
        <p className="text-xs font-semibold text-slate-700 mb-2">{plan.inheritLabel}</p>
      )}

      {/* Included add-ons */}
      {plan.addons && plan.addons.length > 0 && (
        <div className="bg-slate-50 rounded-xl mb-4 px-2 py-1">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-2 pt-2 pb-1">Included Add-ons</p>
          {plan.addons.map(a => <AddonBadge key={a} name={a} />)}
        </div>
      )}

      {/* Highlighted top features */}
      <ul className="space-y-2 mb-2">
        {plan.highlight.map(f => (
          <li key={f} className="flex items-start gap-2.5 text-sm font-semibold text-slate-800">
            <Check className={cn("w-4 h-4 shrink-0 mt-0.5", plan.highlightCheck)} />
            {f}
          </li>
        ))}
      </ul>

      {/* Remaining features — dimmed, flex-1 so support pins to bottom */}
      <ul className="space-y-2 flex-1">
        {plan.features.map(f => (
          <li key={f} className="flex items-start gap-2.5 text-sm text-slate-400">
            <Check className={cn("w-4 h-4 shrink-0 mt-0.5", plan.checkColor)} />
            {f}
          </li>
        ))}
      </ul>

      {/* Support */}
      <div className="border-t border-slate-100 mt-5 pt-4">
        <p className="text-xs font-semibold text-slate-700 mb-1.5">Support</p>
        {plan.support.map(s => (
          <p key={s} className="text-sm text-slate-600">{s}</p>
        ))}
      </div>
    </motion.div>
  )
}

// ─── Free Plan ────────────────────────────────────────────────────────────────

function FreePlan() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: 0.4, type: "spring", stiffness: 140, damping: 20 }}
      className="rounded-2xl border border-slate-200 bg-white p-6 mt-6"
    >
      <div className="flex flex-col md:flex-row md:items-center gap-6">
        <div className="md:w-44 shrink-0">
          <h3 className="text-xl font-bold text-slate-800 mb-1">Free</h3>
          <span className="text-3xl font-black text-slate-900">$0</span>
          <p className="text-xs text-slate-400 mt-0.5">For one seat only</p>
        </div>

        <div className="flex-1 grid grid-cols-2 sm:grid-cols-4 gap-x-6 gap-y-1.5">
          {FREE_FEATURES.map(f => (
            <p key={f} className="text-sm text-slate-600">{f}</p>
          ))}
        </div>

        <div className="shrink-0">
          <button disabled className="px-8 py-2.5 rounded-xl text-sm font-bold bg-blue-200 text-blue-300 cursor-not-allowed">
            Unavailable
          </button>
        </div>
      </div>
    </motion.div>
  )
}

// ─── Addon Card ───────────────────────────────────────────────────────────────

function AddonCard({ addon }: { addon: Addon }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, type: "spring", stiffness: 140, damping: 20 }}
      className="relative rounded-2xl border border-slate-200 bg-white p-6 flex flex-col"
    >
      <span className="absolute top-4 right-4 w-7 h-7 rounded-full border border-slate-200 flex items-center justify-center text-xs font-bold text-slate-400">
        {addon.id}
      </span>
      <div className="flex items-center gap-3 mb-3">
        {addon.icon}
        <h4 className="text-base font-bold text-slate-800">{addon.name}</h4>
      </div>
      <p className="text-sm text-slate-500 mb-4">Starts at ${addon.pricePerSeat.toFixed(2)} per seat / month</p>
      <ul className="space-y-2 flex-1">
        {addon.features.map(f => (
          <li key={f} className="flex items-start gap-2 text-sm text-slate-600">
            <Check className="w-4 h-4 shrink-0 mt-0.5 text-blue-500" />
            {f}
          </li>
        ))}
      </ul>
    </motion.div>
  )
}

// ─── Addons Section ───────────────────────────────────────────────────────────

function AddonsSection() {
  return (
    <div className="mt-14">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-slate-800 mb-2">Optional add-ons</h2>
        <p className="text-sm text-slate-500 max-w-xl mx-auto">
          Choose your plan above, and then select the add-ons that are right for you.{" "}
          Features marked with <strong>numbers</strong> can be added via add-ons with the{" "}
          <strong>corresponding numbers</strong> below.
        </p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {ADDONS.map(a => <AddonCard key={a.id} addon={a} />)}
      </div>
    </div>
  )
}

// ─── Main Export ──────────────────────────────────────────────────────────────

export function SubscriptionPlans({ onNavigate }: { onNavigate?: (id: string) => void }) {
  const [cycle, setCycle] = useState<Cycle>("monthly")

  return (
    <CycleContext.Provider value={{ cycle, setCycle }}>
      <div className="space-y-2">
        <div className="mb-8">
          <h2 className="text-xl font-bold text-slate-800 mb-1">Subscription Plans</h2>
          <p className="text-sm text-slate-500">Choose the right plan for your team. Switch or cancel anytime.</p>
        </div>

        <CycleToggle />

        {/* pt-4 on the grid gives room for the popular pill that overflows above */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 items-stretch pt-4">
          {PLANS.map((plan, i) => (
            <PlanCard key={plan.name} plan={plan} index={i} />
          ))}
        </div>

        <FreePlan />

        <div className="flex justify-center pt-4">
          <button className="px-8 py-2.5 rounded-full border border-blue-400 text-blue-500 text-sm font-medium hover:bg-blue-50 transition-colors flex items-center gap-2">
            Show full plan comparison
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
            </svg>
          </button>
        </div>

        <AddonsSection />

        <p className="text-center text-xs text-slate-400 pt-4">
          All plans include a 14-day free trial. No credit card required to start.
        </p>
      </div>
    </CycleContext.Provider>
  )
}

export default SubscriptionPlans
