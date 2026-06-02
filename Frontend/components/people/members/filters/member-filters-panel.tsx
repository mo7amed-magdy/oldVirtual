"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { ChevronDown, X, Check } from "lucide-react"
import { cn } from "@/lib/utils"
import { PROJECTS_LIST } from "@/constants/people/members"

const FILTER_SECTIONS = [
  {
    label: "ORGANIZATION",
    fields: [
      { label: "Role",       options: ["All", "Admin", "Manager", "Employee L2", "Employee L1", "Employee L0", "Viewer"] },
      { label: "Projects",   options: ["All", ...PROJECTS_LIST] },
      { label: "Department", options: ["All", "Engineering", "Design", "Backend", "Mobile", "DevOps"] },
    ],
  },
  {
    label: "LOCATION",
    fields: [
      { label: "Work country/region", options: ["All", "United States", "United Kingdom", "Germany", "Canada", "Australia"] },
      { label: "Work state/province", options: ["All", "California", "New York", "Texas", "Florida"] },
      { label: "Home country/region", options: ["All", "United States", "United Kingdom", "Germany", "Canada"] },
    ],
  },
  {
    label: "EMPLOYMENT",
    fields: [
      { label: "Employment type",  options: ["All", "Full-time", "Part-time", "Contractor", "Freelancer"] },
      { label: "In-office/remote", options: ["All", "In-office", "Remote", "Hybrid"] },
      { label: "Team",             options: ["All", "Engineering", "Design", "Backend", "Mobile", "DevOps", "Data"] },
    ],
  },
]

function FilterDropdown({
  label,
  options,
  openKey,
  activeKey,
  setActiveKey,
}: {
  label: string
  options: string[]
  openKey: string
  activeKey: string | null
  setActiveKey: (k: string | null) => void
}) {
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const open = activeKey === openKey

  const selectedLabel =
    selected.size === 0   ? "All"
    : selected.size === 1 ? [...selected][0]!
    :                       `${selected.size} selected`

  const toggle = (opt: string) =>
    setSelected((prev) => {
      const s = new Set(prev)
      s.has(opt) ? s.delete(opt) : s.add(opt)
      return s
    })

  return (
    <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
      {/* trigger — always shows the field label + current value */}
      <button
        onClick={() => setActiveKey(open ? null : openKey)}
        className={cn(
          "flex w-full items-center justify-between px-4 py-3 text-sm transition-colors hover:bg-slate-50",
          open && "border-b border-slate-100"
        )}
      >
        <div className="flex items-baseline gap-2 min-w-0">
          <span className="font-medium text-slate-700 shrink-0">{label}</span>
          {selected.size > 0 && (
            <span className="truncate text-xs text-blue-500 font-medium">{selectedLabel}</span>
          )}
        </div>
        <ChevronDown
          className={cn(
            "h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 ml-2",
            open && "rotate-180"
          )}
        />
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0 }}
            animate={{ height: "auto" }}
            exit={{ height: 0 }}
            transition={{ duration: 0.18, ease: "easeInOut" }}
            style={{ overflow: "hidden" }}
          >
            <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/60 px-4 py-2">
              <button
                className="text-xs font-semibold text-blue-500 hover:text-blue-600"
                onClick={() => setSelected(new Set(options.filter(o => o !== "All")))}
              >
                Select all
              </button>
              <button
                className="text-xs font-semibold text-slate-400 hover:text-slate-600"
                onClick={() => setSelected(new Set())}
              >
                Unselect all
              </button>
            </div>

            {options.map((opt) => {
              const isSelected = opt === "All" ? selected.size === 0 : selected.has(opt)
              return (
                <button
                  key={opt}
                  onClick={() => opt === "All" ? setSelected(new Set()) : toggle(opt)}
                  className={cn(
                    "flex w-full items-center justify-between px-4 py-2.5 text-left text-sm transition-colors",
                    isSelected
                      ? "bg-blue-50 text-blue-700 font-medium"
                      : "text-slate-600 hover:bg-slate-50"
                  )}
                >
                  {opt}
                  {isSelected && <Check className="h-3.5 w-3.5 shrink-0 text-blue-500" />}
                </button>
              )
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export function MemberFiltersPanel({ onClose }: { onClose: () => void }) {
  const [activeKey, setActiveKey] = useState<string | null>(null)

  return (
    <>
      <div className="fixed right-16 top-1/2 -translate-y-1/2 z-50 flex h-[560px] w-[340px] flex-col rounded-2xl border border-slate-200 bg-white shadow-2xl">

        <div className="flex shrink-0 items-center justify-between border-b border-slate-100 px-5 py-4">
          <h2 className="text-base font-bold text-slate-800">Filters</h2>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div
          className="flex-1 overflow-y-auto px-5 py-4"
          style={{ msOverflowStyle: "none", scrollbarWidth: "none" }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="space-y-5">
            {FILTER_SECTIONS.map(({ label, fields }) => (
              <div key={label}>
                <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                  {label}
                </p>
                <div className="space-y-2">
                  {fields.map((field) => (
                    <FilterDropdown
                      key={field.label}
                      openKey={`${label}::${field.label}`}
                      label={field.label}
                      options={field.options}
                      activeKey={activeKey}
                      setActiveKey={setActiveKey}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div
          className="shrink-0 border-t border-slate-100 px-5 py-4 space-y-2"
          onClick={(e) => e.stopPropagation()}
        >
          <button className="w-full rounded-xl bg-blue-500 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-600">
            Apply filters
          </button>
          <button
            className="w-full py-2 text-center text-sm text-slate-400 transition-colors hover:text-slate-600"
            onClick={onClose}
          >
            Clear filters
          </button>
        </div>
      </div>
    </>
  )
} 