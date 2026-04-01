"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { ChevronDown, Info } from "lucide-react"
import { cn } from "@/lib/utils"

export const Toggle = ({ checked, onChange }: { checked: boolean; onChange: () => void }) => (
  <button onClick={onChange} className={cn("relative w-11 h-6 rounded-full transition-colors shrink-0", checked ? "bg-[#006e2f]" : "bg-slate-200")}>
    <span className={cn("absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-transform flex items-center justify-center", checked ? "translate-x-5" : "translate-x-0")}>
      {checked && <svg className="w-3 h-3 text-[#006e2f]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" /></svg>}
    </span>
  </button>
)

export const Segment = ({ options, value, onChange }: { options: string[]; value: string; onChange: (v: string) => void }) => (
  <div className="inline-flex rounded-full border border-slate-200 bg-white p-0.5 text-sm">
    {options.map((opt) => (
      <button key={opt} onClick={() => onChange(opt)} className={cn("px-5 py-1.5 rounded-full font-medium transition-all", value === opt ? "bg-slate-700 text-white shadow-sm" : "text-slate-500 hover:text-slate-700")}>{opt}</button>
    ))}
  </div>
)

export const Label = ({ label, required, info }: { label: string; required?: boolean; info?: string }) => (
  <div className="flex items-center gap-1 mb-1.5">
    <label className="text-[11px] font-semibold tracking-widest text-slate-500 uppercase">
      {label}{required && <span className="text-red-400 ml-0.5">*</span>}
    </label>
    {info && (
      <div className="group relative inline-flex items-center">
        <Info className="w-3.5 h-3.5 text-slate-400 cursor-help" />
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-56 bg-slate-800 text-white text-xs rounded-lg px-3 py-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 shadow-lg border border-slate-700">
          {info}
          <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 border-4 border-transparent border-t-slate-800" />
        </div>
      </div>
    )}
  </div>
)

export const Input = (props: React.InputHTMLAttributes<HTMLInputElement | HTMLTextAreaElement> & { isArea?: boolean }) => {
  const className = "w-full px-3 py-2 text-sm text-slate-700 border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#006e2f]/20 focus:border-[#006e2f] transition-colors placeholder:text-slate-300"
  return props.isArea ? <textarea {...(props as any)} className={cn(className, "resize-none h-20")} /> : <input {...props} className={className} />
}

export const Select = ({ options, defaultValue }: { options: string[]; defaultValue?: string }) => {
  const [open, setOpen] = useState(false)
  const [selected, setSelected] = useState(defaultValue ?? options[0])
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
