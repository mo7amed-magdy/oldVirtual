"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { ChevronRight, Info, X, Plus } from "lucide-react"
import { cn } from "@/lib/utils"

// ─── Shared primitives ────────────────────────────────────────────────────────

function Breadcrumb({ path }: { path: string[] }) {
  return (
    <div className="flex items-center gap-1.5 text-sm text-slate-400 mb-4">
      {path.map((p, i) => (
        <span key={i} className="flex items-center gap-1.5">
          {i > 0 && <ChevronRight className="w-3.5 h-3.5" />}
          <span className={i === path.length - 1 ? "text-slate-600 font-medium" : "hover:text-slate-600 cursor-pointer"}>{p}</span>
        </span>
      ))}
    </div>
  )
}

function Toggle({ checked, onChange }: { checked: boolean; onChange: () => void }) {
  return (
    <button
      onClick={onChange}
      className={cn(
        "relative w-11 h-6 rounded-full transition-colors duration-200 focus:outline-none",
        checked ? "bg-[#006e2f]" : "bg-slate-200"
      )}
    >
      <span className={cn(
        "absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-transform duration-200 flex items-center justify-center",
        checked ? "translate-x-5" : "translate-x-0"
      )}>
        {checked && (
          <svg className="w-3 h-3 text-[#006e2f]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        )}
      </span>
    </button>
  )
}

function SegmentToggle({ options, value, onChange }: { options: string[]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="inline-flex rounded-full border border-slate-200 bg-white p-0.5 text-sm">
      {options.map((opt) => (
        <button
          key={opt}
          onClick={() => onChange(opt)}
          className={cn(
            "px-5 py-1.5 rounded-full font-medium transition-all",
            value === opt ? "bg-slate-700 text-white shadow-sm" : "text-slate-500 hover:text-slate-700"
          )}
        >
          {opt}
        </button>
      ))}
    </div>
  )
}

function InfoTip({ text }: { text: string }) {
  return (
    <div className="group relative inline-block ml-1">
      <Info className="w-3.5 h-3.5 text-slate-400 cursor-help" />
      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-56 bg-slate-800 text-white text-xs rounded-lg px-3 py-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
        {text}
      </div>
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
  return (
    <input
      defaultValue={defaultValue}
      placeholder={placeholder}
      className="w-full px-3 py-2 text-sm text-slate-700 border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#006e2f]/20 focus:border-[#006e2f] transition-colors"
    />
  )
}

function Select({ options, defaultValue }: { options: string[]; defaultValue?: string }) {
  return (
    <select
      defaultValue={defaultValue}
      className="w-full px-3 py-2 text-sm text-slate-700 border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#006e2f]/20 focus:border-[#006e2f] appearance-none cursor-pointer transition-colors"
      style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%2394a3b8' stroke-width='2'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' d='M19 9l-7 7-7-7'/%3E%3C/svg%3E")`, backgroundRepeat: "no-repeat", backgroundPosition: "right 10px center", backgroundSize: "16px", paddingRight: "36px" }}
    >
      {options.map(o => <option key={o}>{o}</option>)}
    </select>
  )
}

function SectionDivider({ label }: { label: string }) {
  return (
    <div className="py-3 px-6 bg-slate-50 border-y border-slate-100">
      <span className="text-[10px] font-bold tracking-widest uppercase text-slate-400">{label}</span>
    </div>
  )
}

// ─── Tab: Company Information ─────────────────────────────────────────────────

function CompanyInformation() {
  return (
    <div className="max-w-xl space-y-5 py-6">
      <div>
        <FieldLabel label="Name" required />
        <Input defaultValue="Acme Corp" />
      </div>
      <div>
        <FieldLabel label="Industry" required />
        <Select options={["Technology", "Design", "Marketing", "Finance", "Healthcare", "Other"]} defaultValue="Technology" />
      </div>
      <div>
        <FieldLabel label="Address" />
        <textarea
          className="w-full px-3 py-2 text-sm text-slate-700 border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#006e2f]/20 focus:border-[#006e2f] transition-colors resize-none h-20"
        />
      </div>
      <div>
        <FieldLabel label="Logo" />
        <div className="flex items-center gap-3">
          <label className="cursor-pointer px-3 py-1.5 text-sm border border-slate-300 rounded-lg bg-white hover:bg-slate-50 text-slate-600 transition-colors">
            Choose File
            <input type="file" className="hidden" accept="image/*" />
          </label>
          <span className="text-sm text-slate-400">No file chosen</span>
        </div>
        <p className="text-xs text-slate-400 mt-1.5">File size limit: 1 MB</p>
      </div>
      <div>
        <FieldLabel label="Tax ID" info="Your organization's tax identification number" />
        <Input placeholder="Enter tax ID" />
      </div>
      <div>
        <FieldLabel label="Currency" required />
        <Select options={["USD - United States Dollar", "EUR - Euro", "GBP - British Pound", "JPY - Japanese Yen"]} defaultValue="USD - United States Dollar" />
      </div>
      <div>
        <FieldLabel label="Start Week On" required />
        <Select options={["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]} defaultValue="Monday" />
      </div>
      <div>
        <FieldLabel label="Time Zone" required />
        <Select
          options={["(GMT-12:00) International Date Line West", "(GMT-08:00) America/Los_Angeles", "(GMT-07:00) America/Denver", "(GMT-06:00) America/Chicago", "(GMT-05:00) America/New_York", "(GMT+00:00) UTC", "(GMT+01:00) Europe/London", "(GMT+02:00) Europe/Berlin"]}
          defaultValue="(GMT-06:00) America/Denver"
        />
        <p className="text-xs text-slate-400 mt-1.5 flex items-center gap-1">
          <Info className="w-3 h-3" />
          Please read the support article about the{" "}
          <a href="#" className="text-[#006e2f] hover:underline">effects of changing time zones.</a>
        </p>
      </div>
      <div className="flex items-center gap-3 pt-2">
        <button className="px-5 py-2 text-sm font-medium border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 transition-colors">Cancel</button>
        <button className="px-5 py-2 text-sm font-semibold bg-[#006e2f] text-white rounded-lg hover:bg-[#005a26] transition-colors">Save</button>
      </div>
    </div>
  )
}

// ─── Tab: Security & Log In ────────────────────────────────────────────────────

function SecurityLogin() {
  const [activeSection, setActiveSection] = useState<"sso" | "2fa">("2fa")
  const [twoFaRequired, setTwoFaRequired] = useState(false)
  const [scimEnabled, setScimEnabled] = useState(false)
  const [showUpgradeBanner, setShowUpgradeBanner] = useState(true)

  return (
    <div className="flex gap-0 min-h-[400px]">
      {/* Sub-nav */}
      <div className="w-56 shrink-0 border-r border-slate-100 py-6 pr-4 space-y-1">
        {[
          { key: "sso", label: "Single Sign-on & SCIM", premium: true },
          { key: "2fa", label: "Two-factor authentication" },
        ].map(({ key, label, premium }) => (
          <button
            key={key}
            onClick={() => setActiveSection(key as "sso" | "2fa")}
            className={cn(
              "w-full text-left text-sm px-3 py-2 rounded-lg transition-colors flex items-center gap-2",
              activeSection === key ? "text-[#006e2f] font-semibold border-l-2 border-[#006e2f] rounded-none pl-3" : "text-slate-500 hover:text-slate-700"
            )}
          >
            {label}
            {premium && <span className="text-amber-500">★</span>}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 py-6 pl-8">
        <AnimatePresence mode="wait">
          {activeSection === "2fa" && (
            <motion.div key="2fa" initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="space-y-4">
              <div>
                <FieldLabel label="Require Two-Factor Authentication" info="An extra layer of security requiring a code from the user's phone on untrusted devices." />
                <p className="text-sm text-slate-500 mb-4">Two-factor authentication is an extra layer of security that requires users to enter a code from their phone when logging into their account from an untrusted device.</p>
                <div className="flex items-center gap-3">
                  <SegmentToggle options={["Not required", "Required"]} value={twoFaRequired ? "Required" : "Not required"} onChange={(v) => setTwoFaRequired(v === "Required")} />
                </div>
              </div>
            </motion.div>
          )}

          {activeSection === "sso" && (
            <motion.div key="sso" initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="space-y-6">
              {showUpgradeBanner && (
                <div className="flex items-center justify-between gap-4 bg-blue-50 border border-blue-100 rounded-xl px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center text-blue-600 shrink-0">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" strokeLinecap="round" strokeLinejoin="round" /></svg>
                    </div>
                    <p className="text-sm text-blue-700">An enterprise plan is required to enable single sign-on. Upgrade to try it out today.</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button className="px-4 py-1.5 text-sm font-semibold bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">Upgrade plan</button>
                    <button onClick={() => setShowUpgradeBanner(false)} className="p-1 text-blue-400 hover:text-blue-600"><X className="w-4 h-4" /></button>
                  </div>
                </div>
              )}

              <div>
                <FieldLabel label="Single Sign-On" info="Allow team members to authenticate using company accounts via SAML." />
                <p className="text-sm text-slate-500 mb-4">If you use Microsoft Azure, Google Workspace, OneLogin, or a similar SAML compatible service you can allow your team members to authenticate using their company accounts.</p>
                <h4 className="text-base font-semibold text-slate-700 mb-3">Configure SSO (single sign-on)</h4>
                <button className="px-5 py-2 text-sm font-semibold bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors">Configure SSO</button>
              </div>

              <div className="border-t border-slate-100 pt-6">
                <FieldLabel label="SCIM Integration" />
                <p className="text-sm text-slate-500 mb-4">If you use Microsoft Azure, you can enable SCIM provisioning to automate user management and synchronization.</p>
                <div className="flex items-start gap-3 mb-4">
                  <Toggle checked={scimEnabled} onChange={() => setScimEnabled(!scimEnabled)} />
                  <div>
                    <p className="text-sm font-medium text-slate-700">Enable SCIM</p>
                    <p className="text-xs text-slate-400 mt-0.5">Once enabled, the Identity Provider (IdP) setup must be completed before SCIM provisioning is ready to use.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 bg-blue-50 border border-blue-100 rounded-xl px-4 py-3">
                  <Info className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                  <p className="text-sm text-blue-700">If you need help, check our <a href="#" className="underline">support article</a> for specific instructions.</p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

// ─── Tab: Projects & To-Dos ───────────────────────────────────────────────────

const PROJECTS_LIST = [
  "Amina with Amplified", "Bana Properties", "Bella Jeffrey with Phil Special Campaign",
  "Dina with TRACI", "Haneen & Amina with Amplified", "Hiba with Chris", "Jack's Project",
  "Mazen With Rachel & Mike", "Mo with Yesenia", "Preston with Abdul",
  "Production Project / Josh", "Production with Malak", "Sarah with Brandon",
]

function ProjectsTodos() {
  const [activeSection, setActiveSection] = useState("complete-todos")
  const [completeTodos, setCompleteTodos] = useState("Everyone")
  const [manageTodos, setManageTodos] = useState("Everyone")
  const [defaultRole, setDefaultRole] = useState("Member")
  const [globalTracking, setGlobalTracking] = useState(true)
  const [projectTracking, setProjectTracking] = useState<Record<string, boolean>>(
    Object.fromEntries(PROJECTS_LIST.map(p => [p, true]))
  )
  const [searchProjects, setSearchProjects] = useState("")
  const [showAddTodo, setShowAddTodo] = useState(false)
  const [todos, setTodos] = useState<{ name: string; projects: string[] }[]>([])
  const [newTodoName, setNewTodoName] = useState("")

  const subNav = [
    { key: "default-role", label: "Default project role" },
    { key: "complete-todos", label: "Complete to-dos" },
    { key: "manage-todos", label: "Manage to-dos" },
    { key: "allow-tracking", label: "Allow project tracking" },
    { key: "global-todos", label: "Global to-dos" },
  ]

  const filteredProjects = PROJECTS_LIST.filter(p => p.toLowerCase().includes(searchProjects.toLowerCase()))

  return (
    <div className="flex gap-0 min-h-[400px]">
      <div className="w-56 shrink-0 border-r border-slate-100 py-6 pr-4 space-y-1">
        {subNav.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setActiveSection(key)}
            className={cn(
              "w-full text-left text-sm px-3 py-2 transition-colors flex items-center",
              activeSection === key ? "text-[#006e2f] font-semibold border-l-2 border-[#006e2f] rounded-none pl-3" : "text-slate-500 hover:text-slate-700 rounded-lg"
            )}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="flex-1 py-6 pl-8">
        <AnimatePresence mode="wait">
          {activeSection === "default-role" && (
            <motion.div key="default-role" initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="space-y-4 max-w-md">
              <FieldLabel label="Default Project Role" info="The default role assigned to members when added to a project." />
              <p className="text-sm text-slate-500">Set the default role for members when they are added to a new project.</p>
              <Select options={["Member", "Manager", "Viewer"]} defaultValue={defaultRole} />
              <button className="px-5 py-2 text-sm font-semibold bg-[#006e2f] text-white rounded-lg hover:bg-[#005a26] transition-colors">Save</button>
            </motion.div>
          )}

          {activeSection === "complete-todos" && (
            <motion.div key="complete-todos" initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="space-y-4">
              <FieldLabel label="Permission to Complete To-Dos" info="Who can mark tasks/to-dos as complete within projects." />
              <p className="text-sm text-slate-500">Allow tasks/to-dos completion within projects for everyone (role: users) or management only (roles: org owner and org managers)</p>
              <div>
                <FieldLabel label="Default" />
                <SegmentToggle options={["Everyone", "Management Only"]} value={completeTodos} onChange={setCompleteTodos} />
              </div>
            </motion.div>
          )}

          {activeSection === "manage-todos" && (
            <motion.div key="manage-todos" initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="space-y-4">
              <FieldLabel label="Permission to Manage To-Dos" info="Who can create, edit, and delete tasks/to-dos." />
              <p className="text-sm text-slate-500">Allow tasks/to-dos to be managed (create, edit, delete) by everyone (role: users) or management only (roles: org owner and org managers)</p>
              <div>
                <FieldLabel label="Default" />
                <SegmentToggle options={["Everyone", "Management Only"]} value={manageTodos} onChange={setManageTodos} />
              </div>
            </motion.div>
          )}

          {activeSection === "allow-tracking" && (
            <motion.div key="allow-tracking" initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="space-y-5">
              <div>
                <FieldLabel label="Allow Project Tracking" info="When disabled, members must select a to-do before tracking time." />
                <p className="text-sm text-slate-500 mb-3">When enabled, members will be allowed to track time directly to the project. Disabling this setting will set a restriction to time tracking, requiring members to select a to-do before they can begin tracking time.</p>
                <div className="flex items-center gap-2">
                  <FieldLabel label="Global" />
                  <Toggle checked={globalTracking} onChange={() => setGlobalTracking(!globalTracking)} />
                </div>
              </div>

              <div className="border-t border-slate-100 pt-4">
                <div className="flex items-center justify-between mb-1">
                  <div>
                    <h4 className="text-sm font-semibold text-slate-700">Individual settings</h4>
                    <p className="text-xs text-slate-400">Override the organization default for specific projects</p>
                  </div>
                  <div className="relative">
                    <input
                      value={searchProjects}
                      onChange={e => setSearchProjects(e.target.value)}
                      placeholder="Search projects"
                      className="pl-8 pr-4 py-1.5 text-sm border border-slate-200 rounded-full bg-white focus:outline-none focus:ring-2 focus:ring-[#006e2f]/20 focus:border-[#006e2f] w-44"
                    />
                    <svg className="absolute left-2.5 top-2 w-3.5 h-3.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" strokeLinecap="round" /></svg>
                  </div>
                </div>

                <div className="border border-slate-100 rounded-xl overflow-hidden mt-3">
                  <div className="grid grid-cols-[1fr_100px_80px] text-[10px] font-bold uppercase tracking-widest text-slate-400 px-4 py-2.5 border-b border-slate-100 bg-slate-50">
                    <span>Project</span>
                    <span>Tasks</span>
                    <span></span>
                  </div>
                  <div className="divide-y divide-slate-50 max-h-80 overflow-y-auto">
                    {filteredProjects.map(p => (
                      <div key={p} className="grid grid-cols-[1fr_100px_80px] items-center px-4 py-3 hover:bg-slate-50 transition-colors">
                        <div className="flex items-center gap-2.5">
                          <input type="checkbox" className="w-3.5 h-3.5 accent-[#006e2f]" />
                          <span className="text-sm text-slate-700">{p}</span>
                        </div>
                        <span className="text-sm text-slate-500">0</span>
                        <div className="flex justify-end">
                          <Toggle checked={projectTracking[p]} onChange={() => setProjectTracking(prev => ({ ...prev, [p]: !prev[p] }))} />
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-100">
                    <span className="text-xs text-slate-400">Showing {filteredProjects.length} of {PROJECTS_LIST.length} projects</span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeSection === "global-todos" && (
            <motion.div key="global-todos" initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <FieldLabel label="Global To-Dos" />
                  <p className="text-sm text-slate-500 max-w-xl">Global to-dos can be added to any project. Once added to a project, all members of the project can track time to them, and they cannot be marked as complete so they'll always be visible.</p>
                </div>
                <button onClick={() => setShowAddTodo(true)} className="shrink-0 flex items-center gap-1.5 px-4 py-2 text-sm font-semibold bg-[#006e2f] text-white rounded-lg hover:bg-[#005a26] transition-colors">
                  <Plus className="w-4 h-4" /> Add a global to-do
                </button>
              </div>

              <div className="border border-slate-100 rounded-xl overflow-hidden">
                <div className="grid grid-cols-2 text-[10px] font-bold uppercase tracking-widest text-slate-400 px-4 py-2.5 border-b border-slate-100 bg-slate-50">
                  <span>Name</span>
                  <span>Projects</span>
                </div>
                {todos.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-16 gap-3">
                    <div className="w-14 h-14 rounded-full bg-slate-100 flex items-center justify-center">
                      <svg className="w-7 h-7 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                    </div>
                    <p className="text-base font-semibold text-slate-600">Add global to-dos</p>
                    <p className="text-sm text-slate-400">Create global to-dos and easily add them to multiple projects</p>
                  </div>
                ) : (
                  <div className="divide-y divide-slate-50">
                    {todos.map(t => (
                      <div key={t.name} className="grid grid-cols-2 items-center px-4 py-3">
                        <span className="text-sm text-slate-700">{t.name}</span>
                        <span className="text-sm text-slate-400">{t.projects.length} projects</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Add todo modal */}
              <AnimatePresence>
                {showAddTodo && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4"
                    onClick={() => setShowAddTodo(false)}
                  >
                    <motion.div
                      initial={{ scale: 0.95, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.95, opacity: 0 }}
                      className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl"
                      onClick={e => e.stopPropagation()}
                    >
                      <div className="flex items-center justify-between mb-5">
                        <h3 className="text-base font-bold text-slate-800">Add a global to-do</h3>
                        <button onClick={() => setShowAddTodo(false)} className="p-1 text-slate-400 hover:text-slate-600"><X className="w-4 h-4" /></button>
                      </div>
                      <div className="space-y-4">
                        <div>
                          <FieldLabel label="Name" required />
                          <Input placeholder="Name this to-do" />
                        </div>
                        <div>
                          <FieldLabel label="Projects Selected" />
                          <Input placeholder="Select projects" />
                        </div>
                        <div className="flex items-start gap-2.5 bg-blue-50 border border-blue-100 rounded-xl px-3 py-3">
                          <Info className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                          <p className="text-xs text-blue-700">All members added to selected projects will be able to track time to global to-dos</p>
                        </div>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input type="checkbox" className="w-3.5 h-3.5 accent-[#006e2f]" />
                          <span className="text-sm text-slate-600">Add all future projects</span>
                          <InfoTip text="Automatically add this to-do to all future projects" />
                        </label>
                      </div>
                      <div className="flex items-center justify-end gap-3 mt-6">
                        <button onClick={() => setShowAddTodo(false)} className="px-4 py-2 text-sm font-medium border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 transition-colors">Cancel</button>
                        <button
                          onClick={() => { setTodos(prev => [...prev, { name: newTodoName || "New to-do", projects: [] }]); setShowAddTodo(false); setNewTodoName("") }}
                          className="px-4 py-2 text-sm font-semibold bg-[#006e2f] text-white rounded-lg hover:bg-[#005a26] transition-colors"
                        >
                          Save
                        </button>
                      </div>
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

// ─── Tab: Permissions ──────────────────────────────────────────────────────────

const ROLE_PERMISSIONS = [
  {
    section: "ORGANIZATION",
    items: [
      { label: "Change org level permissions (view and edit permissions tab)", orgManager: false, projectManager: null, projectViewer: null, custom: null },
    ],
  },
  {
    section: "MEMBERS",
    items: [
      { label: "Invite members or create member accounts", orgManager: true, projectManager: null, projectViewer: null, custom: null },
    ],
  },
  {
    section: "ACTIVITY",
    items: [
      { label: "View screenshots/activity for other members", orgManager: true, projectManager: true, projectViewer: true, custom: null },
    ],
  },
  {
    section: "FINANCIALS",
    items: [
      { label: "Manage financials", orgManager: false, projectManager: null, projectViewer: null, custom: null },
    ],
  },
]

const TEAM_PERMISSIONS = [
  { label: "Approve timesheets", checked: true, notify: false },
  { label: "Approve time off requests", checked: true, notify: false },
  { label: "Approve & deny manual time requests", checked: true, notify: true },
  { label: "Schedule shifts", checked: true, notify: false },
  { label: "Weekly time limit notifications", checked: false, notify: false },
  { label: "Receive work break issue notifications", checked: false, notify: false },
  { label: "Create and remove team's projects", checked: true, notify: false },
  { label: "Edit team members and project roles", checked: true, notify: false },
  { label: "Receive job enter/exit notifications", checked: true, notify: false },
  { label: "View screenshots/activities for other members", checked: true, notify: false },
  { label: "Manage financials", checked: false, notify: false },
]

function PermissionCell({ value }: { value: boolean | null }) {
  if (value === null) return <span className="text-slate-300 text-base font-light select-none">—</span>
  return (
    <input
      type="checkbox"
      defaultChecked={value}
      className="w-4 h-4 accent-[#006e2f] cursor-pointer"
    />
  )
}

function Permissions() {
  const [activeSection, setActiveSection] = useState("role-permissions")
  const [teamPerms, setTeamPerms] = useState(TEAM_PERMISSIONS)
  const [allowTeamLeads, setAllowTeamLeads] = useState(true)

  return (
    <div className="flex gap-0 min-h-[400px]">
      <div className="w-56 shrink-0 border-r border-slate-100 py-6 pr-4 space-y-1">
        {[
          { key: "role-permissions", label: "Role permissions" },
          { key: "team-permissions", label: "Team permissions" },
        ].map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setActiveSection(key)}
            className={cn(
              "w-full text-left text-sm px-3 py-2 transition-colors",
              activeSection === key ? "text-[#006e2f] font-semibold border-l-2 border-[#006e2f] rounded-none pl-3" : "text-slate-500 hover:text-slate-700 rounded-lg"
            )}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="flex-1 py-6 pl-8 overflow-x-auto">
        <AnimatePresence mode="wait">
          {activeSection === "role-permissions" && (
            <motion.div key="role" initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}>
              <div className="min-w-[600px]">
                <div className="grid grid-cols-[2fr_1fr_1fr_1fr_1fr] text-xs font-semibold text-slate-500 pb-3 border-b border-slate-100 mb-0">
                  <span></span>
                  {["Org Manager", "Project Manager", "Project Viewer", "Custom role"].map(h => (
                    <span key={h} className="text-center flex items-center justify-center gap-1">
                      {h}
                      {h !== "Custom role" && <InfoTip text={`Permissions for ${h}`} />}
                    </span>
                  ))}
                </div>

                {ROLE_PERMISSIONS.map(group => (
                  <div key={group.section}>
                    <div className="grid grid-cols-[2fr_1fr_1fr_1fr_1fr] bg-slate-50 border-y border-slate-100 py-2 my-0">
                      <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 px-2">{group.section}</span>
                      {[null, null, null, null].map((_, i) => <span key={i} />)}
                    </div>
                    {group.items.map(item => (
                      <div key={item.label} className="grid grid-cols-[2fr_1fr_1fr_1fr_1fr] items-center py-3.5 border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                        <span className="text-sm text-slate-600 pr-4">{item.label}</span>
                        {[item.orgManager, item.projectManager, item.projectViewer, item.custom].map((v, i) => (
                          <div key={i} className="flex justify-center"><PermissionCell value={v} /></div>
                        ))}
                      </div>
                    ))}
                  </div>
                ))}

                <div className="grid grid-cols-[2fr_1fr_1fr_1fr_1fr] items-center mt-4 bg-slate-50 rounded-xl p-3 border border-slate-100">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Legend</span>
                  <div className="col-span-4 flex items-center gap-5 justify-center flex-wrap">
                    {[
                      { el: <input type="checkbox" defaultChecked className="w-4 h-4 accent-[#006e2f]" />, label: "ON" },
                      { el: <input type="checkbox" defaultChecked disabled className="w-4 h-4 accent-slate-300" />, label: "Default setting" },
                      { el: <input type="checkbox" className="w-4 h-4" />, label: "OFF" },
                      { el: <span className="text-slate-300 text-lg font-light">—</span>, label: "Not available" },
                    ].map(({ el, label }) => (
                      <div key={label} className="flex items-center gap-1.5 text-xs text-slate-500">
                        {el} {label}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeSection === "team-permissions" && (
            <motion.div key="team" initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="space-y-5">
              <div>
                <FieldLabel label="Team Permission Structure" info="Allow Team leads to view all members on a project." />
                <p className="text-sm text-slate-500 mb-4">When teams are assigned to projects, allow Team leads to view all members on the project including names, screenshots, activity, timesheets (even for members not on their team).</p>
                <div className="flex items-center gap-2.5">
                  <Toggle checked={allowTeamLeads} onChange={() => setAllowTeamLeads(!allowTeamLeads)} />
                  <span className="text-sm text-slate-600">Allow Team leads to manage projects</span>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-4">
                <h4 className="text-sm font-semibold text-slate-700 mb-1">General settings</h4>
                <p className="text-sm text-slate-400 mb-4">Adjust all Team lead permissions with the general settings below</p>

                <div className="border border-slate-100 rounded-xl overflow-hidden">
                  <div className="grid grid-cols-[1fr_140px_160px] text-[10px] font-bold uppercase tracking-widest text-slate-400 px-4 py-2.5 border-b border-slate-100 bg-slate-50">
                    <span>Team lead permissions</span>
                    <span className="text-center flex items-center justify-center gap-1">Teams <InfoTip text="Applies to team-level settings" /></span>
                    <span className="text-center">Only notify Team leads</span>
                  </div>
                  <div className="divide-y divide-slate-50">
                    {teamPerms.map((perm, i) => (
                      <div key={perm.label} className="grid grid-cols-[1fr_140px_160px] items-center px-4 py-3 hover:bg-slate-50 transition-colors">
                        <div className="flex items-center gap-2.5">
                          <input
                            type="checkbox"
                            checked={perm.checked}
                            onChange={() => setTeamPerms(prev => prev.map((p, j) => j === i ? { ...p, checked: !p.checked } : p))}
                            className="w-3.5 h-3.5 accent-[#006e2f] cursor-pointer"
                          />
                          <span className="text-sm text-slate-700">{perm.label}</span>
                        </div>
                        <div className="flex justify-center" />
                        <div className="flex justify-center">
                          <Toggle
                            checked={perm.notify}
                            onChange={() => setTeamPerms(prev => prev.map((p, j) => j === i ? { ...p, notify: !p.notify } : p))}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────────

const TABS = [
  { key: "company", label: "Company Information" },
  { key: "security", label: "Security & Log In" },
  { key: "projects", label: "Projects & To-Dos" },
  { key: "permissions", label: "Permissions" },
]

export function OrganizationSettingsPage() {
  const [activeTab, setActiveTab] = useState("company")

  const activeTabLabel = TABS.find(t => t.key === activeTab)?.label ?? ""

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <Breadcrumb path={["Settings", "Organization", activeTabLabel]} />

      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-[#eaedff] rounded-xl flex items-center justify-center">
          <svg className="w-5 h-5 text-[#006e2f]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 21h16.5M4.5 3h15M5.25 3v18m13.5-18v18M9 6.75h1.5m-1.5 3h1.5m-1.5 3h1.5m3-6H15m-1.5 3H15m-1.5 3H15M9 21v-3.375c0-.621.504-1.125 1.125-1.125h3.75c.621 0 1.125.504 1.125 1.125V21" />
          </svg>
        </div>
        <h1 className="text-2xl font-extrabold text-[#131b2e]">Organization</h1>
      </div>

      {/* Tabs */}
      <div className="border-b border-slate-100 mb-0">
        <div className="flex gap-0">
          {TABS.map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={cn(
                "px-5 py-3 text-[11px] font-bold uppercase tracking-widest transition-colors border-b-2 -mb-px",
                activeTab === tab.key
                  ? "text-[#006e2f] border-[#006e2f]"
                  : "text-slate-400 border-transparent hover:text-slate-600"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab content */}
      <div className="bg-white rounded-b-2xl border border-t-0 border-slate-100 px-8 min-h-[500px]">
        <AnimatePresence mode="wait">
          <motion.div key={activeTab} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
            {activeTab === "company" && <CompanyInformation />}
            {activeTab === "security" && <SecurityLogin />}
            {activeTab === "projects" && <ProjectsTodos />}
            {activeTab === "permissions" && <Permissions />}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}
