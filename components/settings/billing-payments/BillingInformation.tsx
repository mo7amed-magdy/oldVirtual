"use client"

import { useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { CheckCircle2, X, Search, Lock, CreditCard, Building2, ChevronDown } from "lucide-react"
import { cn } from "@/lib/utils"
import { ReferralModal, Tip } from "./shared"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

// ─── Constants ───────────────────────────────────────────────────────────────

const ADD_ONS = [
  {
    name: "Insights", badge: "INSIGHTS", price: "$3", per: "/ seat / month", active: false, free: false,
    colSpan: "lg:col-span-3",
    headline: "Hubstaff's workforce analytics solution:",
    features: ["Unusual activity detection", "Unproductive apps & URLs", "Team leaderboard", "Smart notifications", "Focus & meeting time", "Core, non-core and unproductive work"],
    cta: "Add add-on",
  },
  {
    name: "Silent app", badge: "SILENT APP", price: "$3", per: "/ seat / month", active: false, free: false,
    colSpan: "lg:col-span-5",
    headline: "Main features",
    features: ["Track time and activity in the background on company-owned devices.", "Auto start/stop time tracking policies."],
    cta: "Try it for free",
    extra: "Learn more",
  },
  {
    name: "Tasks", badge: "TASKS", price: null, per: null, active: true, free: true,
    colSpan: "lg:col-span-5",
    headline: "Main features",
    features: ["Kanban", "Timeline", "Comments", "Start/Due Dates", "Attachments"],
    cta: "Remove add-on", ctaOutline: true,
  },
  {
    name: "More screenshots", badge: "MORE SCREENSHOTS", price: "$3", per: "/ seat / month", active: false, free: false,
    colSpan: "lg:col-span-3",
    headline: "Main features",
    features: ["Allow up to 10 screenshots every 10 minutes for team members", "Includes all secondary monitors in use"],
    cta: "Add add-on",
  },
  {
    name: "Data retention", badge: "DATA RETENTION", price: "$2", per: "/ seat / month", active: false, free: false,
    colSpan: "lg:col-span-4",
    headline: "Main features",
    features: ["This add-on extends data retention within Hubstaff from 3 to 6 years."],
    extra: "View the list of included data",
    cta: "Add add-on",
  },
  {
    name: "Locations", badge: "LOCATIONS", price: "$4", per: "/ seat / month", active: false, free: false,
    colSpan: "lg:col-span-4",
    headline: "Main features",
    features: ["Location tracking on mobile", "Job sites with geofences", "Work orders", "Jobs"],
    cta: "Add add-on",
  },
]

const BANKS = [
  { name: "Chase",             color: "#117ACA", letter: "C",  logo: "https://logo.clearbit.com/chase.com" },
  { name: "Mercury",           color: "#6B7280", letter: "M",  logo: null },
  { name: "USAA Bank",         color: "#003087", letter: "U",  logo: null },
  { name: "Bank of America",   color: "#E31837", letter: "B",  logo: "https://logo.clearbit.com/bankofamerica.com" },
  { name: "Navy Federal Cre.", color: "#002868", letter: "N",  logo: null },
  { name: "E*TRADE",           color: "#6F2DA8", letter: "E",  logo: null },
  { name: "Netspend",          color: "#F97316", letter: "N",  logo: null },
  { name: "Wells Fargo",       color: "#CC0000", letter: "W",  logo: null },
  { name: "Capital One",       color: "#D22730", letter: "C",  logo: null },
  { name: "Santander Bank",    color: "#EA1A1A", letter: "S",  logo: null },
  { name: "US Bank",           color: "#CC0000", letter: "U",  logo: null },
  { name: "PNC Bank",          color: "#F58220", letter: "P",  logo: null },
]

// ─── Payment Modal ────────────────────────────────────────────────────────────

function BankLinkModal({ bank, onClose }: { bank: typeof BANKS[number]; onClose: () => void }) {
  return (
    <motion.div
      className="fixed inset-0 z-[60] flex items-center justify-center"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
    >
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <motion.div
        className="relative z-10 bg-white rounded-2xl shadow-2xl w-full max-w-sm mx-4 p-8 flex flex-col items-center gap-4"
        initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
        transition={{ duration: 0.15 }}
      >
        <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"><X className="w-5 h-5" /></button>
        <div className="flex items-center gap-1 text-sm font-bold">
          <span className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center text-white text-xs">▶</span>
          <span>link</span>
        </div>
        <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-bold text-white" style={{ backgroundColor: bank.color }}>
          {bank.letter}
        </div>
        <h3 className="text-xl font-bold text-slate-900">Log in to {bank.name}</h3>
        <div className="w-full space-y-4 text-sm text-slate-600">
          <div className="flex gap-3">
            <span className="mt-0.5 text-slate-400">🔗</span>
            <div><p className="font-semibold text-slate-800">Fast and simple</p><p>Netsoft Holdings, LLC uses Link to connect your accounts.</p></div>
          </div>
          <div className="flex gap-3">
            <Lock className="w-4 h-4 mt-0.5 text-slate-400 shrink-0" />
            <div><p className="font-semibold text-slate-800">Data is encrypted</p><p>Your data is protected, and you can <button className="underline text-blue-500">disconnect</button> at any time.</p></div>
          </div>
        </div>
        <p className="text-xs text-slate-400 text-center">By continuing, you agree to Link's <button className="underline text-blue-500">Terms and Privacy Policy</button>.</p>
        <button className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-semibold transition-colors">Agree and continue</button>
      </motion.div>
    </motion.div>
  )
}

function PaymentModal({ onClose }: { onClose: () => void }) {
  const [tab, setTab] = useState<"card" | "bank">("card")
  const [bankSearch, setBankSearch] = useState("")
  const [selectedBank, setSelectedBank] = useState<typeof BANKS[number] | null>(null)
  const [form, setForm] = useState({ name: "", country: "Germany", address: "", cardNumber: "", expiry: "", cvc: "", email: "", phone: "", linkName: "" })

  const filtered = BANKS.filter(b => b.name.toLowerCase().includes(bankSearch.toLowerCase()))

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
    >
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <motion.div
        className="relative z-10 bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 flex flex-col max-h-[90vh]"
        initial={{ scale: 0.96, opacity: 0, y: 8 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.96, opacity: 0 }}
        transition={{ duration: 0.18 }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-6 pb-4 shrink-0">
          <h2 className="text-lg font-bold text-slate-800">New payment method</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600"><X className="w-5 h-5" /></button>
        </div>

        {/* Scrollable body */}
        <div className="overflow-y-auto flex-1 px-6 pb-6 space-y-4">
          {/* Full name */}
          <div>
            <label className="block text-sm text-slate-700 mb-1">Full name</label>
            <input className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} />
          </div>

          {/* Country */}
          <div>
            <label className="block text-sm text-slate-700 mb-1">Country or region</label>
            <div className="relative">
              <select className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm appearance-none focus:outline-none focus:ring-2 focus:ring-blue-400 bg-white" value={form.country} onChange={e => setForm(p => ({ ...p, country: e.target.value }))}>
                {["Germany", "United States", "United Kingdom", "France", "Spain"].map(c => <option key={c}>{c}</option>)}
              </select>
              <ChevronDown className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            </div>
          </div>

          {/* Address */}
          <div>
            <label className="block text-sm text-slate-700 mb-1">Address</label>
            <input className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" value={form.address} onChange={e => setForm(p => ({ ...p, address: e.target.value }))} />
          </div>

          {/* Card / Bank toggle */}
          <div className="grid grid-cols-2 gap-2">
            <button onClick={() => setTab("card")} className={cn("flex items-center gap-2 border rounded-lg px-4 py-3 text-sm font-medium transition-colors", tab === "card" ? "border-slate-800 text-slate-800" : "border-slate-200 text-slate-500 hover:border-slate-300")}>
              <CreditCard className="w-4 h-4" /> Card
            </button>
            <button onClick={() => setTab("bank")} className={cn("flex items-center justify-between border rounded-lg px-4 py-3 text-sm font-medium transition-colors", tab === "bank" ? "border-slate-800 text-slate-800" : "border-slate-200 text-slate-500 hover:border-slate-300")}>
              <span className="flex items-center gap-2"><Building2 className="w-4 h-4" /> Bank</span>
              <span className="text-xs bg-green-500 text-white px-1.5 py-0.5 rounded font-bold">$5 back</span>
            </button>
          </div>

          <AnimatePresence mode="wait">
            {tab === "card" && (
              <motion.div key="card" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-4">
                {/* Link badge */}
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <Lock className="w-4 h-4 text-green-500" />
                  <span className="font-medium">Secure, fast checkout with Link</span>
                  <ChevronDown className="w-4 h-4 text-slate-400" />
                </div>

                <div>
                  <label className="block text-xs text-slate-500 mb-1">Card number</label>
                  <div className="relative">
                    <input placeholder="1234 1234 1234 1234" className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 pr-32" value={form.cardNumber} onChange={e => setForm(p => ({ ...p, cardNumber: e.target.value }))} />
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 flex gap-1">
                      {["MC","VISA","AMEX","DISC"].map(b => <span key={b} className="text-[9px] border border-slate-200 rounded px-1 py-0.5 text-slate-400 font-bold">{b}</span>)}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-slate-500 mb-1">Expiration date</label>
                    <input placeholder="MM / YY" className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" value={form.expiry} onChange={e => setForm(p => ({ ...p, expiry: e.target.value }))} />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-500 mb-1">Security code</label>
                    <div className="relative">
                      <input placeholder="CVC" className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 pr-10" value={form.cvc} onChange={e => setForm(p => ({ ...p, cvc: e.target.value }))} />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-300 text-xs font-mono">123</span>
                    </div>
                  </div>
                </div>

                <p className="text-xs text-slate-400">By providing your card information, you allow Netsoft Holdings, LLC to charge your card for future payments in accordance with their terms.</p>

                <div className="border border-slate-200 rounded-xl p-4 space-y-3">
                  <div><p className="text-xs text-slate-400">Optional</p><p className="text-sm font-semibold text-slate-700">Save my information for faster checkout</p></div>
                  <div>
                    <label className="block text-xs text-slate-500 mb-1">Email</label>
                    <input placeholder="you@example.com" className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-500 mb-1">Mobile number</label>
                    <div className="flex">
                      <span className="border border-r-0 border-slate-200 rounded-l-lg px-3 py-2 text-sm bg-slate-50 flex items-center gap-1">🇩🇪 <ChevronDown className="w-3 h-3 text-slate-400" /></span>
                      <input placeholder="01512 3456789" className="flex-1 border border-slate-200 rounded-r-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs text-slate-500 mb-1">Full name</label>
                    <input placeholder="First and last name" className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" value={form.linkName} onChange={e => setForm(p => ({ ...p, linkName: e.target.value }))} />
                  </div>
                  <p className="text-xs text-slate-400"><span className="text-green-500 font-bold">▶ link</span> · By providing phone number and email, you agree to create an account subject to <button className="underline text-blue-500">Terms</button> and <button className="underline text-blue-500">Privacy Policy</button>.</p>
                </div>

                <div className="flex items-center gap-1 text-xs text-slate-400"><Lock className="w-3 h-3" /> Safe and secure.</div>
              </motion.div>
            )}

            {tab === "bank" && (
              <motion.div key="bank" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-4">
                <div className="bg-green-500 text-white text-sm rounded-lg px-4 py-2.5 flex items-center gap-2">
                  🏷️ <span>Get $5 when you pay for the first time with your bank. <button className="underline font-semibold">See terms</button></span>
                </div>

                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input placeholder="Search for your bank" className="w-full border border-slate-200 rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" value={bankSearch} onChange={e => setBankSearch(e.target.value)} />
                </div>

                <div className="grid grid-cols-4 gap-2">
                  {filtered.map(bank => (
                    <button key={bank.name} onClick={() => setSelectedBank(bank)} className="flex flex-col items-center gap-1.5 p-2 rounded-xl border border-slate-100 hover:border-slate-300 hover:bg-slate-50 transition-all">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-sm" style={{ backgroundColor: bank.color }}>{bank.letter}</div>
                      <span className="text-[10px] text-slate-600 text-center leading-tight">{bank.name}</span>
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-1 text-xs text-slate-400"><Lock className="w-3 h-3" /> Safe and secure.</div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 px-6 py-4 border-t border-slate-100 shrink-0">
          <button onClick={onClose} className="px-5 py-2 text-sm border border-slate-200 rounded-lg text-slate-700 hover:bg-slate-50 transition-colors">Cancel</button>
          <button className="px-5 py-2 text-sm bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-semibold transition-colors">Save</button>
        </div>

        {/* Nested bank link modal */}
        <AnimatePresence>{selectedBank && <BankLinkModal bank={selectedBank} onClose={() => setSelectedBank(null)} />}</AnimatePresence>
      </motion.div>
    </motion.div>
  )
}

// ─── Addon Card ───────────────────────────────────────────────────────────────

function AddonCard({ addon, onToggle }: { addon: typeof ADD_ONS[number]; onToggle: () => void }) {
  return (
    <div className={cn("relative overflow-hidden rounded-xl border transition-all", addon.active && !addon.free ? "border-blue-400 shadow-sm" : "border-slate-200", addon.colSpan)}>
      <div className="flex items-center gap-3 p-4">
        <Badge variant={addon.active ? "default" : "secondary"} className={cn(addon.active && !addon.free ? "bg-blue-500 text-white" : "", addon.free ? "bg-purple-500 text-white" : "")}>
          {addon.badge}
        </Badge>
        {addon.free && <Badge variant="outline" className="text-purple-500 border-purple-200">FREE</Badge>}
        {addon.active && (
          <span className="flex items-center gap-1 text-xs text-emerald-500">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block" /> Active
          </span>
        )}
        <div className="ml-auto">
          <Button size="sm" variant={addon.ctaOutline || (addon.active && !addon.free) ? "outline" : "default"} className={cn(!addon.ctaOutline && !addon.active ? "bg-blue-500 hover:bg-blue-600 text-white" : "")} onClick={onToggle}>
            {addon.active && !addon.free ? "Remove add-on" : addon.cta}
          </Button>
        </div>
      </div>
      <div className="flex flex-col p-4 lg:flex-row">
        <div className="pb-4 lg:w-[35%]">
          {addon.price
            ? <><span className="font-mono text-4xl font-semibold tracking-tight text-slate-800">{addon.price}</span><span className="text-slate-400 text-xs ml-1">{addon.per}</span></>
            : <span className="font-mono text-2xl font-semibold tracking-tight text-purple-500">Free</span>
          }
          {addon.extra && <button className="mt-2 text-xs text-blue-500 hover:underline block">{addon.extra}</button>}
        </div>
        <div className="lg:w-[65%]">
          <p className="text-xs font-bold text-slate-600 mb-2">{addon.headline}</p>
          <ul className="grid gap-2">
            {addon.features.map(f => (
              <li key={f} className="flex items-start gap-2 text-xs text-slate-500">
                <CheckCircle2 className="w-3.5 h-3.5 text-blue-500 shrink-0 mt-0.5" /> {f}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}

// ─── Main Export ──────────────────────────────────────────────────────────────

export function BillingInformation({ onNavigateToInvoices }: { onNavigateToInvoices: () => void }) {
  const [showReferral, setShowReferral] = useState(false)
  const [showPaymentModal, setShowPaymentModal] = useState(false)
  const [addOns, setAddOns] = useState(ADD_ONS)

  const toggleAddon = (name: string) =>
    setAddOns(p => p.map(a => a.name === name ? { ...a, active: !a.active } : a))

  return (
    <div className="space-y-10">

      {/* ── Top two-column row ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">

        {/* Left: Your plan + Referral */}
        <div className="space-y-8">
          <div>
            <h2 className="text-base font-bold text-slate-800 mb-3">Your plan</h2>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Status</p>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500 text-white mb-3">Active</span>
            <div className="flex items-center gap-2 mb-2">
              <button className="px-4 py-1.5 text-sm border border-slate-200 rounded-lg text-slate-700 hover:bg-slate-50 transition-colors">Team — Monthly</button>
              <button className="px-4 py-1.5 text-sm border border-slate-200 rounded-lg text-slate-700 hover:bg-slate-50 transition-colors">Change plan</button>
            </div>
            <p className="text-sm text-slate-500 flex items-center gap-1.5">
              <Tip text="Number of paid, occupied, and open seats in your plan" />
              Seats: 9 paid | 4 occupied | 5 open
            </p>
          </div>

          <div>
            <h2 className="text-base font-bold text-slate-800 mb-1">Referral discounts</h2>
            <p className="text-sm text-slate-500">
              <button onClick={() => setShowReferral(true)} className="text-blue-500 hover:underline">Invite some friends</button>
              {" "}and get Hubstaff free.
            </p>
          </div>
        </div>

        {/* Right: Payment method + Billing history */}
        <div className="space-y-8">
          <div>
            <h2 className="text-base font-bold text-slate-800 mb-2">Payment method</h2>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Status</p>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500 text-white mb-3">Active</span>
            <div className="flex items-center gap-2 flex-wrap">
              <div className="group relative">
                <button className="px-4 py-1.5 text-sm border border-slate-200 rounded-lg text-slate-700 hover:bg-slate-50 transition-colors">View payment details</button>
                <div className="absolute top-full left-0 mt-1 bg-slate-700 text-white text-xs rounded-lg px-3 py-2 w-44 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">View current payment method details</div>
              </div>
              <button
                onClick={() => setShowPaymentModal(true)}
                className="px-4 py-1.5 text-sm bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors"
              >
                Change payment method
              </button>
              <button className="px-4 py-1.5 text-sm bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors">Remove payment method</button>
            </div>
          </div>

          <div>
            <h2 className="text-base font-bold text-slate-800 mb-2">Billing history</h2>
            <div className="group relative inline-block">
              <button
                onClick={onNavigateToInvoices}
                className="px-4 py-1.5 text-sm border border-slate-200 rounded-lg text-slate-700 hover:bg-slate-50 transition-colors"
              >
                View billing history
              </button>
              <div className="absolute top-full left-0 mt-1 bg-slate-700 text-white text-xs rounded-lg px-3 py-2 w-52 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">View past charges, proration history and print past invoices</div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Add-ons grid ── */}
      <div>
        <h2 className="text-base font-bold text-slate-800 mb-4">Compare plans</h2>
        <div className="grid grid-cols-1 gap-2 md:grid-cols-2 lg:grid-cols-8">
          {addOns.map(addon => (
            <AddonCard key={addon.name} addon={addon} onToggle={() => toggleAddon(addon.name)} />
          ))}
        </div>
      </div>

      <AnimatePresence>{showReferral && <ReferralModal onClose={() => setShowReferral(false)} />}</AnimatePresence>
      <AnimatePresence>{showPaymentModal && <PaymentModal onClose={() => setShowPaymentModal(false)} />}</AnimatePresence>
    </div>
  )
}
