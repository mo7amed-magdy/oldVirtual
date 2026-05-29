"use client"

import { cn } from "@/lib/utils"
import { FORM_FIELD, useClientFormTheme } from "../form-styles"
import { FieldLabel } from "./field-label"

export function FormField({
  label,
  required,
  hint,
  className,
  children,
}: {
  label: string
  required?: boolean
  hint?: string
  className?: string
  children: React.ReactNode
}) {
  const theme = useClientFormTheme()
  return (
    <div className={cn(FORM_FIELD, className)}>
      <FieldLabel required={required}>{label}</FieldLabel>
      {children}
      {hint ? <p className={theme.hint}>{hint}</p> : null}
    </div>
  )
}
