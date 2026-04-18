"use client"

import { motion } from "framer-motion"
import { Wallet, ExternalLink } from "lucide-react"
import { widgetItemMotion } from "../_shared/motion"

export function BudgetsWidget() {
  const budgets = [
    { client: "Acme Corp", spent: 75, total: "$15,000", remaining: "$3,750" },
    { client: "TechStart", spent: 45, total: "$8,500", remaining: "$4,675" },
    { client: "GlobalFin", spent: 90, total: "$25,000", remaining: "$2,500" },
  ]

  return (
    <motion.div variants={widgetItemMotion} className="bg-white rounded-xl p-6 shadow-[0_8px_24px_-4px_rgba(0,0,0,0.18),0_4px_8px_-2px_rgba(0,0,0,0.12)] border border-slate-100 col-span-2 flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-emerald-500 flex items-center justify-center">
            <Wallet className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-800">Client Budgets</h3>
            <p className="text-xs text-slate-500">Budget utilization</p>
          </div>
        </div>
        <button className="text-sm text-emerald-600 hover:text-emerald-700 font-medium flex items-center gap-1">
          Manage <ExternalLink className="w-3.5 h-3.5" />
        </button>
      </div>
      <div className="flex-1 flex flex-col items-center justify-center">
        <div className="w-full space-y-4">
        {budgets.map((budget, i) => (
          <div key={i}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-slate-700">{budget.client}</span>
              <div className="text-right">
                <span className="text-xs text-slate-500">{budget.remaining} remaining</span>
                <span className="text-xs text-slate-400 ml-2">/ {budget.total}</span>
              </div>
            </div>
            <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${budget.spent}%` }}
                transition={{ duration: 0.6, delay: i * 0.1 }}
                className={`h-full rounded-full ${budget.spent >= 90 ? "bg-red-500" : budget.spent >= 75 ? "bg-amber-500" : "bg-emerald-500"}`}
              />
            </div>
          </div>
        ))}
      </div>
        </div>
    </motion.div>
  )
}

