//dashboard/widget-dropdown.tsx
"use client"

import { useState, useRef, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Settings2, Check, ChevronDown } from "lucide-react"

export interface WidgetConfig {
  category: "Small" | "Large"
  id: string
  label: string
  selected: boolean
  isLarge: boolean
}

interface WidgetDropdownProps {
  widgets: WidgetConfig[]
  onToggleWidget: (id: string) => void
}

export function WidgetDropdown({ widgets, onToggleWidget }: WidgetDropdownProps) {
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const smallWidgets = widgets.filter((w) => w.category === "Small")
  const largeWidgets = widgets.filter((w) => w.category === "Large")
  const selectedCount = widgets.filter((w) => w.selected).length

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-all"
      >
        <Settings2 className="w-4 h-4" />
        <span>Manage Widgets</span>
        <span className="px-1.5 py-0.5 bg-emerald-100 text-emerald-700 text-xs font-semibold rounded">
          {selectedCount}
        </span>
        <ChevronDown
          className={`w-4 h-4 transition-transform ${isOpen ? "rotate-180" : ""}`}
        />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 top-full mt-2 w-[512px] bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden z-50"
          >
            <div className="p-3 border-b border-slate-100 bg-slate-50">
              <div className="grid grid-cols-2 gap-6">
                <div className="border border-slate-200 rounded-lg p-3 bg-white">
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
                    Small Widgets
                  </p>
                  <div className="max-h-64 overflow-y-auto custom-scrollbar">
                    {smallWidgets.map((widget) => (
                      <button
                        key={widget.id}
                        onClick={() => onToggleWidget(widget.id)}
                        className="w-full flex items-center justify-between px-4 py-2.5 hover:bg-white/70 transition-colors"
                      >
                        <span className="text-sm text-slate-700">{widget.label}</span>
                        <div
                          className={`w-5 h-5 rounded-md flex items-center justify-center transition-colors ${
                            widget.selected
                              ? "bg-emerald-500 text-white"
                              : "bg-slate-100 text-transparent"
                          }`}
                        >
                          <Check className="w-3.5 h-3.5" />
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
                <div className="border border-slate-200 rounded-lg p-3 bg-white">
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
                    Large Widgets
                  </p>
                  <div className="max-h-64 overflow-y-auto custom-scrollbar">
                    {largeWidgets.map((widget) => (
                      <button
                        key={widget.id}
                        onClick={() => onToggleWidget(widget.id)}
                        className="w-full flex items-center justify-between px-4 py-2.5 hover:bg-white/70 transition-colors"
                      >
                        <span className="text-sm text-slate-700">{widget.label}</span>
                        <div
                          className={`w-5 h-5 rounded-md flex items-center justify-center transition-colors ${
                            widget.selected
                              ? "bg-emerald-500 text-white"
                              : "bg-slate-100 text-transparent"
                          }`}
                        >
                          <Check className="w-3.5 h-3.5" />
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}


