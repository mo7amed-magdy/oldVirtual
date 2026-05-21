"use client"

import { useState } from "react"
import { Archive, MoreHorizontal, Pencil, Trash2 } from "lucide-react"
import { cn } from "@/lib/utils"
import type { Client } from "../types"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/Desktop-APP/ui/dropdown-menu"

export function ClientRowMenu({
  client,
  onArchive,
  onDelete,
}: {
  client: Client
  onArchive: () => void
  onDelete: () => void
}) {
  const [open, setOpen] = useState(false)
  return (
    <div className="relative">
      <DropdownMenu open={open} onOpenChange={setOpen}>
        <DropdownMenuTrigger asChild>
          <button
            onClick={(e) => {
              e.stopPropagation()
            }}
            className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors opacity-0 group-hover:opacity-100 data-[state=open]:opacity-100"
          >
            <MoreHorizontal className="w-4 h-4 text-slate-400" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-40 rounded-xl bg-white border-slate-100 shadow-lg py-1">
          {[
            { icon: <Pencil className="w-3.5 h-3.5" />, label: "Edit", action: () => setOpen(false) },
            {
              icon: <Archive className="w-3.5 h-3.5" />,
              label: client.status === "active" ? "Archive" : "Unarchive",
              action: () => {
                onArchive()
                setOpen(false)
              },
            },
            {
              icon: <Trash2 className="w-3.5 h-3.5" />,
              label: "Delete",
              action: () => {
                onDelete()
                setOpen(false)
              },
              danger: true,
            },
          ].map((item) => (
            <DropdownMenuItem
              key={item.label}
              onClick={(e) => {
                e.stopPropagation()
                item.action()
              }}
              className={cn(
                "flex items-center gap-2.5 px-3 py-2 text-xs transition-colors cursor-pointer rounded-none",
                item.danger ? "text-red-500 focus:bg-red-50" : "text-slate-600 focus:bg-slate-50",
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
