//components/dashboard/draggable-wrapper.tsx
"use client"

import { type ReactNode } from "react"
import { useSortable } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { motion } from "framer-motion"
import { GripVertical, Star } from "lucide-react"

interface DraggableWrapperProps {
  id: string
  children: ReactNode
  isLarge?: boolean
  isFavorite?: boolean
}

export function DraggableWrapper({
  id,
  children,
  isLarge = false,
  isFavorite = false,
}: DraggableWrapperProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : undefined,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`relative group ${isLarge ? "col-span-2" : ""} ${
        isDragging ? "opacity-90 scale-[1.02]" : ""
      }`}
    >
      {/* Favorite Star Indicator */}
      {isFavorite && (
        <div className="absolute top-3 right-3 z-20">
          <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
        </div>
      )}

      {/* Drag Handle - appears on hover */}
      <motion.button
        {...attributes}
        {...listeners}
        initial={{ opacity: 0 }}
        whileHover={{ opacity: 1 }}
        className="absolute -left-2 top-1/2 -translate-y-1/2 z-10 p-1.5 rounded-lg bg-white shadow-md border border-slate-200 cursor-grab active:cursor-grabbing opacity-0 group-hover:opacity-100 transition-opacity"
        aria-label="Drag to reorder"
      >
        <GripVertical className="w-4 h-4 text-slate-400" />
      </motion.button>

      {/* Widget Content */}
      <div className={`${isDragging ? "ring-2 ring-emerald-500 ring-offset-2 rounded-xl" : ""}`}>
        {children}
      </div>
    </div>
  )
}
