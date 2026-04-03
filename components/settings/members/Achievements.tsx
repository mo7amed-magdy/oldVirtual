"use client"

import { useState } from "react"
import { cn } from "@/lib/utils"
import { useTheme } from "@/components/theme-context"
import {
  MEMBERS,
  PAGE_SIZE,
  SectionLabel,
  Toggle,
  MemberAvatar,
  NumberInput,
  UnitBadge,
  SearchInput,
  Paginator,
  SubNavLayout,
} from "./primitives"

type AchievementKey = "efficiency" | "productivity" | "timehero"

const META: Record<
  AchievementKey,
  {
    label: string
    desc: string
    subtext: string
    goalLabel: string
    goalUnit: string
    defaultGoal: string
    badgeBg: string
    badgeIcon: string
  }
> = {
  efficiency: {
    label: "Efficiency pro",
    desc: "This achievement badge is given to members every day their activity meets the activity goal. They can win this badge multiple days in a row to create hot streaks.",
    subtext: "Reach the goal for activity each day",
    goalLabel: "Activity Goal",
    goalUnit: "%",
    defaultGoal: "50",
    badgeBg: "bg-red-500",
    badgeIcon: "🔥",
  },
  productivity: {
    label: "Productivity champ",
    desc: "This achievement badge is given to members every week they meet the weekly to-dos goal. They can win this badge multiple weeks in a row to create hot streaks.",
    subtext: "Reach the goal for completed to-dos each week",
    goalLabel: "Weekly To-Dos Goal",
    goalUnit: "to-dos",
    defaultGoal: "5",
    badgeBg: "bg-green-600",
    badgeIcon: "✅",
  },
  timehero: {
    label: "Time hero",
    desc: "This achievement badge is given to members every week their hours meet the weekly hours goal. They can win this badge multiple weeks in a row to create hot streaks.",
    subtext: "Reach the goal for total hours worked each week",
    goalLabel: "Weekly Hours Goal",
    goalUnit: "hours",
    defaultGoal: "40",
    badgeBg: "bg-blue-500",
    badgeIcon: "⏱",
  },
}

const SUBNAV: { k: AchievementKey; l: string }[] = [
  { k: "efficiency",   l: "Efficiency pro"     },
  { k: "productivity", l: "Productivity champ" },
  { k: "timehero",     l: "Time hero"          },
]

function AchievementPanel({ type, isDark }: { type: AchievementKey; isDark: boolean }) {
  const meta = META[type]
  const [enabled, setEnabled] = useState(true)
  const [goal, setGoal] = useState(meta.defaultGoal)
  const [search, setSearch] = useState("")
  const [page, setPage] = useState(0)
  const [memberGoals, setMemberGoals] = useState(
    MEMBERS.map((m) => ({ id: m.id, enabled: true, goal: meta.defaultGoal }))
  )

  const filtered = MEMBERS.filter((m) =>
    m.name.toLowerCase().includes(search.toLowerCase())
  )
  const pageSlice = filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE)
  const applyToAll = () => setMemberGoals((p) => p.map((m) => ({ ...m, goal })))

  return (
    <div className="space-y-6">
      <div>
        <SectionLabel label={meta.label} info={meta.desc} isDark={isDark} />
        <p className={cn("text-sm mb-4", isDark ? "text-white/40" : "text-slate-500")}>{meta.desc}</p>
        <SectionLabel label="Default" info="Applied to all members unless overridden" isDark={isDark} />
        <div className="flex items-start gap-4 mt-2">
          <Toggle checked={enabled} onChange={() => setEnabled((p) => !p)} />
          <div className={cn("flex items-center gap-4 p-4 rounded-xl border flex-1", isDark ? "border-white/5 bg-white/5" : "border-slate-100 bg-slate-50")}>
            <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center text-xl", meta.badgeBg)}>
              {meta.badgeIcon}
            </div>
            <div className="flex-1">
              <p className={cn("text-sm font-bold", isDark ? "text-white" : "text-slate-800")}>{meta.label}</p>
              <p className={cn("text-xs", isDark ? "text-white/40" : "text-slate-500")}>{meta.subtext}</p>
              <div className="mt-2">
                <SectionLabel label={meta.goalLabel} isDark={isDark} />
                <div className="flex items-center gap-2">
                  <NumberInput value={goal} onChange={setGoal} isDark={isDark} />
                  <UnitBadge label={meta.goalUnit} isDark={isDark} />
                  <button
                    onClick={applyToAll}
                    className="px-3 py-1.5 text-sm font-semibold bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                  >
                    Apply to all
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div>
        <div className="flex items-end justify-between mb-3">
          <div>
            <h3 className={cn("text-base font-bold", isDark ? "text-white" : "text-slate-800")}>Individual settings</h3>
            <p className={cn("text-sm", isDark ? "text-white/40" : "text-slate-500")}>Override the organization default for specific members</p>
          </div>
          <SearchInput
            placeholder="Search members"
            value={search}
            onChange={(v) => { setSearch(v); setPage(0) }}
            isDark={isDark}
          />
        </div>
        <div className={cn("border rounded-xl overflow-hidden", isDark ? "border-white/5" : "border-slate-100")}>
          <div
            className={cn("grid items-center px-4 py-3 text-sm font-semibold gap-4", isDark ? "bg-white/5 text-white/50" : "bg-slate-50 text-slate-600")}
            style={{ gridTemplateColumns: "1fr 1fr 1fr" }}
          >
            <span>Name</span>
            <span>{meta.label}</span>
            <span className="text-right">{meta.goalLabel}</span>
          </div>
          {pageSlice.map((m, i) => {
            const ms = memberGoals.find((x) => x.id === m.id)!
            const idx = memberGoals.findIndex((x) => x.id === m.id)
            return (
              <div
                key={m.id}
                className={cn("grid items-center px-4 py-3 gap-4", i < pageSlice.length - 1 && (isDark ? "border-b border-white/5" : "border-b border-slate-100"))}
                style={{ gridTemplateColumns: "1fr 1fr 1fr" }}
              >
                <div className="flex items-center gap-2">
                  <MemberAvatar m={m} />
                  <span className={cn("text-sm font-medium", isDark ? "text-white/80" : "text-slate-700")}>{m.name}</span>
                </div>
                <Toggle
                  checked={ms.enabled}
                  onChange={() => setMemberGoals((p) => p.map((x, j) => j !== idx ? x : { ...x, enabled: !x.enabled }))}
                />
                <div className="flex items-center gap-2 justify-end">
                  <NumberInput
                    value={ms.goal}
                    onChange={(v) => setMemberGoals((p) => p.map((x, j) => j !== idx ? x : { ...x, goal: v }))}
                    isDark={isDark}
                  />
                  <UnitBadge label={meta.goalUnit} isDark={isDark} />
                </div>
              </div>
            )
          })}
          <Paginator page={page} total={filtered.length} onPage={setPage} isDark={isDark} />
        </div>
      </div>
    </div>
  )
}

export default function Achievements() {
  const { isDark } = useTheme()
  const [sub, setSub] = useState<AchievementKey>("efficiency")
  return (
    <SubNavLayout
      items={SUBNAV}
      active={sub}
      onChange={(k) => setSub(k as AchievementKey)}
      isDark={isDark}
    >
      <AchievementPanel type={sub} isDark={isDark} />
    </SubNavLayout>
  )
}