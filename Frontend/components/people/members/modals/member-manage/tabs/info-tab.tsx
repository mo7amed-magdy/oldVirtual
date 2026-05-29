"use client"

import { MODAL_INPUT, MODAL_LABEL } from "@/constants/people/members"
import { cn } from "@/lib/utils"
import type { TabProps } from "../types"

export function InfoTab({ state, setState }: TabProps) {
  return (
    <div className="space-y-6">
      <section>
        <h3 className="mb-3 text-sm font-bold text-slate-800">Identity</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={MODAL_LABEL}>Employee ID</label>
            <input
              type="text"
              placeholder="Optional"
              value={state.employeeId}
              onChange={(e) => setState((s) => ({ ...s, employeeId: e.target.value }))}
              className={MODAL_INPUT}
            />
          </div>
          <div>
            <label className={MODAL_LABEL}>IP address</label>
            <input
              type="text"
              value={state.clientIp || "—"}
              readOnly
              className={cn(MODAL_INPUT, "bg-slate-50 text-slate-600")}
              title="Detected on this device; saved when you click Save changes."
            />
          </div>
          <div className="sm:col-span-2">
            <label className={MODAL_LABEL}>Name</label>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                value={state.editFirst}
                onChange={(e) => setState(s => ({ ...s, editFirst: e.target.value }))}
                className={MODAL_INPUT}
                placeholder="First"
              />
              <input
                type="text"
                value={state.editLast}
                onChange={(e) => setState(s => ({ ...s, editLast: e.target.value }))}
                className={MODAL_INPUT}
                placeholder="Last"
              />
            </div>
          </div>
          <div className="sm:col-span-2">
            <label className={MODAL_LABEL}>Work email</label>
            <input
              type="email"
              value={state.editEmail}
              onChange={(e) => setState(s => ({ ...s, editEmail: e.target.value }))}
              className={MODAL_INPUT}
            />
          </div>
        </div>
      </section>
      <section>
        <h3 className="mb-3 text-sm font-bold text-slate-800">Contact</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className={MODAL_LABEL}>Personal email</label>
            <input
              type="email"
              placeholder="name@example.com"
              value={state.editPersonalEmail}
              onChange={(e) => setState((s) => ({ ...s, editPersonalEmail: e.target.value }))}
              className={MODAL_INPUT}
            />
          </div>
        </div>
      </section>
    </div>
  )
}
