"use client"

import { Users } from "lucide-react"
import { SearchableSelectField } from "@/components/projects/shared/primitives"
import { useActivityFeedContext } from "./activity-feed-context"

function MemberInitials({ initials }: { initials: string }) {
  return (
    <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-200 text-[10px] font-semibold text-slate-600">
      {initials}
    </div>
  )
}

export function ActivityMemberSelect({ compact = false }: { compact?: boolean }) {
  const { scope, selectedMemberId, setSelectedMemberId } = useActivityFeedContext()
  const memberOptions = scope?.members ?? []
  const showMemberFilter = (scope?.canSeeAllMembers ?? false) || memberOptions.length > 1

  if (!showMemberFilter) return null

  const options = [
    ...(scope?.canSeeAllMembers
      ? [
          {
            value: "all",
            label: compact ? "All" : "All members",
            meta: <Users className="h-4 w-4 shrink-0 text-slate-400" />,
          },
        ]
      : []),
    ...memberOptions.map((m) => ({
      value: m.id,
      label: m.name,
      meta: <MemberInitials initials={m.initials} />,
    })),
  ]

  return (
    <SearchableSelectField
      value={selectedMemberId}
      onChange={(value) => {
        if (value) setSelectedMemberId(value)
      }}
      placeholder={compact ? "Member" : "All members"}
      className={compact ? "w-36 shrink-0 sm:w-40" : "w-44 shrink-0 sm:w-52"}
      menuMinWidth={240}
      visibleOptionRows={5}
      truncateOptions={false}
      options={options}
    />
  )
}
