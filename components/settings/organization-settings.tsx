"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { ChevronDown, Info, X, Plus, ChevronLeft } from "lucide-react"
import { cn } from "@/lib/utils"

interface Props {
  onNavigate?: (id: string) => void
}

function Toggle({ checked, onChange }: { checked: boolean; onChange: () => void }) {
  return (
    <button onClick={onChange} className={cn("relative w-11 h-6 rounded-full transition-colors duration-200 focus:outline-none shrink-0", checked ? "bg-[#006e2f]" : "bg-slate-200")}>
      <span className={cn("absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-transform duration-200 flex items-center justify-center", checked ? "translate-x-5" : "translate-x-0")}>
        {checked && (<svg className="w-3 h-3 text-[#006e2f]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>)}
      </span>
    </button>
  )
}

function SegmentToggle({ options, value, onChange }: { options: string[]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="inline-flex rounded-full border border-slate-200 bg-white p-0.5 text-sm">
      {options.map((opt) => (
        <button key={opt} onClick={() => onChange(opt)} className={cn("px-5 py-1.5 rounded-full font-medium transition-all", value === opt ? "bg-slate-700 text-white shadow-sm" : "text-slate-500 hover:text-slate-700")}>
          {opt}
        </button>
      ))}
    </div>
  )
}

function InfoTip({ text }: { text: string }) {
  return (
    <div className="group relative inline-flex items-center ml-1">
      <Info className="w-3.5 h-3.5 text-slate-400 cursor-help" />
      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-56 bg-slate-800 text-white text-xs rounded-lg px-3 py-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-20 shadow-lg">{text}</div>
    </div>
  )
}

function FieldLabel({ label, required, info }: { label: string; required?: boolean; info?: string }) {
  return (
    <label className="flex items-center gap-1 text-[11px] font-semibold tracking-widest text-slate-500 uppercase mb-1.5">
      {label}{required && <span className="text-red-400">*</span>}
      {info && <InfoTip text={info} />}
    </label>
  )
}

function Input({ placeholder, defaultValue }: { placeholder?: string; defaultValue?: string }) {
  return <input defaultValue={defaultValue} placeholder={placeholder} className="w-full px-3 py-2 text-sm text-slate-700 border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#006e2f]/20 focus:border-[#006e2f] transition-colors placeholder:text-slate-300" />
}

function Select({ options, defaultValue }: { options: string[]; defaultValue?: string }) {
  const [open, setOpen] = useState(false)
  const [selected, setSelected] = useState(defaultValue ?? options[0])
  return (
    <div className="relative">
      <button onClick={() => setOpen(!open)} className="w-full flex items-center justify-between px-3 py-2 text-sm text-slate-700 border border-slate-200 rounded-lg bg-white hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#006e2f]/20 focus:border-[#006e2f] transition-colors">
        <span>{selected}</span>
        <ChevronDown className={cn("w-4 h-4 text-slate-400 transition-transform shrink-0", open && "rotate-180")} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.12 }} className="absolute z-30 mt-1 w-full bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden">
            <div className="max-h-52 overflow-y-auto py-1">
              {options.map(opt => (
                <button key={opt} onClick={() => { setSelected(opt); setOpen(false) }} className={cn("w-full text-left px-3 py-2 text-sm transition-colors", selected === opt ? "bg-[#006e2f]/8 text-[#006e2f] font-semibold" : "text-slate-600 hover:bg-slate-50")}>
                  {opt}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function CompanyInformation() {
  return (
    <div className="py-6 max-w-2xl space-y-5">

      {/* Row 1: Name + Industry */}
      <div className="grid grid-cols-2 gap-4">
        <div><FieldLabel label="Name" required /><Input defaultValue="Acme Corp" /></div>
        <div><FieldLabel label="Industry" required /><Select options={["Technology","Design","Marketing","Finance","Healthcare","Other"]} defaultValue="Technology" /></div>
      </div>

      {/* Row 2: Currency + Start Week On */}
      <div className="grid grid-cols-2 gap-4">
        <div><FieldLabel label="Currency" required /><Select options={["USD - United States Dollar","EUR - Euro","GBP - British Pound","JPY - Japanese Yen"]} defaultValue="USD - United States Dollar" /></div>
        <div><FieldLabel label="Start Week On" required /><Select options={["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"]} defaultValue="Monday" /></div>
      </div>

      {/* Row 3: Tax ID + Logo */}
      <div className="grid grid-cols-2 gap-4">
        <div><FieldLabel label="Tax ID" info="Your organization's tax identification number" /><Input placeholder="Enter tax ID" /></div>
        <div>
          <FieldLabel label="Logo" />
          <div className="flex items-center gap-3">
            <label className="cursor-pointer px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white hover:bg-slate-50 text-slate-600 transition-colors whitespace-nowrap">
              Choose File<input type="file" className="hidden" accept="image/*" />
            </label>
            <span className="text-sm text-slate-400 truncate">No file chosen</span>
          </div>
          <p className="text-xs text-slate-400 mt-1.5">Max 1 MB</p>
        </div>
      </div>

      {/* Row 4: Time Zone — full width */}
      <div>
        <FieldLabel label="Time Zone" required />
        <Select options={["(GMT-12:00) International Date Line West","(GMT-08:00) America/Los_Angeles","(GMT-07:00) America/Denver","(GMT-06:00) America/Chicago","(GMT-05:00) America/New_York","(GMT+00:00) UTC","(GMT+01:00) Europe/London","(GMT+02:00) Europe/Berlin"]} defaultValue="(GMT-06:00) America/Denver" />
        <p className="text-xs text-slate-400 mt-1.5 flex items-center gap-1">
          <Info className="w-3 h-3 shrink-0" />
          Please read the support article about the{" "}
          <a href="#" className="text-[#006e2f] hover:underline">effects of changing time zones.</a>
        </p>
      </div>

      {/* Row 5: Address — full width */}
      <div>
        <FieldLabel label="Address" />
        <textarea className="w-full px-3 py-2 text-sm text-slate-700 border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#006e2f]/20 focus:border-[#006e2f] transition-colors resize-none h-20" />
      </div>

      {/* Actions */}
      <div className="flex items-center gap-3 pt-1">
        <button className="px-5 py-2 text-sm font-medium border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 transition-colors">Cancel</button>
        <button className="px-5 py-2 text-sm font-semibold bg-[#006e2f] text-white rounded-lg hover:bg-[#005a26] transition-colors">Save</button>
      </div>
    </div>
  )
}

function SecurityLogin() {
  const [activeSection, setActiveSection] = useState<"sso"|"2fa">("2fa")
  const [twoFaRequired, setTwoFaRequired] = useState(false)
  const [scimEnabled, setScimEnabled] = useState(false)
  const [showUpgradeBanner, setShowUpgradeBanner] = useState(true)
  return (
    <div className="flex gap-0 min-h-[400px]">
      <div className="w-52 shrink-0 border-r border-slate-100 py-6 pr-4 space-y-0.5">
        {([{key:"sso",label:"Single Sign-on & SCIM",premium:true},{key:"2fa",label:"Two-factor authentication"}] as const).map(({key,label,premium})=>(
          <button key={key} onClick={()=>setActiveSection(key)} className={cn("w-full text-left text-sm py-2 transition-colors flex items-center gap-1.5",activeSection===key?"text-[#006e2f] font-semibold border-l-2 border-[#006e2f] pl-3":"text-slate-500 hover:text-slate-700 pl-3")}>
            {label}{premium&&<span className="text-amber-400 text-xs">★</span>}
          </button>
        ))}
      </div>
      <div className="flex-1 py-6 pl-8">
        <AnimatePresence mode="wait">
          {activeSection==="2fa"&&(
            <motion.div key="2fa" initial={{opacity:0,x:8}} animate={{opacity:1,x:0}} exit={{opacity:0}} className="space-y-4 max-w-xl">
              <FieldLabel label="Require Two-Factor Authentication" info="Requires users to enter a code from their phone on untrusted devices." />
              <p className="text-sm text-slate-500">Two-factor authentication is an extra layer of security that requires users to enter a code from their phone when logging into their account from an untrusted device.</p>
              <SegmentToggle options={["Not required","Required"]} value={twoFaRequired?"Required":"Not required"} onChange={v=>setTwoFaRequired(v==="Required")} />
            </motion.div>
          )}
          {activeSection==="sso"&&(
            <motion.div key="sso" initial={{opacity:0,x:8}} animate={{opacity:1,x:0}} exit={{opacity:0}} className="space-y-6 max-w-2xl">
              {showUpgradeBanner&&(
                <div className="flex items-center justify-between gap-4 bg-blue-50 border border-blue-100 rounded-xl px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center text-blue-600 shrink-0"><svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" strokeLinecap="round" strokeLinejoin="round"/></svg></div>
                    <p className="text-sm text-blue-700">An enterprise plan is required to enable single sign-on. Upgrade to try it out today.</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button className="px-4 py-1.5 text-sm font-semibold bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">Upgrade plan</button>
                    <button onClick={()=>setShowUpgradeBanner(false)} className="p-1 text-blue-400 hover:text-blue-600"><X className="w-4 h-4"/></button>
                  </div>
                </div>
              )}
              <div>
                <FieldLabel label="Single Sign-On"/>
                <p className="text-sm text-slate-500 mb-4">If you use Microsoft Azure, Google Workspace, OneLogin, or a similar SAML compatible service you can allow your team members to authenticate using their company accounts.</p>
                <button className="px-5 py-2 text-sm font-semibold bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors">Configure SSO</button>
              </div>
              <div className="border-t border-slate-100 pt-5">
                <FieldLabel label="SCIM Integration"/>
                <p className="text-sm text-slate-500 mb-4">If you use Microsoft Azure, you can enable SCIM provisioning to automate user management and synchronization.</p>
                <div className="flex items-start gap-3 mb-4">
                  <Toggle checked={scimEnabled} onChange={()=>setScimEnabled(!scimEnabled)}/>
                  <div><p className="text-sm font-medium text-slate-700">Enable SCIM</p><p className="text-xs text-slate-400 mt-0.5">Once enabled, the Identity Provider (IdP) setup must be completed before SCIM provisioning is ready to use.</p></div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

const TABS = [
  { key: "company",     label: "Company Information" },
  { key: "security",    label: "Security & Log In"   },
  { key: "projects",    label: "Projects & To-Dos"   },
  { key: "permissions", label: "Permissions"          },
]

export function OrganizationSettingsPage({ onNavigate }: Props) {
  const [activeTab, setActiveTab] = useState("company")

  return (
    <div className="p-8 max-w-7xl mx-auto">
      {/* Back button — routes back to settings hub via topbar */}
      <button
        onClick={() => onNavigate?.("settings-all")}
        className="flex items-center gap-1.5 text-sm text-slate-400 hover:text-slate-700 transition-colors mb-6"
      >
        <ChevronLeft className="w-4 h-4" />
        All Settings
      </button>

      <div className="border-b border-slate-100 mb-0">
        <div className="flex gap-0">
          {TABS.map(tab => (
            <button key={tab.key} onClick={() => setActiveTab(tab.key)}
              className={cn("px-5 py-3 text-[11px] font-bold uppercase tracking-widest transition-colors border-b-2 -mb-px",
                activeTab === tab.key ? "text-[#006e2f] border-[#006e2f]" : "text-slate-400 border-transparent hover:text-slate-600")}>
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-b-2xl border border-t-0 border-slate-100 px-8 min-h-[500px]">
        <AnimatePresence mode="wait">
          <motion.div key={activeTab} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
            {activeTab === "company"  && <CompanyInformation />}
            {activeTab === "security" && <SecurityLogin />}
            {activeTab === "projects" && <div className="py-8 text-slate-400 text-sm">Projects & To-Dos settings</div>}
            {activeTab === "permissions" && <div className="py-8 text-slate-400 text-sm">Permissions settings</div>}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}
