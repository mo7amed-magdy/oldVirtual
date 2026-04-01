"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { X } from "lucide-react"
import { cn } from "@/lib/utils"
import { Toggle, Segment, Label } from "./ui"

const NAV = [
  { k: "sso", l: "Single Sign-on & SCIM", premium: true },
  { k: "2fa", l: "Two-factor authentication", premium: false },
]

export default function SecurityLogin() {
  const [active, setActive] = useState<"sso" | "2fa">("2fa")
  const [scim, setScim] = useState(false)
  const [banner, setBanner] = useState(true)

  return (
    <div className="flex flex-col md:flex-row w-full min-h-[400px]">
      <div className="w-full md:w-64 md:border-r border-slate-100 py-4 md:pr-4 space-y-0.5">
        {NAV.map(i => (
          <button key={i.k} onClick={() => setActive(i.k as any)} className={cn("w-full text-left text-sm py-2 px-3 transition-colors", active === i.k ? "text-[#006e2f] font-semibold border-l-2 border-[#006e2f]" : "text-slate-500")}>
            {i.l}{i.premium && <span className="text-amber-400 ml-1">★</span>}
          </button>
        ))}
      </div>
      <div className="flex-1 py-4 md:pl-8">
        <AnimatePresence mode="wait">
          {active === "2fa" ? (
            <motion.div key="2fa" initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} className="space-y-4 w-full">
              <Label label="Require Two-Factor Authentication" info="Requires users to enter a code from their phone on untrusted devices." />
              <p className="text-sm text-slate-500">Two-factor authentication adds an extra layer of security to your account login.</p>
              <Segment options={["Not required", "Required"]} value="Not required" onChange={() => {}} />
            </motion.div>
          ) : (
            <motion.div key="sso" initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} className="space-y-6 w-full">
              {banner && (
                <div className="flex items-center justify-between bg-blue-50 border border-blue-100 rounded-xl px-4 py-3">
                  <p className="text-sm text-blue-700">Enterprise plan required for SSO. Upgrade to enable.</p>
                  <div className="flex items-center gap-2">
                    <button className="px-4 py-1.5 text-xs font-semibold bg-blue-600 text-white rounded-lg">Upgrade</button>
                    <button onClick={() => setBanner(false)}><X className="w-4 h-4 text-blue-400" /></button>
                  </div>
                </div>
              )}
              <div><Label label="Single Sign-On" /><button className="px-5 py-2 text-sm font-semibold bg-blue-500 text-white rounded-lg">Configure SSO</button></div>
              <div className="border-t border-slate-100 pt-5 flex items-start gap-3">
                <Toggle checked={scim} onChange={() => setScim(!scim)} />
                <div>
                  <Label label="Enable SCIM" info="Automate user provisioning through your IdP." />
                  <p className="text-xs text-slate-400">Automate user management with your identity provider.</p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
