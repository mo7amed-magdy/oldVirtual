"use client"

import { cn } from "@/lib/utils"
import { Check } from "lucide-react"

export function Checkbox({
  checked,
  onChange,
  className,
}: {
  checked: boolean
  onChange: () => void
  className?: string
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      onClick={onChange}
      className={cn(
        "flex h-4 w-4 items-center justify-center rounded border transition-all duration-150",
        checked
          ? "border-blue-500 bg-blue-500 text-white"
          : "border-slate-300 bg-white hover:border-slate-400",
        className,
      )}
    >
      {checked && <Check className="h-3 w-3" strokeWidth={3} />}
    </button>
  )
}
