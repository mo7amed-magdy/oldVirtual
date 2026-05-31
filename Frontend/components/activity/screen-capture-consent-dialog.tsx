"use client"

import { Monitor, ShieldCheck } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { setCapturePreference, type CapturePreference } from "@/lib/activity/capture-preferences"

interface ScreenCaptureConsentDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onEnable: () => void
  onSkip: () => void
}

export function ScreenCaptureConsentDialog({
  open,
  onOpenChange,
  onEnable,
  onSkip,
}: ScreenCaptureConsentDialogProps) {
  function savePref(pref: CapturePreference): void {
    setCapturePreference(pref)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent showCloseButton={false} className="sm:max-w-md">
        <DialogHeader>
          <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-green-500/10">
            <Monitor className="h-6 w-6 text-green-600" />
          </div>
          <DialogTitle className="text-center">Share your screen for activity tracking?</DialogTitle>
          <DialogDescription className="text-center">
            Like the desktop agent, Virtual Tracker can capture periodic screenshots and log the
            shared window or tab while your timer runs. You can stop sharing anytime from the browser
            toolbar.
          </DialogDescription>
        </DialogHeader>

        <ul className="space-y-2 rounded-lg border bg-muted/40 px-4 py-3 text-sm text-muted-foreground">
          <li className="flex items-start gap-2">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-green-600" />
            <span>Only active while your timer is running — not when idle or offline.</span>
          </li>
          <li className="flex items-start gap-2">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-green-600" />
            <span>Choose a tab, window, or full screen in the browser prompt.</span>
          </li>
        </ul>

        <DialogFooter className="flex-col gap-2 sm:flex-col">
          <Button
            className="w-full"
            onClick={() => {
              savePref("always")
              onEnable()
            }}
          >
            Enable screen capture
          </Button>
          <Button
            variant="outline"
            className="w-full"
            onClick={() => {
              savePref("ask")
              onSkip()
            }}
          >
            Continue without capture
          </Button>
          <Button
            variant="ghost"
            className="w-full text-muted-foreground"
            onClick={() => {
              savePref("never")
              onSkip()
            }}
          >
            Don&apos;t ask again
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
