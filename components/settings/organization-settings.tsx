"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { ChevronDown, Info, X } from "lucide-react"
import { cn } from "@/lib/utils"

interface Props {
  onNavigate?: (id: string) => void
}

const UI = {
  Toggle: ({ checked, onChange }: { checked: boolean; onChange: () => void }) => (
    <button onClick={onChange} className={cn("relative w-11 h-6 rounded-full transition-colors shrink-0", checked ? "bg-[#006e2f]" : "bg-slate-200")}>
      <span className={cn("absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-transform flex items-center justify-center", checked ? "translate-x-5" : "translate-x-0")}>
        {checked && <svg className="w-3 h-3 text-[#006e2f]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" /></svg>}
      </span>
    </button>
  ),
  Segment: ({ options, value, onChange }: { options: string[]; value: string; onChange: (v: string) => void }) => (
    <div className="inline-flex rounded-full border border-slate-200 bg-white p-0.5 text-sm">
      {options.map((opt) => (
        <button key={opt} onClick={() => onChange(opt)} className={cn("px-5 py-1.5 rounded-full font-medium transition-all", value === opt ? "bg-slate-700 text-white shadow-sm" : "text-slate-500 hover:text-slate-700")}>{opt}</button>
      ))}
    </div>
  ),
  Label: ({ label, required, info }: { label: string; required?: boolean; info?: string }) => (
    <label className="flex items-center gap-1 text-[11px] font-semibold tracking-widest text-slate-500 uppercase mb-1.5">
      {label}{required && <span className="text-red-400">*</span>}
      {info && (
        <div className="group relative inline-flex items-center ml-1">
          <Info className="w-3.5 h-3.5 text-slate-400 cursor-help hover:text-slate-600 transition-colors" />
          <div className="absolute bottom-full left-0 mb-2 w-64 bg-slate-800 text-white text-[10px] normal-case tracking-normal font-medium rounded-lg px-3 py-2 opacity-0 group-hover:opacity-100 transition-opacity z-50 shadow-xl pointer-events-none">
            {info}
            <div className="absolute top-full left-1.5 -mt-1 border-4 border-transparent border-t-slate-800" />
          </div>
        </div>
      )}
    </label>
  ),
  Input: (props: React.InputHTMLAttributes<HTMLInputElement | HTMLTextAreaElement> & { isArea?: boolean }) => {
    const className = "w-full px-3 py-2 text-sm text-slate-700 border border-slate-200 rounded-lg bg-white focus:ring-2 focus:ring-[#006e2f]/20 focus:border-[#006e2f] transition-colors placeholder:text-slate-300"
    return props.isArea ? <textarea {...(props as any)} className={cn(className, "resize-none h-20")} /> : <input {...props} className={className} />
  },
  Select: ({ options, defaultValue }: { options: string[]; defaultValue?: string }) => {
    const [open, setOpen] = useState(false); const [selected, setSelected] = useState(defaultValue ?? options[0])
    return (
      <div className="relative">
        <button onClick={() => setOpen(!open)} className="w-full flex items-center justify-between px-3 py-2 text-sm text-slate-700 border border-slate-200 rounded-lg bg-white hover:border-slate-300 transition-colors">
          <span>{selected}</span>
          <ChevronDown className={cn("w-4 h-4 text-slate-400 transition-transform", open && "rotate-180")} />
        </button>
        <AnimatePresence>
          {open && (
            <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} className="absolute z-30 mt-1 w-full bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden py-1 max-h-52 overflow-y-auto">
              {options.map(opt => (
                <button key={opt} onClick={() => { setSelected(opt); setOpen(false) }} className={cn("w-full text-left px-3 py-2 text-sm", selected === opt ? "bg-[#006e2f]/8 text-[#006e2f] font-semibold" : "text-slate-600 hover:bg-slate-50")}>{opt}</button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    )
  }
}

function CompanyInformation() {
  return (
    <div className="py-4 w-full space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div><UI.Label label="Name" required info="The official legal name of your company." /><UI.Input defaultValue="Acme Corp" /></div>
        <div><UI.Label label="Industry" required info="The primary sector your business operates in." /><UI.Select options={["Technology","Design","Marketing","Finance","Healthcare"]} defaultValue="Technology" /></div>
        <div><UI.Label label="Currency" required info="The default currency for all financial transactions and reporting." /><UI.Select options={["USD - United States Dollar","EUR - Euro","GBP - British Pound"]} defaultValue="USD - United States Dollar" /></div>
        <div><UI.Label label="Start Week On" required info="The day your weekly reporting cycles begin." /><UI.Select options={["Monday","Sunday"]} defaultValue="Monday" /></div>
        <div><UI.Label label="Tax ID" info="Your organization's tax identification number." /><UI.Input placeholder="Enter tax ID" /></div>
        <div>
          <UI.Label label="Logo" info="Used for branding on invoices and internal dashboards." />
          <div className="flex items-center gap-3">
            <label className="cursor-pointer px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white hover:bg-slate-50 transition-colors">Choose File<input type="file" className="hidden" /></label>
            <span className="text-sm text-slate-400">Max 1 MB</span>
          </div>
        </div>
      </div>
      <div>
        <UI.Label label="Time Zone" required info="Determines the timing of automated notifications and logs." />
        <UI.Select options={["(GMT-08:00) America/Los_Angeles","(GMT+00:00) UTC","(GMT+01:00) Europe/Berlin"]} defaultValue="(GMT+00:00) UTC" />
      </div>
      <div><UI.Label label="Address" info="The physical billing address of the headquarters." /><UI.Input isArea /></div>
      <div className="flex gap-3 pt-2">
        <button className="px-5 py-2 text-sm font-medium border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 transition-colors">Cancel</button>
        <button className="px-5 py-2 text-sm font-semibold bg-[#006e2f] text-white rounded-lg hover:bg-[#005a26] transition-colors">Save</button>
      </div>
    </div>
  )
}

function SecurityLogin() {
  const [active, setActive] = useState<"sso"|"2fa">("2fa"); const [scim, setScim] = useState(false); const [banner, setBanner] = useState(true)
  return (
    <div className="flex flex-col md:flex-row w-full min-h-[400px]">
      <div className="w-full md:w-64 md:border-r border-slate-100 py-4 md:pr-4 space-y-0.5">
        {[ {k:"sso",l:"Single Sign-on & SCIM",p:true}, {k:"2fa",l:"Two-factor authentication",p:false} ].map(i => (
          <button key={i.k} onClick={()=>setActive(i.k as any)} className={cn("w-full text-left text-sm py-2 px-3 transition-colors", active===i.k ? "text-[#006e2f] font-semibold border-l-2 border-[#006e2f]" : "text-slate-500")}>
            {i.l}{i.p && <span className="text-amber-400 ml-1">★</span>}
          </button>
        ))}
      </div>
      <div className="flex-1 py-4 md:pl-8">
        <AnimatePresence mode="wait">
          {active === "2fa" ? (
            <motion.div key="2fa" initial={{opacity:0}} animate={{opacity:1}} className="space-y-4 w-full">
              <UI.Label label="Require Two-Factor Authentication" info="Adds an extra layer of security by requiring a mobile verification code." />
              <p className="text-sm text-slate-500">Enforce 2FA for all members of the organization.</p>
              <UI.Segment options={["Not required","Required"]} value="Not required" onChange={()=>{}} />
            </motion.div>
          ) : (
            <motion.div key="sso" initial={{opacity:0}} animate={{opacity:1}} className="space-y-6 w-full">
              {banner && (
                <div className="flex items-center justify-between bg-blue-50 border border-blue-100 rounded-xl px-4 py-3">
                  <p className="text-sm text-blue-700">Enterprise plan required for SSO. Upgrade to enable.</p>
                  <div className="flex items-center gap-2">
                    <button className="px-4 py-1.5 text-xs font-semibold bg-blue-600 text-white rounded-lg">Upgrade</button>
                    <button onClick={()=>setBanner(false)}><X className="w-4 h-4 text-blue-400"/></button>
                  </div>
                </div>
              )}
              <div>
                <UI.Label label="Single Sign-On" info="Allow users to log in via Okta, Google, or Azure AD." /><button className="px-5 py-2 text-sm font-semibold bg-blue-500 text-white rounded-lg">Configure SSO</button>
              </div>
              <div className="border-t border-slate-100 pt-5 flex items-start gap-3">
                <UI.Toggle checked={scim} onChange={()=>setScim(!scim)}/>
                <div><UI.Label label="Enable SCIM" info="Automate user provisioning and deprovisioning through your Identity Provider." /><p className="text-xs text-slate-400">Automate user management with your IdP.</p></div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

export function OrganizationSettingsPage({ onNavigate }: Props) {
  const [tab, setTab] = useState("company")
  const TABS = [{k:"company",l:"Company Information"},{k:"security",l:"Security & Log In"},{k:"projects",l:"Projects & To-Dos"},{k:"permissions",l:"Permissions"}]

  return (
    <div className="pt-1 px-4 md:px-8 w-full max-w-none">
      <div className="border-b border-slate-100 w-full overflow-x-auto flex">
        {TABS.map(t => (
          <button key={t.k} onClick={()=>setTab(t.k)} className={cn("px-6 py-3 text-[11px] font-bold uppercase tracking-widest border-b-2 whitespace-nowrap", tab===t.k ? "text-[#006e2f] border-[#006e2f]" : "text-slate-400 border-transparent")}>
            {t.l}
          </button>
        ))}
      </div>
      <div className="bg-white rounded-b-2xl border border-t-0 border-slate-100 px-4 md:px-8 min-h-[500px] w-full">
        <AnimatePresence mode="wait">
          <motion.div key={tab} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="w-full">
            {tab === "company" && <CompanyInformation />}
            {tab === "security" && <SecurityLogin />}
            {["projects", "permissions"].includes(tab) && <div className="py-8 text-slate-400 text-sm italic">Settings module coming soon.</div>}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}
