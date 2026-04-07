// components/settings/billing/sections/plans.tsx
"use client"

import { useState, useRef, useEffect, createContext, useContext } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Check, X, ChevronDown, Info } from "lucide-react"
import NumberFlow from "@number-flow/react"
import confetti from "canvas-confetti"
import { cn } from "@/lib/utils"
import { CYCLE_OPTIONS, FREE_FEATURES } from "@/constants/settings/billing/plans"
import { PLANS, ADDONS } from "@/constants/settings/billing/plans-data"
import type { Addon } from "@/constants/settings/billing/plans-data"

type Cycle = "monthly" | "quarterly" | "yearly"

const CycleContext = createContext<{ cycle: Cycle; setCycle: (c: Cycle) => void }>({
  cycle: "monthly",
  setCycle: () => {},
})

const ADDON_MAP = Object.fromEntries(ADDONS.map(a => [a.name, a])) as Record<string, Addon>

const COMPARISON_ROWS: { label: string; free: boolean | string; starter: boolean | string; grow: boolean | string; team: boolean | string; enterprise: boolean | string }[] = [
  { label: "Time tracking",              free: true,  starter: true,        grow: true,        team: true,        enterprise: true },
  { label: "Timesheets",                 free: true,  starter: true,        grow: true,        team: true,        enterprise: true },
  { label: "Activity levels",            free: true,  starter: true,        grow: true,        team: true,        enterprise: true },
  { label: "Clients & Invoices",         free: true,  starter: true,        grow: true,        team: true,        enterprise: true },
  { label: "Screenshots",               free: "Limited", starter: "Limited", grow: "Limited",  team: "Unlimited", enterprise: "Unlimited" },
  { label: "App & URL tracking",        free: "Limited", starter: "Limited", grow: "Limited",  team: "Unlimited", enterprise: "Unlimited" },
  { label: "Reports",                   free: "Limited", starter: "Limited", grow: true,        team: "Custom",    enterprise: "Custom" },
  { label: "Payments",                  free: "Limited", starter: "Limited", grow: true,        team: true,        enterprise: true },
  { label: "Integrations",             free: false, starter: false,       grow: "1",         team: "Unlimited", enterprise: "Unlimited" },
  { label: "Idle timeout",             free: false, starter: false,       grow: true,        team: true,        enterprise: true },
  { label: "Project budgets",          free: false, starter: false,       grow: true,        team: true,        enterprise: true },
  { label: "Scheduling & attendance",  free: false, starter: false,       grow: false,       team: true,        enterprise: true },
  { label: "HIPAA compliance",         free: false, starter: false,       grow: false,       team: false,       enterprise: true },
  { label: "SOC-2 Type II",            free: false, starter: false,       grow: false,       team: false,       enterprise: true },
  { label: "Single sign-on",           free: false, starter: false,       grow: false,       team: false,       enterprise: true },
  { label: "Tasks add-on",             free: false, starter: false,       grow: "Included",  team: "Included",  enterprise: "Included" },
  { label: "Insights add-on",          free: false, starter: false,       grow: false,       team: "Included",  enterprise: "Included" },
  { label: "Locations add-on",         free: false, starter: false,       grow: false,       team: false,       enterprise: "Included" },
  { label: "Silent app add-on",        free: false, starter: false,       grow: false,       team: false,       enterprise: "Included" },
  { label: "Support SLA",             free: "Limited", starter: "2-day",  grow: "1-day",     team: "Same-day",  enterprise: "2-hour" },
]

