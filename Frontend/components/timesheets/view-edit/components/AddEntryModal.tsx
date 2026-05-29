"use client"

import { X } from "lucide-react"
import { TimeEntry, AddEntryFormState } from "../types"

interface AddEntryModalProps {
  isOpen: boolean
  form: AddEntryFormState
  memberOptions: { id: string; name: string }[]
  projectOptions: { id: string; name: string }[]
  onClose: () => void
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void
  onChange: (updates: Partial<AddEntryFormState>) => void
}

export function AddEntryModal({
  isOpen,
  form,
  memberOptions,
  projectOptions,
  onClose,
  onSubmit,
  onChange,
}: AddEntryModalProps) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-100 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-xl rounded-xl border border-slate-100 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 p-5">
          <h3 className="text-lg font-semibold text-slate-800">Add time entry</h3>
          <button
            onClick={onClose}
            className="rounded-lg p-2 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>
        <form onSubmit={onSubmit} className="p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="space-y-1.5">
              <span className="text-xs font-medium text-slate-500">Member</span>
              <select
                value={form.memberId}
                onChange={(e) => onChange({ memberId: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#22C55E]/20 focus:border-[#22C55E]"
                required
              >
                <option value="">Select member</option>
                {memberOptions.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1.5">
              <span className="text-xs font-medium text-slate-500">Project</span>
              <select
                value={form.projectId}
                onChange={(e) => onChange({ projectId: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#22C55E]/20 focus:border-[#22C55E]"
                required
              >
                <option value="">Select project</option>
                {projectOptions.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label className="space-y-1.5 block">
            <span className="text-xs font-medium text-slate-500">Task</span>
            <input
              value={form.task}
              onChange={(e) => onChange({ task: e.target.value })}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#22C55E]/20 focus:border-[#22C55E]"
              placeholder="Component refactoring"
              required
            />
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <label className="space-y-1.5 sm:col-span-2">
              <span className="text-xs font-medium text-slate-500">Date</span>
              <input
                type="date"
                value={form.date}
                onChange={(e) => onChange({ date: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#22C55E]/20 focus:border-[#22C55E]"
                required
              />
            </label>
            <label className="space-y-1.5">
              <span className="text-xs font-medium text-slate-500">Start</span>
              <input
                type="time"
                value={form.startTime}
                onChange={(e) => onChange({ startTime: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#22C55E]/20 focus:border-[#22C55E]"
                required
              />
            </label>
            <label className="space-y-1.5">
              <span className="text-xs font-medium text-slate-500">End</span>
              <input
                type="time"
                value={form.endTime}
                onChange={(e) => onChange({ endTime: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#22C55E]/20 focus:border-[#22C55E]"
                required
              />
            </label>
          </div>
          <label className="space-y-1.5 block">
            <span className="text-xs font-medium text-slate-500">Status</span>
            <select
              value={form.status}
              onChange={(e) => onChange({ status: e.target.value as TimeEntry["status"] })}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#22C55E]/20 focus:border-[#22C55E]"
            >
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          </label>
          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-[#22C55E] rounded-lg hover:bg-[#16A34A] transition-colors"
            >
              Save entry
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
