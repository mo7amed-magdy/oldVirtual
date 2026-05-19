"use client"

import { Check } from "lucide-react"
import { cn } from "@/lib/utils"
import { FieldLabel } from "../../shared/primitives"

export type ProjectOption = { id: string; name: string }

export function ProjectsSelector({
  projects,
  selected,
  onChange,
  fillHeight = false,
}: {
  projects: ProjectOption[]
  selected: string[]
  onChange: (v: string[]) => void
  fillHeight?: boolean
}) {
  function toggle(projectId: string) {
    onChange(selected.includes(projectId) ? selected.filter((x) => x !== projectId) : [...selected, projectId])
  }
  const allSelected = projects.length > 0 && selected.length === projects.length

  return (
    <div className={cn("flex flex-col", fillHeight && "h-full min-h-0")}>
      <div className="flex items-center justify-between shrink-0 mb-2">
        <FieldLabel>Projects / work orders</FieldLabel>
        <button
          type="button"
          onClick={() => onChange(allSelected ? [] : projects.map((p) => p.id))}
          className="text-xs font-medium text-[#22C55E] hover:text-[#16a34a] transition-colors"
          disabled={projects.length === 0}
        >
          {allSelected ? "Deselect all" : "Select all"}
        </button>
      </div>
      <div
        className={cn(
          "space-y-1 pr-1 overflow-y-auto",
          fillHeight
            ? "flex-1 min-h-0 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
            : "max-h-48",
        )}
      >
        {projects.length === 0 ? (
          <p className="text-sm text-slate-400 px-3 py-2">No projects available</p>
        ) : (
          projects.map((p) => (
            <label
              key={p.id}
              className="flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-slate-50 cursor-pointer transition-colors"
            >
              <div
                role="checkbox"
                aria-checked={selected.includes(p.id)}
                onClick={() => toggle(p.id)}
                className={cn(
                  "w-4 h-4 rounded border-2 flex items-center justify-center shrink-0 transition-colors cursor-pointer",
                  selected.includes(p.id) ? "bg-[#22C55E] border-[#22C55E]" : "border-slate-300",
                )}
              >
                {selected.includes(p.id) && <Check className="w-2.5 h-2.5 text-white" />}
              </div>
              <span className="text-sm text-slate-600">{p.name}</span>
            </label>
          ))
        )}
      </div>
    </div>
  )
}
