"use client"

import React from "react"
import { NotifyToastHost } from "@/components/Desktop-APP/notify-toast-host"

export interface AuthErrorToastHostProps {
  message: string | null
  onDismiss: () => void
  title?: string
}

/**
 * Bottom-right notification for auth errors (driven by {@link AuthProvider} state).
 * Same as {@link NotifyToastHost} with error styling.
 */
export function AuthErrorToastHost({ message, onDismiss, title = "Authentication" }: AuthErrorToastHostProps): React.ReactElement | null {
  return <NotifyToastHost message={message} onDismiss={onDismiss} title={title} tone="error" />
}
