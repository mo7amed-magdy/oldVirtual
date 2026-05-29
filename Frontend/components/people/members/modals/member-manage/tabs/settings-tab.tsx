"use client"

import { useState } from "react"
import { Info, ChevronDown, Settings } from "lucide-react"
import { Toggle } from "../../../primitives"
import { cn } from "@/lib/utils"
import { MODAL_LABEL } from "@/constants/people/members"
import type { Member } from "@/types/people/members"
import type { TabProps } from "../types"

interface SettingsTabProps extends TabProps {
  member: Member
  removeConfirm: boolean
  setRemoveConfirm: (v: boolean) => void
  busy: boolean
  onRemove: () => void
  onNavigate?: (id: string) => void
  onClose?: () => void
}

const DROPDOWN_BASE = "flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 shadow-sm hover:bg-slate-50 w-48"
const DROPDOWN_ITEM = "w-full px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-50 first:rounded-t-lg last:rounded-b-lg"
const DROPDOWN_MENU = "absolute z-10 mt-1 w-48 rounded-lg border border-slate-200 bg-white shadow-lg"

function Dropdown({ label, value, options, onChange }: {
  label: string
  value: string
  options: string[]
  onChange: (v: string) => void
}) {
  const [open, setOpen] = useState(false)

  return (
    <div>
      <span className={MODAL_LABEL}>{label}</span>
      <div className="relative mt-2">
        <button type="button" onClick={() => setOpen(!open)} className={DROPDOWN_BASE}>
          <span>{value}</span>
          <ChevronDown className="h-4 w-4 text-slate-400" />
        </button>
        {open && (
          <div className={DROPDOWN_MENU}>
            {options.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => { onChange(opt); setOpen(false) }}
                className={DROPDOWN_ITEM}
              >
                {opt}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export function SettingsTab({ member, state, setState, removeConfirm, setRemoveConfirm, busy, onRemove, onNavigate, onClose }: SettingsTabProps) {
  const [resetMessage, setResetMessage] = useState<string | null>(null)

  function handleManageProfileFields() {
    try {
      sessionStorage.setItem("vt-settings-members-pending", JSON.stringify({ tab: "custom" }))
      sessionStorage.setItem("vt-custom-fields-sub", "profile")
    } catch {}
    onNavigate?.("settings-members")
    onClose?.()
  }

  return (
    <div className="flex gap-6">
      <section id="member-time-tracking-settings" className="flex-1">
        <h3 className="mb-4 text-sm font-bold text-slate-800">Time tracking</h3>
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <Toggle
              checked={state.ableToTrack}
              onChange={() => setState(s => ({ ...s, ableToTrack: !s.ableToTrack }))}
            />
            <span className="text-sm text-slate-600">Able to track time</span>
          </div>
          <div className="flex gap-6">
            <div>
              <div className="mb-2">
                <span className={MODAL_LABEL}>Keep idle time</span>
              </div>
              <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5">
                {(["Prompt", "Always", "Never"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setState(s => ({ ...s, idleMode: m }))}
                    className={cn(
                      "rounded-md px-3 py-1.5 text-xs font-semibold",
                      state.idleMode === m ? "bg-white text-slate-900 shadow-sm" : "text-slate-500",
                    )}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>
            <Dropdown
              label="Idle timeout"
              value={state.idleTimeout || "5 min"}
              options={[5, 10, 15, 20, "Custom"].map(o => typeof o === "number" ? `${o} min` : o)}
              onChange={(v) => setState(s => ({ ...s, idleTimeout: v }))}
            />
          </div>
          <div className="flex items-end gap-6">
            <Dropdown
              label="Modify Time (manual time)"
              value={state.manualTime || "Off"}
              options={["Add & Edit", "Off"]}
              onChange={(v) => setState(s => ({ ...s, manualTime: v }))}
            />
            <div className={cn("flex items-center gap-3 self-end pb-2", (state.manualTime || "Off") === "Off" && "opacity-40 pointer-events-none")}>
              <Toggle
                checked={state.requireApproval || false}
                onChange={() => setState(s => ({ ...s, requireApproval: !s.requireApproval }))}
              />
              <span className="text-sm text-slate-600">Require approval</span>
            </div>
          </div>
          <section className="rounded-xl border border-slate-200 bg-slate-50/50 p-4">
            <h3 className="mb-2 text-sm font-bold text-slate-800">Profile fields</h3>
            <p className="mb-3 text-xs text-slate-500">Manage custom profile fields for this member.</p>
            <button
              type="button"
              onClick={handleManageProfileFields}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-800 shadow-sm hover:bg-slate-50"
            >
              <Settings className="h-4 w-4 text-slate-500" />
              Manage profile fields
            </button>
          </section>
        </div>
      </section>

      <div className="w-80 space-y-4">
        <section id="member-reset-password" className="rounded-xl border border-slate-200 bg-slate-50/50 p-4">
          <h3 className="mb-2 text-sm font-bold text-slate-800">Password</h3>
          <p className="mb-3 text-xs text-slate-500">Send a secure link so the member can choose a new password.</p>
          {resetMessage && <p className="mb-2 text-sm text-emerald-700">{resetMessage}</p>}
          <button
            type="button"
            onClick={() => setResetMessage("When outbound email is configured, instructions are sent to the member email on file.")}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-800 shadow-sm hover:bg-slate-50"
          >
            <Info className="h-4 w-4 text-slate-500" />
            Reset password…
          </button>
        </section>

        <section className="rounded-xl border border-red-100 bg-red-50/40 p-4">
          <h3 className="mb-2 text-sm font-bold text-red-900">Remove member</h3>
          <p className="mb-3 text-sm text-red-800/90">
            Permanently remove {member.name} from the organization. This cannot be undone.
          </p>
          {!removeConfirm ? (
            <button
              type="button"
              onClick={() => setRemoveConfirm(true)}
              className="rounded-lg bg-red-600 px-3 py-2 text-sm font-semibold text-white hover:bg-red-700"
            >
              Remove member
            </button>
          ) : (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={onRemove}
                className="rounded-lg bg-red-600 px-3 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
              >
                {busy ? "Removing…" : "Yes, remove permanently"}
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => setRemoveConfirm(false)}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}