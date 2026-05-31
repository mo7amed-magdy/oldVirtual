"use client"

import { useEffect, type ReactNode } from "react"

export function TimerPopupShell({ children }: { children: ReactNode }) {
  useEffect(() => {
    const html = document.documentElement
    const body = document.body

    const prev = {
      htmlMargin: html.style.margin,
      htmlPadding: html.style.padding,
      htmlBackground: html.style.background,
      htmlOverflow: html.style.overflow,
      htmlHeight: html.style.height,
      bodyMargin: body.style.margin,
      bodyPadding: body.style.padding,
      bodyBackground: body.style.background,
      bodyOverflow: body.style.overflow,
      bodyHeight: body.style.height,
      bodyMinHeight: body.style.minHeight,
    }

    html.style.margin = "0"
    html.style.padding = "0"
    html.style.background = "transparent"
    html.style.overflow = "hidden"
    html.style.height = "100%"

    body.style.margin = "0"
    body.style.padding = "0"
    body.style.background = "transparent"
    body.style.overflow = "hidden"
    body.style.height = "100%"
    body.style.minHeight = "0"

    const style = document.createElement("style")
    style.id = "timer-popup-chrome-reset"
    style.textContent = "[data-nextjs-toast], nextjs-portal { display: none !important; }"
    document.head.appendChild(style)

    return () => {
      html.style.margin = prev.htmlMargin
      html.style.padding = prev.htmlPadding
      html.style.background = prev.htmlBackground
      html.style.overflow = prev.htmlOverflow
      html.style.height = prev.htmlHeight
      body.style.margin = prev.bodyMargin
      body.style.padding = prev.bodyPadding
      body.style.background = prev.bodyBackground
      body.style.overflow = prev.bodyOverflow
      body.style.height = prev.bodyHeight
      body.style.minHeight = prev.bodyMinHeight
      style.remove()
    }
  }, [])

  return <div className="h-full w-full overflow-hidden">{children}</div>
}
