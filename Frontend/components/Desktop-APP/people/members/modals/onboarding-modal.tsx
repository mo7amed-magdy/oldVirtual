"use client"

import { useEffect, useMemo, useState } from "react"
import { motion } from "framer-motion"
import { X, Check, Info, Send } from "lucide-react"
import { cn } from "@/lib/utils"
import { Toggle } from "../primitives"
import { getMemberOnboarding, sendMemberOnboardingReminder, type MemberOnboardingRow } from "@/lib/api/member-onboarding"
import { useAuth } from "@/components/Desktop-APP/auth-context"

export function OnboardingModal({ onClose }: { onClose: () => void }) {
  const { user } = useAuth()
  const [showOnboarded, setShowOnboarded] = useState(true)
  const [rows, setRows] = useState<MemberOnboardingRow[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")
  const [sendingReminderForId, setSendingReminderForId] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    setIsLoading(true)
    setError("")
    getMemberOnboarding()
      .then((next) => {
        if (cancelled) return
        setRows(next)
      })
      .catch((err) => {
        if (cancelled) return
        setError(err instanceof Error ? err.message : "Failed to load onboarding data")
      })
      .finally(() => {
        if (cancelled) return
        setIsLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const visible = useMemo(
    () =>
      showOnboarded
        ? rows
        : rows.filter((m) => !m.createdAccount || !m.downloadedApp || !m.trackedTime),
    [rows, showOnboarded],
  )

  async function handleSendReminder(row: MemberOnboardingRow) {
    const allDone = row.createdAccount && row.downloadedApp && row.trackedTime
    if (allDone || sendingReminderForId) return
    setSendingReminderForId(row.id)
    setError("")
    try {
      const updated = await sendMemberOnboardingReminder(row.id, user?.uid)
      setRows((prev) =>
        prev.map((it) =>
          it.id === row.id || it.email.toLowerCase() === row.email.toLowerCase()
            ? { ...it, ...updated, email: row.email }
            : it,
        ),
      )
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send reminder")
    } finally {
      setSendingReminderForId(null)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, y: 8 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95 }}
        transition={{ duration: 0.18 }}
        className="bg-white rounded-2xl w-full max-w-[680px] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between px-6 pt-6 pb-4">
          <div>
            <h2 className="text-xl font-bold text-slate-800">Team onboarding</h2>
            <p className="text-sm text-slate-500 mt-1 max-w-md leading-relaxed">
              See the progress of members invited via email and send reminders to help them get fully onboarded.
            </p>
          </div>
          <button onClick={onClose} className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors mt-1">
            <X className="w-5 h-5 text-slate-400" />
          </button>
        </div>

        <div className="flex items-center gap-3 px-6 pb-4">
          <Toggle checked={showOnboarded} onChange={() => setShowOnboarded((v) => !v)} />
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Show onboarded members</span>
        </div>

        <div className="px-6 pb-2">
          {error && (
            <div className="mb-3 rounded-lg border border-red-100 bg-red-50 px-3 py-2 text-xs text-red-700">
              {error}
            </div>
          )}
          {isLoading ? (
            <div className="py-10 text-center text-sm text-slate-500">Loading onboarding data...</div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-100">
                  {["Member email", "Created account", "Downloaded app", "Tracked time", "Send reminder"].map((h, i) => (
                    <th key={h} className={cn("py-2.5 text-sm text-slate-500 font-normal", i === 0 ? "text-left" : "text-center")}>
                      <div className={cn("flex items-center gap-1", i === 4 ? "justify-center" : i === 0 ? "" : "justify-center")}>
                        {h}
                        {h === "Send reminder"}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {visible.map((m) => {
                  const allDone = m.createdAccount && m.downloadedApp && m.trackedTime
                  const isSending = sendingReminderForId === m.id
                  return (
                    <tr key={m.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-3.5 text-sm text-slate-700">{m.email}</td>
                      {([m.createdAccount, m.downloadedApp, m.trackedTime] as boolean[]).map((done, i) => (
                        <td key={i} className="py-3.5 text-center">
                          {done ? (
                            <Check className="w-5 h-5 text-emerald-500 mx-auto" />
                          ) : (
                            <X className="w-5 h-5 text-red-400 mx-auto" />
                          )}
                        </td>
                      ))}
                      <td className="py-3.5 text-center">
                        <button
                          onClick={() => void handleSendReminder(m)}
                          disabled={allDone || isSending}
                          title={allDone ? "Member is fully onboarded" : "Send reminder"}
                          className={cn(
                            "mx-auto flex items-center justify-center w-8 h-8 rounded-full transition-colors disabled:cursor-not-allowed",
                            allDone || isSending ? "text-slate-300 hover:bg-slate-100" : "text-blue-500 hover:bg-blue-50",
                          )}
                        >
                          <Send className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  )
                })}
                {!visible.length && (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-sm text-slate-500">
                      No onboarding rows found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>

        <div className="px-6 pb-4 pt-3 border-t border-slate-100">
          <div className="text-sm text-slate-500">
            <div className="flex items-center gap-2">
              <Info className="w-4 h-4 text-slate-400 shrink-0" />
              <p>Team members can currently track time in several ways.</p>
            </div>
            <p className="pl-6">
              You can adjust their{" "}
              <span className="text-blue-500 hover:underline cursor-pointer">timer app settings</span> if you&apos;d
              like to record screenshots and activity (desktop app only).
            </p>
          </div>
        </div>

        <div className="flex justify-end px-6 pb-5">
          <button
            onClick={onClose}
            className="px-5 py-2 text-sm text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
          >
            Close
          </button>
        </div>
      </motion.div>
    </motion.div>
  )
}
