"use client"

import { useState } from "react"
import { AnimatePresence } from "framer-motion"
import { CheckCircle2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { ReferralModal, Tip } from "./shared"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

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

function AddonCard({ addon, onToggle }: { addon: typeof ADD_ONS[number]; onToggle: () => void }) {
  return (
    <div className={cn(
      "relative overflow-hidden rounded-xl border transition-all",
      addon.active && !addon.free ? "border-blue-400 shadow-sm" : "border-slate-200",
      addon.colSpan,
    )}>
      <div className="flex items-center gap-3 p-4">
        <Badge variant={addon.active ? "default" : "secondary"} className={cn(addon.active && !addon.free ? "bg-blue-500 text-white" : "", addon.free ? "bg-purple-500 text-white" : "")}>
          {addon.badge}
        </Badge>
        {addon.free && (
          <Badge variant="outline" className="text-purple-500 border-purple-200">FREE</Badge>
        )}
        {addon.active && (
          <span className="flex items-center gap-1 text-xs text-emerald-500">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block" /> Active
          </span>
        )}
        <div className="ml-auto">
          <Button
            size="sm"
            variant={addon.ctaOutline || (addon.active && !addon.free) ? "outline" : "default"}
            className={cn(!addon.ctaOutline && !addon.active ? "bg-blue-500 hover:bg-blue-600 text-white" : "")}
            onClick={onToggle}
          >
            {addon.active && !addon.free ? "Remove add-on" : addon.cta}
          </Button>
        </div>
      </div>
      <div className="flex flex-col p-4 lg:flex-row">
        <div className="pb-4 lg:w-[35%]">
          {addon.price
            ? <>
                <span className="font-mono text-4xl font-semibold tracking-tight text-slate-800">{addon.price}</span>
                <span className="text-slate-400 text-xs ml-1">{addon.per}</span>
              </>
            : <span className="font-mono text-2xl font-semibold tracking-tight text-purple-500">Free</span>
          }
          {addon.extra && (
            <button className="mt-2 text-xs text-blue-500 hover:underline block">{addon.extra}</button>
          )}
        </div>
        <div className="lg:w-[65%]">
          <p className="text-xs font-bold text-slate-600 mb-2">{addon.headline}</p>
          <ul className="grid gap-2">
            {addon.features.map(f => (
              <li key={f} className="flex items-start gap-2 text-xs text-slate-500">
                <CheckCircle2 className="w-3.5 h-3.5 text-blue-500 shrink-0 mt-0.5" />
                {f}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}

export function BillingInformation() {
  const [showReferral, setShowReferral] = useState(false)
  const [addOns, setAddOns] = useState(ADD_ONS)

  const toggleAddon = (name: string) =>
    setAddOns(p => p.map(a => a.name === name ? { ...a, active: !a.active } : a))

  return (
    <div className="space-y-10">

      {/* ── Top two-column row ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">

        {/* Left column: Your plan + Referral */}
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

        {/* Right column: Payment method + Billing history (moved here) */}
        <div className="space-y-8">
          <div>
            <h2 className="text-base font-bold text-slate-800 mb-2">Payment method</h2>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Status</p>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500 text-white mb-3">Active</span>
            <div className="flex items-center gap-2 flex-wrap">
              {[
                { label: "View payment details",   cls: "border border-slate-200 text-slate-700 hover:bg-slate-50", tip: "View current payment method details" },
                { label: "Change payment method",  cls: "bg-blue-500 hover:bg-blue-600 text-white",                 tip: "Update payment method" },
              ].map(({ label, cls, tip }) => (
                <div key={label} className="group relative">
                  <button className={cn("px-4 py-1.5 text-sm rounded-lg transition-colors", cls)}>{label}</button>
                  <div className="absolute top-full left-0 mt-1 bg-slate-700 text-white text-xs rounded-lg px-3 py-2 w-44 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">{tip}</div>
                </div>
              ))}
              <button className="px-4 py-1.5 text-sm bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors">Remove payment method</button>
            </div>
          </div>

          <div>
            <h2 className="text-base font-bold text-slate-800 mb-2">Billing history</h2>
            <div className="group relative inline-block">
              <button className="px-4 py-1.5 text-sm border border-slate-200 rounded-lg text-slate-700 hover:bg-slate-50 transition-colors">View billing history</button>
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
    </div>
  )
}