"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { cn } from "@/lib/utils"
import CompanyInformation from "./CompanyInformation"
import SecurityLogin from "./SecurityLogin"

const TABS = [
  { k: "company", l: "Company Information" },
  { k: "security", l: "Security & Log In" },
  { k: "projects", l: "Projects & To-Dos" },
  { k: "permissions", l: "Permissions" },
]

export default function OrganizationSettingsPage({ onNavigate }: { onNavigate?: (id: string) => void }) {
  const [tab, setTab] = useState("company")

  return (
    <div className="pt-1 px-4 md:px-8 w-full max-w-none">
      <div className="border-b border-slate-100 w-full overflow-x-auto flex">
        {TABS.map(t => (
          <button key={t.k} onClick={() => setTab(t.k)} className={cn("px-6 py-3 text-[11px] font-bold uppercase tracking-widest border-b-2 whitespace-nowrap transition-colors", tab === t.k ? "text-[#006e2f] border-[#006e2f]" : "text-slate-400 border-transparent hover:text-slate-600")}>
            {t.l}
          </button>
        ))}
      </div>
      <div className="bg-white rounded-b-2xl border border-t-0 border-slate-100 px-4 md:px-8 min-h-[500px] w-full">
        <AnimatePresence mode="wait">
          <motion.div key={tab} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }} className="w-full">
            {tab === "company" && <CompanyInformation />}
            {tab === "security" && <SecurityLogin />}
            {["projects", "permissions"].includes(tab) && <div className="py-8 text-slate-400 text-sm italic">Settings module coming soon.</div>}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}
