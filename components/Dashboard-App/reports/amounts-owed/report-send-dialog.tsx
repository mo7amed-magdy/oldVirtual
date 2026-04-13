"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/Dashboard-App/ui/button"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/Dashboard-App/ui/dialog"
import { Input } from "@/components/Dashboard-App/ui/input"
import { Textarea } from "@/components/Dashboard-App/ui/textarea"
import {
  AMOUNTS_OWED_SEND_SUBJECT_DEFAULT,
  REPORT_EMAIL_DEFAULT_MESSAGE,
} from "@/constants/reports/report-modals"
import { ReportFileTypeSelect, ReportModalFieldLabel } from "./report-dialog-shared"

export function ReportSendDialog({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (next: boolean) => void
}) {
  const [emails, setEmails] = useState("")
  const [subject, setSubject] = useState(AMOUNTS_OWED_SEND_SUBJECT_DEFAULT)
  const [message, setMessage] = useState(REPORT_EMAIL_DEFAULT_MESSAGE)
  const [fileType, setFileType] = useState("PDF")

  useEffect(() => {
    if (!open) return
    setEmails("")
    setSubject(AMOUNTS_OWED_SEND_SUBJECT_DEFAULT)
    setMessage(REPORT_EMAIL_DEFAULT_MESSAGE)
    setFileType("PDF")
  }, [open])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton
        className="flex max-h-[min(90vh,640px)] w-full max-w-[calc(100%-2rem)] flex-col gap-0 overflow-hidden rounded-lg border-slate-200 p-0 sm:max-w-lg"
      >
        <DialogHeader className="space-y-0 border-b border-slate-100 px-6 pt-6 pr-14 pb-4 text-left">
          <DialogTitle className="text-base font-semibold text-slate-900">Send report</DialogTitle>
        </DialogHeader>

        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5 scrollbar-hide">
          <div className="space-y-1.5">
            <ReportModalFieldLabel required>Email addresses</ReportModalFieldLabel>
            <p className="text-xs text-slate-500">Separate email addresses with commas</p>
            <Input
              value={emails}
              onChange={(e) => setEmails(e.target.value)}
              className="border-slate-200 bg-white shadow-xs"
              autoComplete="email"
            />
          </div>

          <div className="space-y-1.5">
            <ReportModalFieldLabel>Subject</ReportModalFieldLabel>
            <Input
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="border-slate-200 bg-white shadow-xs"
            />
          </div>

          <div className="space-y-1.5">
            <ReportModalFieldLabel>Message</ReportModalFieldLabel>
            <Textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="min-h-[100px] resize-y border-slate-200 bg-white shadow-xs"
            />
          </div>

          <div className="space-y-1.5">
            <ReportModalFieldLabel>File type</ReportModalFieldLabel>
            <ReportFileTypeSelect value={fileType} onChange={setFileType} />
          </div>
        </div>

        <DialogFooter className="gap-2 border-t border-slate-100 px-6 py-4 sm:justify-end">
          <Button type="button" variant="outline" className="border-slate-200 bg-white" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="button" variant="outline" className="border-slate-200 bg-white">
            Send preview
          </Button>
          <Button
            type="button"
            className="bg-sky-400 text-white hover:bg-sky-500"
            onClick={() => onOpenChange(false)}
          >
            Send
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
