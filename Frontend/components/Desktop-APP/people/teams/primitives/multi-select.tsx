"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { X, Check } from "lucide-react"
import { cn } from "@/lib/utils"

interface MultiSelectOption {
  label: string
  value?: string
  meta?: React.ReactNode
}

interface MultiSelectProps {
  placeholder: string
  options: MultiSelectOption[]
  selected: string[]
  onChange: (v: string[]) => void
}

export function MultiSelect({ placeholder, options, selected, onChange }: MultiSelectProps) {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState("")

  const filtered = options.filter((o) => o.label.toLowerCase().includes(search.toLowerCase()))

  function getOptionValue(opt: MultiSelectOption): string {
    return opt.value ?? opt.label
  }

  function toggle(opt: MultiSelectOption) {
    const val = getOptionValue(opt)
    onChange(selected.includes(val) ? selected.filter((x) => x !== val) : [...selected, val])
  }

  function getLabelByValue(val: string): string {
    const opt = options.find((o) => getOptionValue(o) === val)
    return opt?.label ?? val
  }

  return (
    <div className="relative">
      <div
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "w-full min-h-[42px] px-3 py-2 border rounded-lg cursor-pointer hover:border-blue-400 transition-colors flex flex-wrap gap-1 items-center",
          open ? "border-blue-400 ring-1 ring-blue-400" : "border-slate-200"
        )}
      >
        {selected.length === 0 ? (
          <span className="text-sm text-slate-400">{placeholder}</span>
        ) : (
          selected.map((s) => (
            <span
              key={s}
              className="flex items-center gap-1 px-2 py-0.5 bg-blue-50 text-blue-600 rounded-full text-xs font-medium"
            >
              {getLabelByValue(s)}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  onChange(selected.filter((x) => x !== s))
                }}
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))
        )}
      </div>
      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.1 }}
              className="absolute left-0 top-full mt-1 z-20 w-full bg-white rounded-xl border border-slate-100 shadow-lg overflow-hidden"
            >
              <div className="p-2 border-b border-slate-50">
                <input
                  autoFocus
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search"
                  className="w-full px-2 py-1.5 text-sm bg-slate-50 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-400"
                />
              </div>
              <div className="max-h-44 overflow-y-auto py-1">
                {filtered.length === 0 ? (
                  <p className="px-3 py-2 text-sm text-slate-400">No results</p>
                ) : (
                  filtered.map((opt) => {
                    const val = getOptionValue(opt)
                    const isSelected = selected.includes(val)
                    return (
                      <button
                        key={val}
                        type="button"
                        onClick={() => toggle(opt)}
                        className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 transition-colors"
                      >
                        <div
                          className={cn(
                            "w-4 h-4 rounded border-2 flex items-center justify-center shrink-0 transition-colors",
                            isSelected ? "bg-blue-500 border-blue-500" : "border-slate-300"
                          )}
                        >
                          {isSelected && <Check className="w-2.5 h-2.5 text-white" />}
                        </div>
                        {opt.meta && opt.meta}
                        <span className="truncate">{opt.label}</span>
                      </button>
                    )
                  })
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}
