"use client"

import { type ReactNode, useState } from "react"
import { useSortable } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { motion, AnimatePresence } from "framer-motion"
import * as ContextMenu from "@radix-ui/react-context-menu"
import { Star, Trash2, RefreshCw, GripVertical } from "lucide-react"

interface DraggableWrapperProps {
  id: string
  children: ReactNode
  isLarge?: boolean
  isFavorite?: boolean
  onRemove?: (id: string) => void
  onToggleFavorite?: (id: string) => void
  onRefresh?: (id: string) => void
}

export function DraggableWrapper({
  id,
  children,
  isLarge = false,
  isFavorite = false,
  onRemove,
  onToggleFavorite,
  onRefresh,
}: DraggableWrapperProps) {
  const [isRefreshing, setIsRefreshing] = useState(false)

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
  }

  const handleRefresh = () => {
    setIsRefreshing(true)
    onRefresh?.(id)
    setTimeout(() => setIsRefreshing(false), 1000)
  }

  return (
    <ContextMenu.Root>
      <ContextMenu.Trigger asChild>
        <motion.div
          ref={setNodeRef}
          style={style}
          className={`relative group ${isLarge ? "col-span-2" : ""} ${
            isDragging ? "z-50 opacity-90" : ""
          }`}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.2 }}
        >
          {/* Drag Handle - appears on hover, covers p-6 header area */}
          <div
            {...attributes}
            {...listeners}
            className="absolute top-0 left-0 right-0 h-16 cursor-grab active:cursor-grabbing z-10 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <div className="absolute top-2 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-slate-900/80 backdrop-blur-sm flex items-center gap-1.5 shadow-lg">
              <GripVertical className="w-3.5 h-3.5 text-white" />
              <span className="text-xs text-white font-medium">Drag</span>
            </div>
          </div>

          {/* Favorite Star Indicator */}
          <AnimatePresence>
            {isFavorite && (
              <motion.div
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0 }}
                className="absolute top-3 right-3 z-20"
              >
                <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Refresh Overlay */}
          <AnimatePresence>
            {isRefreshing && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-white/80 backdrop-blur-sm z-30 flex items-center justify-center rounded-xl"
              >
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                >
                  <RefreshCw className="w-6 h-6 text-emerald-500" />
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Widget Content */}
          <div
            className={`transition-shadow duration-200 ${
              isDragging ? "shadow-2xl ring-2 ring-emerald-500/50" : ""
            }`}
          >
            {children}
          </div>
        </motion.div>
      </ContextMenu.Trigger>

      <ContextMenu.Portal>
        <ContextMenu.Content
          className="min-w-[180px] bg-white rounded-lg shadow-xl border border-slate-200 p-1.5 z-50 animate-in fade-in-0 zoom-in-95"
          sideOffset={5}
        >
          <ContextMenu.Item
            onClick={() => onRemove?.(id)}
            className="flex items-center gap-2 px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 rounded-md cursor-pointer outline-none"
          >
            <Trash2 className="w-4 h-4 text-slate-500" />
            Remove from Dashboard
          </ContextMenu.Item>

          <ContextMenu.Item
            onClick={() => onToggleFavorite?.(id)}
            className="flex items-center gap-2 px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 rounded-md cursor-pointer outline-none"
          >
            <Star
              className={`w-4 h-4 ${
                isFavorite ? "text-amber-500 fill-amber-500" : "text-slate-500"
              }`}
            />
            {isFavorite ? "Remove from Favorites" : "Add to Favorites"}
          </ContextMenu.Item>

          <ContextMenu.Separator className="h-px bg-slate-200 my-1" />

          <ContextMenu.Item
            onClick={handleRefresh}
            className="flex items-center gap-2 px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 rounded-md cursor-pointer outline-none"
          >
            <RefreshCw className="w-4 h-4 text-slate-500" />
            Refresh Data
          </ContextMenu.Item>
        </ContextMenu.Content>
      </ContextMenu.Portal>
    </ContextMenu.Root>
  )
}