function CellValue({ val }: { val: boolean | string }) {
  if (val === true)  return <Check className="w-5 h-5 text-emerald-500 mx-auto" />
  if (val === false) return <X className="w-5 h-5 text-slate-200 mx-auto" />
  return <span className="text-xs font-medium text-slate-600">{val}</span>
}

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
  const containerRef = useRef<HTMLDivElement>(null)
  const btnRefs = useRef<(HTMLButtonElement | null)[]>([])
  const yearlyBtnRef = useRef<HTMLButtonElement | null>(null)
  const [pillStyle, setPillStyle] = useState<{ width: number; x: number }>({ width: 0, x: 0 })

  useEffect(() => {
    const idx = CYCLE_OPTIONS.findIndex(o => o.k === cycle)
    const btn = btnRefs.current[idx]
    const container = containerRef.current
    if (btn && container) {
      const btnRect = btn.getBoundingClientRect()
      const containerRect = container.getBoundingClientRect()
      setPillStyle({
        width: btnRect.width,
        x: btnRect.left - containerRect.left,
      })
    }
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
      <div ref={containerRef} className="relative inline-flex items-center bg-slate-100 rounded-full p-1">
        <motion.div
          className="absolute top-1 bottom-1 bg-white rounded-full shadow-sm"
          animate={{ x: pillStyle.x, width: pillStyle.width }}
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

function FreePlanBanner() {
  const mid = Math.ceil(FREE_FEATURES.length / 2)
  const col1 = FREE_FEATURES.slice(0, mid)
  const col2 = FREE_FEATURES.slice(mid)

  return (
    <div className="mt-6 bg-white border border-slate-200 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center gap-6">
      <div className="shrink-0">
        <h3 className="text-2xl font-light text-slate-800">Free</h3>
        <div className="mt-2 flex items-baseline gap-1.5">
          <span className="text-4xl font-bold text-slate-800">$0</span>
          <span className="text-sm text-slate-500">For one seat only</span>
        </div>
      </div>

      <div className="flex-1 grid grid-cols-2 gap-x-8 gap-y-1.5">
        {col1.map((f, i) => (
          <p key={i} className="text-sm text-slate-600">{f}</p>
        ))}
        {col2.map((f, i) => (
          <p key={i} className="text-sm text-slate-600">{f}</p>
        ))}
      </div>

      <button
        disabled
        className="shrink-0 px-8 py-3 rounded-xl font-semibold text-sm bg-blue-200 text-white cursor-not-allowed"
      >
        Unavailable
      </button>
    </div>
  )
}

function ComparisonTable() {
  const [open, setOpen] = useState(false)
  const allPlans = ["Free", "Starter", "Grow", "Team", "Enterprise"]
  const keys = ["free", "starter", "grow", "team", "enterprise"] as const

  return (
    <div className="mt-6">
      <button
        onClick={() => setOpen(v => !v)}
        className="w-full flex items-center justify-center gap-2 py-3 px-6 rounded-full border border-blue-300 text-blue-500 font-semibold text-sm hover:bg-blue-50 transition-colors"
      >
        Show full plan comparison
        <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.2 }}>
          <ChevronDown className="w-4 h-4" />
        </motion.span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="overflow-hidden mt-6"
          >
            <div className="overflow-x-auto rounded-2xl border border-slate-200">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100">
                    <th className="text-left p-4 font-semibold text-slate-700 w-48">Feature</th>
                    {allPlans.map((p, i) => (
                      <th key={p} className="p-4 text-center font-semibold text-slate-700">
                        <div>{p}</div>
                        {i > 0 && (
                          <button className={cn(
                            "mt-2 px-4 py-1.5 rounded-lg text-xs font-semibold border transition-colors",
                            PLANS[i - 1].isPopular
                              ? "bg-blue-500 text-white border-blue-500"
                              : "text-blue-500 border-blue-300 hover:bg-blue-50"
                          )}>
                            {i === 4 ? "Let's talk" : "Choose plan"}
                          </button>
                        )}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {COMPARISON_ROWS.map((row, i) => (
                    <tr key={i} className={cn("border-b border-slate-50 transition-colors hover:bg-slate-50", i % 2 === 0 ? "bg-white" : "bg-slate-50/50")}>
                      <td className="p-4 font-medium text-slate-700">{row.label}</td>
                      {keys.map(k => (
                        <td key={k} className="p-4 text-center">
                          <CellValue val={row[k]} />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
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
      <FreePlanBanner />
      <ComparisonTable />
      <div className="mt-12"><AddonsSection /></div>
      <p className="text-center text-sm text-slate-400 mt-8">
        All plans include a 14-day free trial. No credit card required to start.
      </p>
    </CycleContext.Provider>
  )
}
