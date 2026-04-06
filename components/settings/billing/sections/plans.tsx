"use client"

import { useState, useRef, useEffect, createContext, useContext } from "react"
import { motion } from "framer-motion"
import { Check, Star, Zap, Building2, TrendingUp, Info } from "lucide-react"
import NumberFlow from "@number-flow/react"
import confetti from "canvas-confetti"
import { cn } from "@/lib/utils"
import { FREE_FEATURES, CYCLE_OPTIONS } from "@/constants/settings/billing/plans"
import { PLANS, ADDONS, ADDON_SMALL_ICONS } from "@/constants/settings/billing/plans-data"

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
  highlight: string[]
  features?: string[]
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
        particleCount: 60,
        spread: 70,
        origin: { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 },
        colors: ["#3b82f6", "#10b981", "#f59e0b"],
        disableForReducedMotion: true,
      })
    }
  }

  return (
    <div className="relative inline-flex items-center bg-slate-100 rounded-full p-1">
      <motion.div
        className="absolute h-[calc(100%-0.5rem)] top-[0.125rem] left-1 bg-white rounded-full shadow-sm"
        style={pillStyle}
        transition={{ type: "spring", stiffness: 500, damping: 38 }}
      />
      {CYCLE_OPTIONS.map((opt, i) => (
        <button
          key={opt.k}
          ref={el => {
            if (el) btnRefs.current[i] = el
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
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08, duration: 0.4 }}
      className={cn(
        "relative bg-white rounded-2xl border-2 p-7 transition-all hover:shadow-lg",
        plan.borderColor
      )}
    >
      {plan.isPopular && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 bg-gradient-to-r from-blue-500 to-blue-600 text-white text-xs font-bold rounded-full">
          MOST POPULAR
        </div>
      )}
      <div className="flex items-start justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className={cn("p-2 rounded-xl", plan.badgeColor)}>
            {plan.icon}
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-800">{plan.name}</h3>
            <p className="text-sm text-slate-500 mt-0.5">{plan.description}</p>
          </div>
        </div>
        <div className="text-right">
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-bold text-slate-800">
              <NumberFlow value={price} />$
            </span>
            <span className="text-sm text-slate-500">{perLabel}</span>
          </div>
          <p className="text-xs text-slate-400 mt-1">{plan.note}</p>
        </div>
      </div>

      <div className="space-y-3 mb-6">
        {plan.highlight.map((item, i) => (
          <div key={i} className="flex items-start gap-3">
            <Check className={cn("w-5 h-5 mt-0.5 shrink-0", plan.highlightCheck)} />
            <span className="text-sm text-slate-700">{item}</span>
          </div>
        ))}
        {plan.features?.map((item, i) => (
          <div key={i} className="flex items-start gap-3">
            <Check className={cn("w-5 h-5 mt-0.5 shrink-0", plan.checkColor)} />
            <span className="text-sm text-slate-500">{item}</span>
          </div>
        ))}
      </div>

      <button className={cn(
        "w-full py-3 rounded-xl font-semibold transition-colors",
        plan.isPopular ? "bg-blue-500 hover:bg-blue-600 text-white" : "bg-slate-100 hover:bg-slate-200 text-slate-700"
      )}>
        {plan.cta}
      </button>
    </motion.div>
  )
}

// ─── Addons Section ───────────────────────────────────────────────────────────

function AddonsSection() {
  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-slate-800 mb-2">Add-ons</h2>
        <p className="text-slate-500">Enhance your plan with powerful add-ons</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {ADDONS.map((addon, i) => (
          <motion.div
            key={addon.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="bg-white rounded-xl border border-slate-200 p-6 hover:shadow-lg transition-shadow"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-slate-100 rounded-lg">
                {addon.icon}
              </div>
              <div>
                <h3 className="font-semibold text-slate-800">{addon.name}</h3>
                <p className="text-sm text-slate-500">${addon.pricePerSeat} per seat / month</p>
              </div>
            </div>
            <div className="space-y-2">
              {addon.features.map((feature, i) => (
                <div key={i} className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                  <span className="text-sm text-slate-600">{feature}</span>
                </div>
              ))}
            </div>
            <button className="w-full mt-4 py-2 bg-slate-100 hover:bg-slate-200 rounded-lg text-sm font-medium text-slate-700 transition-colors">
              Add to plan
            </button>
          </motion.div>
        ))}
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

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 items-stretch pt-4">
          {PLANS.map((plan, i) => (
            <PlanCard key={plan.name} plan={plan} index={i} />
          ))}
        </div>

        <div className="mt-12">
          <AddonsSection />
        </div>

        <p className="text-center text-sm text-slate-400 mt-8">
          All plans include a 14-day free trial. No credit card required to start.
        </p>
      </div>
    </CycleContext.Provider>
  )
}
