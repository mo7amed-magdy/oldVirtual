"use client"

import { Info } from "lucide-react"
import { cn } from "@/lib/utils"
import {
  MODAL_INPUT,
  MODAL_LABEL,
  PAY_PERIODS,
} from "@/constants/people/members"
import { SimpleSelect, Toggle } from "../../../primitives"
import type { TabProps } from "../types"

export function PayBillTab({ member, state, setState }: TabProps) {
  return (
    <div className="space-y-6">
      <div>
        <div className="mb-2 flex items-center gap-1">
          <span className={MODAL_LABEL}>Payment rates</span>
          <Info className="h-3.5 w-3.5 text-slate-400" />
        </div>
        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5">
          <button
            type="button"
            onClick={() => setState(s => ({ ...s, paySegment: "pay" }))}
            className={cn(
              "rounded-md px-4 py-1.5 text-xs font-semibold transition-all",
              state.paySegment === "pay" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500",
            )}
          >
            Pay rate
          </button>
          <button
            type="button"
            onClick={() => setState(s => ({ ...s, paySegment: "bill" }))}
            className={cn(
              "rounded-md px-4 py-1.5 text-xs font-semibold transition-all",
              state.paySegment === "bill" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500",
            )}
          >
            Bill rate
          </button>
        </div>
      </div>
      <div>
        <span className={MODAL_LABEL}>Pay period</span>
        <SimpleSelect
          value={state.payPeriod}
          onChange={(v) => setState(s => ({ ...s, payPeriod: v }))}
          options={PAY_PERIODS}
          portalToBody
        />
      </div>
      <div className="flex flex-wrap items-center gap-3 opacity-60">
        <Toggle checked={false} onChange={() => {}} />
        <span className="text-sm text-slate-600">Require timesheet approval</span>
      </div>
      {state.paySegment === "pay" ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={MODAL_LABEL}>Pay rate</label>
            <div className="flex">
              <input
                type="number"
                min={0}
                step={0.01}
                value={state.payRate}
                onChange={(e) => setState(s => ({ ...s, payRate: e.target.value }))}
                className={cn(MODAL_INPUT, "rounded-r-none border-r-0")}
              />
              <span className="flex items-center rounded-r-lg border border-l-0 border-slate-200 bg-slate-100 px-3 text-xs text-slate-500">
                USD/hr
              </span>
            </div>
          </div>
          <div>
            <label className={MODAL_LABEL}>Effective date</label>
            <input type="date" className={MODAL_INPUT} />
          </div>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={MODAL_LABEL}>Bill rate</label>
            <div className="flex">
              <input type="text" placeholder="0" className={cn(MODAL_INPUT, "rounded-r-none border-r-0")} disabled />
              <span className="flex items-center rounded-r-lg border border-l-0 border-slate-200 bg-slate-100 px-3 text-xs text-slate-500">
                USD/hr
              </span>
            </div>
          </div>
          <div>
            <label className={MODAL_LABEL}>Effective date</label>
            <input type="date" className={MODAL_INPUT} />
          </div>
        </div>
      )}
      <div>
        <h4 className="mb-2 text-sm font-bold text-slate-800">{state.paySegment === "pay" ? "Pay rate history" : "Bill rate history"}</h4>
        <div className="overflow-x-auto rounded-lg border border-slate-200">
          <table className="w-full min-w-md text-left text-xs">
            <thead className="border-b border-slate-100 bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-3 py-2">Status</th>
                <th className="px-3 py-2">Pay period</th>
                <th className="px-3 py-2">Rate</th>
                <th className="px-3 py-2">Type</th>
                <th className="px-3 py-2">Start date</th>
                <th className="px-3 py-2">Note</th>
              </tr>
            </thead>
            <tbody>
              <tr className="text-sm text-slate-600">
                <td className="px-3 py-2">Current</td>
                <td className="px-3 py-2">—</td>
                <td className="px-3 py-2">{member.payment === "No rate set" ? "$0.00" : member.payment.replace("/hr", "")}</td>
                <td className="px-3 py-2">Hourly</td>
                <td className="px-3 py-2">{member.dateAdded}</td>
                <td className="px-3 py-2"> </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
