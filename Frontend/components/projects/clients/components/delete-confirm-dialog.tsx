"use client"

import { motion } from "framer-motion"
import { cn } from "@/lib/utils"

interface DeleteConfirmDialogProps {
  deleteConfirmId: string | null
  onClose: () => void
  onConfirm: (id: string) => void
  actionBusy: boolean
  isDark: boolean
  t: {
    btnSecondary: string
  }
}

export function DeleteConfirmDialog({
  deleteConfirmId,
  onClose,
  onConfirm,
  actionBusy,
  isDark,
  t,
}: DeleteConfirmDialogProps) {
  if (!deleteConfirmId) return null

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={() => !actionBusy && onClose()}
    >
      <motion.div
        initial={{ scale: 0.96, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.96, opacity: 0 }}
        className={cn(
          "w-full max-w-md rounded-2xl border p-5 shadow-xl",
          isDark ? "border-[#3d4a3d]/40 bg-[#151b2d]" : "border-slate-200 bg-white",
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className={cn("text-base font-semibold", isDark ? "text-[#dce1fb]" : "text-slate-900")}>
          Delete client?
        </h3>
        <p className={cn("mt-2 text-sm", isDark ? "text-[#bccbb9]" : "text-slate-600")}>
          This removes the client and related budget, invoicing, and project links.
        </p>
        <div className="mt-4 flex justify-end gap-2">
          <button
            type="button"
            disabled={actionBusy}
            onClick={onClose}
            className={cn("rounded-lg px-4 py-2 text-sm font-medium", t.btnSecondary)}
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={actionBusy}
            onClick={() => void onConfirm(deleteConfirmId)}
            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
          >
            {actionBusy ? "Deleting…" : "Delete"}
          </button>
        </div>
      </motion.div>
    </motion.div>
  )
}
