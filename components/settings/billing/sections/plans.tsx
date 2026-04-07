// components/settings/billing/sections/plans.tsx
"use client"

import { useState, useRef, useEffect, createContext, useContext } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Check, Info } from "lucide-react"
import NumberFlow from "@number-flow/react"
import confetti from "canvas-confetti"
import { cn } from "@/lib/utils"
import { CYCLE_OPTIONS } from "@/constants/settings/billing/plans"
import { PLANS, ADDONS } from "@/constants/settings/billing/plans-data"
import type { Addon } from "@/constants/settings/billing/plans-data"

type Cycle = "monthly" | "quarterly" | "yearly"

const CycleContext = createContext<{ cycle: Cycle; setCycle: (c: Cycle) => void }>({
  cycle: "monthly",
  setCycle: () => {},
})

const ADDON_MAP = Object.fromEntries(ADDONS.map(a => [a.name, a])) as Record<string, Addon>

function AddonTooltip({ text }: { text: string }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="relative flex items-center">
      <button
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        className="text-slate-400 hover:text-slate-600 transition-colors"
      >
        <Info className="w-4 h-4" />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.15 }}
            className="absolute bottom-full right-0 mb-2 w-64 bg-blue-500 text-white text-sm font-semibold rounded-xl p-4 shadow-lg z-50 whitespace-pre-line"
          >
            {text}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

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
        origin: { x: (rect.left + rect.width / 2) / window.innerWidth, y: (rect.top + rect.height / 2) / window.innerHeight },
        colors: ["#3b82f6", "#10b981", "#f59e0b"],
        disableForReducedMotion: true,
      })
    }
  }

  return (
    <div className="flex justify-center mb-8">
      <div className="relative inline-flex items-center bg-slate-100 rounded-full p-1">
        <motion.div
          className="absolute h-[calc(100%-0.5rem)] top-[0.25rem] left-1 bg-white rounded-full shadow-sm"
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
              cycle === opt.k ? "text-slate-800" : "text-slate-500 hover:text-slate-700"
            )}
          >
            {opt.label}
            {opt.badge && (
              <span className={cn(
                "hidden sm:inline text-[10px] font-bold px-1.5 py-0.5 rounded-full transition-colors",
                cycle === opt.k ? "bg-emerald-100 text-emerald-700" : "bg-emerald-100 text-emerald-600"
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

function PlanCard({ plan, index }: { plan: (typeof PLANS)[number]; index: number }) {
  const { cycle } = useContext(CycleContext)
  const price = cycle === "monthly" ? plan.monthlyPrice : cycle === "quarterly" ? plan.quarterlyPrice : plan.yearlyPrice

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08, duration: 0.4 }}
      className={cn("relative bg-white rounded-2xl border-2 p-6 flex flex-col transition-all hover:shadow-lg", plan.borderColor)}
    >
      {plan.isPopular && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 bg-blue-500 text-white text-xs font-bold rounded-full whitespace-nowrap">
          MOST POPULAR
        </div>
      )}

      <h3 className="text-xl font-semibold text-slate-800 mb-5">{plan.name}</h3>

      <div className="mb-5">
        <div className="flex items-baseline gap-1">
          <span className="text-4xl font-bold text-slate-800">$<NumberFlow value={price} /></span>
          <span className="text-sm text-slate-500 ml-1">/ seat / mo</span>
        </div>
        <p className="text-xs text-slate-400 mt-1">{plan.note}</p>
      </div>

      <button className="w-full py-2.5 rounded-xl font-semibold text-sm bg-blue-500 hover:bg-blue-600 text-white transition-colors mb-6">
        {plan.cta}
      </button>

      <div className="flex-1 space-y-1">
        <p className="text-sm font-semibold text-slate-700 mb-3">{plan.includesLabel}</p>

        {plan.addons.length > 0 && (
          <div className="bg-blue-50 rounded-xl p-3 mb-4">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Included Add-ons</p>
            <div className="space-y-2">
              {plan.addons.map(name => {
                const addon = ADDON_MAP[name]
                if (!addon) return null
                return (
                  <div key={name} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {addon.smallIcon}
                      <span className="text-sm font-semibold text-slate-700">{name}</span>
                    </div>
                    <AddonTooltip text={addon.tooltip} />
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {plan.highlight.map((item, i) => (
          <div key={i} className="flex items-start gap-2.5 py-0.5">
            <Check className="w-4 h-4 mt-0.5 shrink-0 text-emerald-500" />
            <span className="text-sm text-slate-700">{item}</span>
          </div>
        ))}
      </div>
    </motion.div>
  )
}

function AddonsSection() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-800 mb-1">Add-ons</h2>
        <p className="text-slate-500 text-sm">Enhance your plan with powerful add-ons</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {ADDONS.map((addon, i) => (
          <motion.div
            key={addon.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="bg-white rounded-xl border border-slate-200 p-6 hover:shadow-lg transition-shadow flex flex-col"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-slate-100 rounded-lg shrink-0">{addon.icon}</div>
              <div>
                <h3 className="font-semibold text-slate-800">{addon.name}</h3>
                <p className="text-sm text-slate-500">${addon.pricePerSeat} per seat / month</p>
              </div>
            </div>
            <div className="space-y-2 flex-1">
              {addon.features.map((feature, i) => (
                <div key={i} className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                  <span className="text-sm text-slate-600">{feature}</span>
                </div>
              ))}
            </div>
            <button className="w-full mt-5 py-2 bg-slate-100 hover:bg-slate-200 rounded-lg text-sm font-medium text-slate-700 transition-colors">
              Add to plan
            </button>
          </motion.div>
        ))}
      </div>
    </div>
  )
}

export function SubscriptionPlans() {
  const [cycle, setCycle] = useState<Cycle>("monthly")
  return (
    <CycleContext.Provider value={{ cycle, setCycle }}>
      <CycleToggle />
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 items-stretch">
        {PLANS.map((plan, i) => <PlanCard key={plan.name} plan={plan} index={i} />)}
      </div>
      <div className="mt-12"><AddonsSection /></div>
      <p className="text-center text-sm text-slate-400 mt-8">
        All plans include a 14-day free trial. No credit card required to start.
      </p>
    </CycleContext.Provider>
  )
}
