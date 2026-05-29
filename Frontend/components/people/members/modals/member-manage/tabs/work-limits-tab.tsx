"use client"

import { cn } from "@/lib/utils"
import { MODAL_LABEL } from "@/constants/people/members"
import { Toggle } from "../../../primitives"
import type { TabProps } from "../types"

const DAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"]

export function WorkLimitsTab({ state, setState }: TabProps) {
  const disableTracking = state.disableTrackingSpecificDays
  const selectedDays = state.workDays

  const toggleDay = (i: number) =>
    setState(s => ({
      ...s,
      workDays: selectedDays.includes(i) ? selectedDays.filter((d: number) => d !== i) : [...selectedDays, i],
    }))

  return (
    <div className="grid gap-10 lg:grid-cols-2">
      <div className="space-y-4 py-2">
        <div className="flex items-center gap-4 opacity-70">
          <Toggle checked={false} onChange={() => {}} />
          <span className="text-sm py-2 text-slate-600">Use shifts to set work allowance limits</span>
        </div>
        <div className={cn(disableTracking && "opacity-40 pointer-events-none")}>
          <span className={MODAL_LABEL}>Weekly work days</span>
          <p className="mb-4 text-xs text-slate-500">Expected Mon–Fri. Adjustments can follow your schedule policy.</p>
          <div className="flex flex-wrap gap-2">
            {DAYS.map((d, i) => (
              <button
                key={d}
                type="button"
                onClick={() => toggleDay(i)}
                className={cn(
                  "flex h-10 w-10 items-center justify-center rounded-full border-2 text-xs font-semibold transition-colors",
                  selectedDays.includes(i)
                    ? "border-blue-500 bg-blue-500 text-white"
                    : "border-slate-200 bg-white text-slate-500 hover:border-blue-300 hover:text-blue-400",
                )}
              >
                {d}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center justify-between gap-3 rounded-lg border border-slate-100 bg-slate-50/60 px-4 py-3">
          <div className="min-w-0">
            <span className="text-sm font-semibold text-slate-800">Disable time tracking on specific days</span>
            <p className="mt-0.5 text-xs text-slate-500">When on, choose days below where tracking is blocked.</p>
          </div>
          <Toggle
            checked={disableTracking}
            onChange={() => setState(s => ({ ...s, disableTrackingSpecificDays: !s.disableTrackingSpecificDays }))}
          />
        </div>
      </div>

      <div className="space-y-5 py-1">
        <div>
          <label className={MODAL_LABEL}>Weekly limit</label>
          <p className="mb-1 text-xs text-slate-500">Hours allowed to work weekly (this value is saved).</p>
          <div className="flex">
            <input
              type="number"
              min={0}
              step={0.25}
              inputMode="decimal"
              value={state.weeklyLimit}
              onChange={(e) => setState(s => ({ ...s, weeklyLimit: Math.max(0, Number(e.target.value)).toString() }))}
              placeholder="No limit"
              className="peer flex-1 min-w-0 px-3 py-2.5 border border-r-0 border-slate-200 rounded-l-lg text-sm placeholder:text-slate-400 focus:outline-none focus:border-blue-400 transition-colors"
            />
            <span className="px-3 py-2.5 bg-slate-100 border border-l-0 border-slate-200 rounded-r-lg text-sm text-slate-500 whitespace-nowrap peer-focus:border-blue-400 transition-colors">
              hrs/wk
            </span>
          </div>
        </div>
        <div>
          <label className={MODAL_LABEL}>Daily limit</label>
          <p className="mb-1 text-xs text-slate-500">Max hours allowed per day.</p>
          <div className="flex">
            <input
              type="number"
              min={0}
              step={0.25}
              inputMode="decimal"
              value={state.dailyLimit}
              onChange={(e) => setState(s => ({ ...s, dailyLimit: Math.max(0, Number(e.target.value)).toString() }))}
              placeholder="No daily limit"
              className="peer flex-1 min-w-0 px-3 py-2.5 border border-r-0 border-slate-200 rounded-l-lg text-sm placeholder:text-slate-400 focus:outline-none focus:border-blue-400 transition-colors"
            />
            <span className="px-3 py-2.5 bg-slate-100 border border-l-0 border-slate-200 rounded-r-lg text-sm text-slate-500 whitespace-nowrap peer-focus:border-blue-400 transition-colors">
              hrs/day
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}