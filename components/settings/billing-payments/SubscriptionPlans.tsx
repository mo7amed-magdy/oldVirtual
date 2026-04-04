"use client"

import { useState, useRef, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Check, Star, Zap, Shield, Building2 } from "lucide-react"
import { cn } from "@/lib/utils"

// ─── Types ────────────────────────────────────────────────────────────────────

type Cycle = "monthly" | "quarterly" | "yearly"

interface Plan {
  name: string
  description: string
  icon: React.ReactNode
  monthlyPrice: number
  quarterlyPrice: number
  yearlyPrice: number
  features: string[]
  isPopular?: boolean
  cta: string
  accentColor: string
  badgeColor: string
}

// ─── Data ─────────────────────────────────────────────────────────────────────

const PLANS: Plan[] = [
  {
    name: "Starter",
    description: "Perfect for small teams getting started with time tracking.",
    icon: <Zap className="w-5 h-5" />,
    monthlyPrice: 7,
    quarterlyPrice: 6,
    yearlyPrice: 5,
    accentColor: "border-slate-200",
    badgeColor: "bg-slate-100 text-slate-600",
    cta: "Get started",
    features: [
      "Up to 5 members",
      "Time tracking & timesheets",
      "Basic reports",
      "Mobile apps (iOS & Android)",
      "24/7 email support",
    ],
  },
  {
    name: "Team",
    description: "For growing teams who need deeper visibility and controls.",
    icon: <Star className="w-5 h-5 fill-current" />,
    monthlyPrice: 14,
    quarterlyPrice: 12,
    yearlyPrice: 10,
    accentColor: "border-blue-500",
    badgeColor: "bg-blue-500 text-white",
    isPopular: true,
    cta: "Upgrade to Team",
    features: [
      "Unlimited members",
      "Screenshots & activity levels",
      "App & URL tracking",
      "Payroll & invoicing",
      "Project budgets",
      "Priority support",
    ],
  },
  {
    name: "Enterprise",
    description: "Advanced controls and compliance for large organizations.",
    icon: <Building2 className="w-5 h-5" />,
    monthlyPrice: 25,
    quarterlyPrice: 22,
    yearlyPrice: 18,
    accentColor: "border-slate-200",
    badgeColor: "bg-slate-800 text-white",
    cta: "Contact sales",
    features: [
      "Everything in Team",
      "SSO / SAML authentication",
      "Custom data retention",
      "Dedicated account manager",
      "SLA guarantee",
      "Custom integrations",
      "On-premise option",
    ],
  },
]

const CYCLE_OPTIONS: { k: Cycle; label: string; badge?: string }[] = [
  { k: "monthly",   label: "Monthly"   },
  { k: "quarterly", label: "Quarterly", badge: "Save 15%" },
  { k: "yearly",    label: "Yearly",    badge: "Save 30%" },
]

// ─── Cycle Toggle ─────────────────────────────────────────────────────────────

function CycleToggle({ cycle, onChange }: { cycle: Cycle; onChange: (c: Cycle) => void }) {
  const btnRefs = useRef<(HTMLButtonElement | null)[]>([])
  const [pillStyle, setPillStyle] = useState<React.CSSProperties>({})

  useEffect(() => {
    const idx = CYCLE_OPTIONS.findIndex(o => o.k === cycle)
    const btn = btnRefs.current[idx]
    if (btn) {
      setPillStyle({ width: btn.offsetWidth, transform: `translateX(${btn.offsetLeft}px)` })
    }
  }, [cycle])

  return (
    <div className="flex justify-center mb-10">
      <div className="relative flex w-fit items-center rounded-full bg-slate-100 p-1 gap-0">
        {/* sliding pill */}
        <motion.div
          className="absolute left-0 top-0 h-full rounded-full bg-blue-500 p-1"
          style={pillStyle}
          transition={{ type: "spring", stiffness: 500, damping: 38 }}
        />

        {CYCLE_OPTIONS.map((opt, i) => (
          <button
            key={opt.k}
            ref={el => { btnRefs.current[i] = el }}
            onClick={() => onChange(opt.k)}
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

// ─── Plan Card ────────────────────────────────────────────────────────────────

function PlanCard({ plan, cycle, index }: { plan: Plan; cycle: Cycle; index: number }) {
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
        plan.accentColor,
        plan.isPopular && "shadow-blue-100 shadow-xl"
      )}
    >
      {/* Popular badge */}
      {plan.isPopular && (
        <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
          <span className="flex items-center gap-1.5 bg-blue-500 text-white text-xs font-bold px-4 py-1.5 rounded-full shadow-sm">
            <Star className="w-3 h-3 fill-white" /> Most Popular
          </span>
        </div>
      )}

      {/* Header */}
      <div className="flex items-center gap-3 mb-3">
        <span className={cn("w-9 h-9 rounded-xl flex items-center justify-center text-sm font-bold", plan.badgeColor)}>
          {plan.icon}
        </span>
        <div>
          <h3 className="text-base font-bold text-slate-800">{plan.name}</h3>
        </div>
      </div>

      <p className="text-xs text-slate-500 mb-5 leading-relaxed">{plan.description}</p>

      {/* Price */}
      <div className="mb-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${plan.name}-${cycle}`}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.18 }}
            className="flex items-end gap-1.5"
          >
            <span className="text-4xl font-black text-slate-900 tracking-tight">${price}</span>
          </motion.div>
        </AnimatePresence>
        <p className="text-[11px] text-slate-400 mt-1">{perLabel}</p>
      </div>

      {/* CTA */}
      <button
        className={cn(
          "w-full py-2.5 rounded-xl text-sm font-bold transition-all mb-6",
          plan.isPopular
            ? "bg-blue-500 hover:bg-blue-600 text-white shadow-sm shadow-blue-200"
            : "border border-slate-200 text-slate-700 hover:bg-slate-50"
        )}
      >
        {plan.cta}
      </button>

      {/* Divider */}
      <div className="border-t border-slate-100 mb-5" />

      {/* Features */}
      <ul className="space-y-2.5 flex-1">
        {plan.features.map(f => (
          <li key={f} className="flex items-start gap-2.5 text-sm text-slate-600">
            <Check className={cn("w-4 h-4 shrink-0 mt-0.5", plan.isPopular ? "text-blue-500" : "text-emerald-500")} />
            {f}
          </li>
        ))}
      </ul>
    </motion.div>
  )
}

// ─── Main Export ──────────────────────────────────────────────────────────────

export function SubscriptionPlans({ onNavigate }: { onNavigate?: (id: string) => void }) {
  const [cycle, setCycle] = useState<Cycle>("monthly")

  return (
    <div className="space-y-2">
      {/* Header */}
      <div className="mb-8">
        <h2 className="text-xl font-bold text-slate-800 mb-1">Subscription Plans</h2>
        <p className="text-sm text-slate-500">Choose the right plan for your team. Switch or cancel anytime.</p>
      </div>

      {/* Billing cycle toggle */}
      <CycleToggle cycle={cycle} onChange={setCycle} />

      {/* Plan cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
        {PLANS.map((plan, i) => (
          <PlanCard key={plan.name} plan={plan} cycle={cycle} index={i} />
        ))}
      </div>

      {/* Footer note */}
      <p className="text-center text-xs text-slate-400 pt-4">
        All plans include a 14-day free trial. No credit card required to start.
      </p>
    </div>
  )
}

export default SubscriptionPlans
