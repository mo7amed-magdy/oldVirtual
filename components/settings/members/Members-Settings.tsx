"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { cn } from "@/lib/utils"
import { useTheme } from "@/components/theme-context"
import CustomFields from "./CustomFields"
import WorkTimeLimits from "./WorkTimeLimits"
import Payments from "./Payments"
import Achievements from "./Achievements"

const TABS = [
  { k: "custom",       l: "Custom Fields"    },
  { k: "worklimits",   l: "Work Time Limits" },
  { k: "payments",     l: "Payments"         },
  { k: "achievements", l: "Achievements"     },
]

export default function MembersSettings({ onNavigate }: { onNavigate: (id: string) => void }) {
  const { isDark } = useTheme()
  const [tab, setTab] = useState("custom")

  return (
    <div className="flex flex-col h-full w-full">
      <div className={cn("border-b w-full overflow-x-auto flex shrink-0", isDark ? "border-white/5" : "border-slate-100")}>
        {TABS.map(t => (
          <button key={t.k} onClick={() => setTab(t.k)}
            className={cn("px-6 py-3 text-[11px] font-bold uppercase tracking-widest border-b-2 whitespace-nowrap transition-colors",
              tab === t.k
                ? "text-blue-500 border-blue-500"
                : isDark ? "text-white/30 border-transparent hover:text-white/60" : "text-slate-400 border-transparent hover:text-slate-600"
            )}>
            {t.l}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto pt-6 min-h-0 scrollbar-hide">
        <AnimatePresence mode="wait">
          <motion.div key={tab} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
            {tab === "custom"       && <CustomFields />}
            {tab === "worklimits"   && <WorkTimeLimits />}
            {tab === "payments"     && <Payments onNavigate={onNavigate} />}
            {tab === "achievements" && <Achievements />}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}
