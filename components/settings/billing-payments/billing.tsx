"use client"
import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { cn } from "@/lib/utils"
import { BillingInformation }   from "./BillingInformation"
import { SubscriptionInvoices } from "./SubscriptionInvoices"
import { SubscriptionSettings } from "./SubscriptionSettings"
import { ClientInvoice }        from "./ClientInvoice"
import { SubscriptionPlans }    from "./SubscriptionPlans"

type BillingTab = "info" | "invoices" | "settings" | "clientinvoice" | "plans"

const BASE_TABS: { k: BillingTab; l: string }[] = [
  { k: "info",          l: "Billing Information"   },
  { k: "invoices",      l: "Subscription Invoices" },
  { k: "settings",      l: "Subscription Settings" },
  { k: "clientinvoice", l: "Client Invoice"        },
]

export function BillingPage({ onNavigate }: { onNavigate: (id: string) => void }) {
  const [tab, setTab]           = useState<BillingTab>("info")
  const [showPlans, setShowPlans] = useState(false)

  const tabs = showPlans
    ? [...BASE_TABS, { k: "plans" as BillingTab, l: "Subscription Plans" }]
    : BASE_TABS

  function handleChangePlan() {
    setShowPlans(true)
    setTab("plans")
  }

  return (
    <div className="flex flex-col h-full w-full overflow-hidden">
      {/* Sticky tab bar */}
      <div className="shrink-0 border-b border-slate-200 flex gap-0 overflow-x-auto scrollbar-none">
        {tabs.map(t => (
          <button
            key={t.k}
            onClick={() => setTab(t.k)}
            className={cn(
              "px-5 py-3 text-[11px] font-bold uppercase tracking-widest border-b-2 whitespace-nowrap transition-colors shrink-0",
              tab === t.k ? "text-blue-500 border-blue-500" : "text-slate-400 border-transparent hover:text-slate-600"
            )}
          >
            {t.l}
          </button>
        ))}
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto scrollbar-none [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
        <div className="p-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={tab}
              initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              {tab === "info"          && <BillingInformation onNavigateToInvoices={() => setTab("invoices")} onChangePlan={handleChangePlan} />}
              {tab === "invoices"      && <SubscriptionInvoices />}
              {tab === "settings"      && <SubscriptionSettings />}
              {tab === "clientinvoice" && <ClientInvoice />}
              {tab === "plans"         && <SubscriptionPlans />}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
