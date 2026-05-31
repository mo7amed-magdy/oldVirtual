import type { ReactNode } from "react"
import { TimerPopupShell } from "./timer-popup-shell"

export default function TimerLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <style>{`
        html, body {
          margin: 0 !important;
          padding: 0 !important;
          height: 100% !important;
          overflow: hidden !important;
          background: transparent !important;
        }
      `}</style>
      <TimerPopupShell>{children}</TimerPopupShell>
    </>
  )
}
