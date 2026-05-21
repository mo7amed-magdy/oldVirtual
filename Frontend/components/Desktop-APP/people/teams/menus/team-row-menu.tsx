"use client"

import { useState } from "react"
import { MoreHorizontal, Pencil, Trash2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/Desktop-APP/ui/dropdown-menu"

interface TeamRowMenuProps {
  onEdit: () => void
  onDelete: () => void
  isDark?: boolean
}

export function TeamRowMenu({ onEdit, onDelete, isDark = false }: TeamRowMenuProps) {
  const [open, setOpen] = useState(false)

  const items = [
    { label: "Edit team", icon: <Pencil className="w-3.5 h-3.5" />, action: onEdit },
    { label: "Delete team", icon: <Trash2 className="w-3.5 h-3.5" />, action: onDelete, danger: true },
  ]

  return (
    <div className="relative">
      <DropdownMenu open={open} onOpenChange={setOpen}>
        <DropdownMenuTrigger asChild>
          <button
            onClick={(e) => {
              e.stopPropagation()
            }}
            className={cn("p-1.5 rounded-lg transition-colors opacity-0 group-hover:opacity-100 data-[state=open]:opacity-100", isDark ? "hover:bg-[#191f31]" : "hover:bg-slate-100")}
          >
            <MoreHorizontal className={cn("w-4 h-4", isDark ? "text-[#bccbb9]" : "text-slate-400")} />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className={cn("w-40 rounded-xl shadow-lg py-1", isDark ? "bg-[#191f31] border-[#3d4a3d]/40" : "bg-white border-slate-100")}>
          {items.map((item) => (
            <DropdownMenuItem
              key={item.label}
              onClick={(e) => {
                e.stopPropagation()
                item.action()
                setOpen(false)
              }}
              className={cn(
                "flex items-center gap-2.5 px-3 py-2 text-xs transition-colors cursor-pointer rounded-none",
                item.danger
                  ? isDark ? "text-red-400 focus:bg-red-400/10 focus:text-red-400" : "text-red-500 focus:bg-red-50 focus:text-red-500"
                  : isDark ? "text-[#dce1fb] focus:bg-[#2e3447] focus:text-[#dce1fb]" : "text-slate-600 focus:bg-slate-50 focus:text-slate-600"
              )}
            >
              {item.icon}
              {item.label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
