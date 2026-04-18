"use client"

import { motion } from "framer-motion"
import { X } from "lucide-react"
import { SimpleSelect } from "./ui-primitives"
import { PROJECTS_LIST } from "./constants"

export function MemberFiltersPanel({ onClose }: { onClose: () => void }) {
  const filterSections = [
    {
      section: "Organization",
      fields: [
        { label: "ROLE", options: ["All", "Admin", "Manager", "User", "Viewer"] },
        { label: "PROJECTS", options: ["All", ...PROJECTS_LIST] },
        {
          label: "DEPARTMENT",
          options: ["All", "Engineering", "Design", "Backend", "Mobile", "DevOps"],
          badge: "HS People Beta",
        },
      ],
    },
    {
      section: "Location",
      fields: [
        {
          label: "WORK COUNTRY / REGION",
          options: ["All", "United States", "United Kingdom", "Germany", "Canada", "Australia"],
        },
        { label: "WORK STATE / PROVINCE", options: ["All", "California", "New York", "Texas", "Florida"] },
        { label: "HOME COUNTRY / REGION", options: ["All", "United States", "United Kingdom", "Germany", "Canada"] },
        { label: "HOME STATE / PROVINCE", options: ["All", "California", "New York", "Texas"] },
      ],
    },
    {
      section: "Employment",
      fields: [
        { label: "EMPLOYMENT TYPE", options: ["All", "Full-time", "Part-time", "Contractor", "Freelancer"] },
        { label: "IN-OFFICE / REMOTE", options: ["All", "In-office", "Remote", "Hybrid"] },
        { label: "TEAM", options: ["All", "Engineering", "Design", "Backend", "Mobile", "DevOps", "Data"] },
      ],
    },
  ]

  return (
    <motion.div
      initial={{ x: "100%" }}
      animate={{ x: 0 }}
      exit={{ x: "100%" }}
      transition={{ type: "spring", stiffness: 320, damping: 34 }}
      className="fixed right-0 top-0 h-full w-[420px] bg-white shadow-2xl z-50 flex flex-col border-l border-slate-100"
    >
      <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100">
        <div>
          <div className="text-[10px] font-bold text-blue-500 uppercase tracking-wider mb-0.5">FILTERS</div>
          <div className="w-8 h-0.5 bg-blue-500 rounded-full" />
        </div>
        <button onClick={onClose} className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors">
          <X className="w-5 h-5 text-slate-400" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
        {filterSections.map(({ section, fields }) => (
          <div key={section}>
            <h3 className="text-base font-bold text-slate-800 mb-4">{section}</h3>
            <div className="space-y-4">
              {fields.map(({ label, options, badge }) => (
                <div key={label}>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{label}</label>
                    {badge && <span className="text-xs text-slate-400 italic">{badge}</span>}
                  </div>
                  <SimpleSelect value="All" onChange={() => {}} options={options} />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="px-6 py-4 border-t border-slate-100 space-y-3">
        <button
          onClick={onClose}
          className="w-full py-3 bg-blue-500 text-white rounded-xl text-sm font-semibold hover:bg-blue-600 transition-colors"
        >
          Apply filters
        </button>
        <button
          onClick={onClose}
          className="w-full py-2 text-sm text-slate-500 hover:text-slate-700 transition-colors text-center"
        >
          Clear filters
        </button>
      </div>
    </motion.div>
  )
}
