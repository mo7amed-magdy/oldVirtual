"use client"

import { useEffect, useRef, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { cn } from "@/lib/utils"
import { Tab, SetupData } from "./types"
import { MOCK_MEMBERS } from "./data"
import { SetupModal } from "./components/SetupModal"
import { TimesheetPreviewCard } from "./components/TimesheetPreviewCard"
import { ManualTimeContent } from "./components/ManualTimeContent"
import { getMembers, getTimesheets } from "@/lib/api"

export function TimesheetsApprovalsContent() {
  const [activeTab, setActiveTab] = useState<Tab>("timesheets")
  const [showSetupModal, setShowSetupModal] = useState(false)
  const [members, setMembers] = useState(MOCK_MEMBERS)
  const [timesheetCount, setTimesheetCount] = useState(0)
  const fetchedRef = useRef(false)

  useEffect(() => {
    if (fetchedRef.current) return
    fetchedRef.current = true
    getMembers()
      .then((rows: any[]) => {
        if (!rows?.length) return
        setMembers(
          rows.map((r) => ({
            id: r.id,
            name: r.name || `${r.first_name || ""} ${r.last_name || ""}`.trim(),
            email: r.email || "",
            avatar: r.avatar || r.name?.slice(0, 2).toUpperCase() || "??",
            color: r.color || "#64748b",
          })),
        )
      })
      .catch(() => {})
    getTimesheets()
      .then((rows: any[]) => setTimesheetCount(Array.isArray(rows) ? rows.length : 0))
      .catch(() => {})
  }, [])

  const handleSave = (data: SetupData) => {
    console.log("Setup saved:", data)
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Tabs */}
      <div className="border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-6">
          <div className="flex gap-6">
            <button
              onClick={() => setActiveTab("timesheets")}
              className={cn(
                "py-4 text-xs font-semibold uppercase tracking-wider border-b-2 transition-colors",
                activeTab === "timesheets"
                  ? "border-blue-500 text-blue-500"
                  : "border-transparent text-slate-500 hover:text-slate-700"
              )}
            >
              TIMESHEETS
            </button>
            <button
              onClick={() => setActiveTab("manual-time")}
              className={cn(
                "py-4 text-xs font-semibold uppercase tracking-wider border-b-2 transition-colors",
                activeTab === "manual-time"
                  ? "border-blue-500 text-blue-500"
                  : "border-transparent text-slate-500 hover:text-slate-700"
              )}
            >
              MANUAL TIME REQUESTS
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-5xl mx-auto px-6 py-12">
        <AnimatePresence mode="wait">
          {activeTab === "timesheets" ? (
            <motion.div
              key="timesheets"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="space-y-8"
            >
              {/* Header */}
              <div className="text-center max-w-xl mx-auto">
                <h1 className="text-2xl font-normal text-slate-700 mb-4">Timesheet approvals</h1>
                <p className="text-sm text-slate-500 leading-relaxed">
                  Enable timesheet approvals for any team member. They&apos;ll get alerts to submit timesheets after the pay period ends, and managers will be notified to review once they&apos;re ready. Approved timesheets can be paid automatically or manually.
                </p>
                <p className="mt-2 text-xs text-slate-400">Current timesheets in system: {timesheetCount}</p>
              </div>

              {/* Preview Card */}
              <TimesheetPreviewCard member={members[0]} />

              {/* Set it up button */}
              <div className="flex justify-center">
                <button
                  onClick={() => setShowSetupModal(true)}
                  className="px-6 py-2.5 text-sm font-medium text-white bg-blue-500 rounded-lg hover:bg-blue-600 transition-colors"
                >
                  Set it up
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="manual-time"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <ManualTimeContent />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Setup Modal */}
      <SetupModal
        open={showSetupModal}
        members={members}
        onClose={() => setShowSetupModal(false)}
        onSave={handleSave}
      />
    </div>
  )
}
