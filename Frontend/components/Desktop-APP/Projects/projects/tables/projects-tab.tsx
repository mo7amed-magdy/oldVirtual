"use client"

import { useMemo, useRef, type Dispatch, type ReactNode, type SetStateAction } from "react"
import { motion } from "framer-motion"
import { ChevronDown, ChevronUp, User } from "lucide-react"
import { cn } from "@/lib/utils"
import { dark, light } from "@/constants/ui/people"
import {
  ALL_PROJECT_COLS,
  PROJECT_COL_AUTO_HIDE_PRIORITY,
  PROJECT_COL_MIN_WIDTH,
  PROJECTS_TABLE_ROW_CAP_BY_BREAKPOINT,
  PROJECTS_TABLE_ROWS_COMPACT_MAX,
} from "@/constants/Projects/projects-table"
import { Checkbox } from "@/components/Desktop-APP/people/members/primitives"
import { useAutoHiddenTableColumns, usePaginatedTable } from "@/components/Desktop-APP/people/shared/hooks"
import { useResponsiveRowCap } from "@/components/Desktop-APP/people/shared/hooks/use-responsive-row-cap"
import {
  PaginatedTableShell,
  PeopleTableScroll,
  TablePagination,
  peopleTableCellClass,
  peopleTableRowStyle,
} from "@/components/Desktop-APP/people/shared/ui"
import {
  BudgetBar,
  formatProjectBudget,
  MemberLimit,
  TeamBadge,
  TodoProgress,
} from "../components/project-table-cells"
import { ProjectRowMenu } from "../menus/project-row-menu"
import type { ProjectListItem } from "../types/list"

export function ProjectsTab({
  projects,
  search,
  enabledCols,
  selected,
  setSelected,
  sortCol,
  sortDir,
  onSort,
  colOrder,
  draggedCol,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
  onEdit,
  onArchive,
  onDelete,
  isDark = false,
  emptyContent,
  rowsPerPage = PROJECTS_TABLE_ROWS_COMPACT_MAX,
}: {
  projects: ProjectListItem[]
  search: string
  enabledCols: Set<string>
  selected: Set<string>
  setSelected: Dispatch<SetStateAction<Set<string>>>
  sortCol: string | null
  sortDir: "asc" | "desc"
  onSort: (col: string) => void
  colOrder: string[]
  draggedCol: string | null
  onDragStart: (col: string) => void
  onDragOver: (e: React.DragEvent, col: string) => void
  onDrop: (col: string) => void
  onDragEnd: () => void
  onEdit: (id: string) => void
  onArchive: (id: string) => void
  onDelete: (id: string) => void
  isDark?: boolean
  emptyContent?: ReactNode
  rowsPerPage?: number
}) {
  const t = isDark ? dark : light

  const filtered = useMemo(() => {
    const q = (search || "").toLowerCase()
    let result = projects.filter((p) => {
      const name = (p.name || "").toLowerCase()
      const teams = (p.teams || []).join(" ").toLowerCase()
      return name.includes(q) || teams.includes(q)
    })
    if (sortCol) {
      result = [...result].sort((a, b) => {
        let aVal: string | number = ""
        let bVal: string | number = ""
        switch (sortCol) {
          case "name":
            aVal = a.name
            bVal = b.name
            break
          case "teams":
            aVal = (a.teams || []).join(", ")
            bVal = (b.teams || []).join(", ")
            break
          case "members":
            aVal = a.members
            bVal = b.members
            break
          case "todos":
            aVal = a.todos.total === 0 ? 0 : a.todos.done / a.todos.total
            bVal = b.todos.total === 0 ? 0 : b.todos.done / b.todos.total
            break
          case "budget":
            aVal = a.budget?.spent ?? 0
            bVal = b.budget?.spent ?? 0
            break
          case "member_limits":
            aVal = a.memberLimit ?? -1
            bVal = b.memberLimit ?? -1
            break
          default:
            return 0
        }
        const left = typeof aVal === "number" ? aVal : String(aVal ?? "")
        const right = typeof bVal === "number" ? bVal : String(bVal ?? "")
        if (left < right) return sortDir === "asc" ? -1 : 1
        if (left > right) return sortDir === "asc" ? 1 : -1
        return 0
      })
    }
    return result
  }, [projects, search, sortCol, sortDir])

  const tableBodyRef = useRef<HTMLDivElement>(null)
  const maxRowsPerPage = useResponsiveRowCap(PROJECTS_TABLE_ROW_CAP_BY_BREAKPOINT)
  const { currentPage, setCurrentPage, totalPages, visibleRows, fillsRemaining, rowsPerPage: pageRows } =
    usePaginatedTable(filtered, rowsPerPage, tableBodyRef, { maxRowsPerPage })

  const fixedTableWidth = 52 + 260 + 52
  const autoHiddenCols = useAutoHiddenTableColumns(
    tableBodyRef,
    enabledCols,
    colOrder,
    PROJECT_COL_AUTO_HIDE_PRIORITY,
    PROJECT_COL_MIN_WIDTH,
    fixedTableWidth,
  )
  const visibleColKeys = useMemo(
    () => colOrder.filter((key) => enabledCols.has(key) && !autoHiddenCols.has(key)),
    [colOrder, enabledCols, autoHiddenCols],
  )

  const allSelected = visibleRows.length > 0 && visibleRows.every((p) => selected.has(p.id))

  function toggleAll() {
    if (allSelected) setSelected(new Set())
    else setSelected(new Set(visibleRows.map((p) => p.id)))
  }

  function toggleOne(id: string) {
    setSelected((prev) => {
      const s = new Set(prev)
      if (s.has(id)) s.delete(id)
      else s.add(id)
      return s
    })
  }

  function renderCell(key: string, project: ProjectListItem, rowH?: number) {
    const cellClass = peopleTableCellClass("px-4", rowH)
    switch (key) {
      case "teams":
        return (
          <td key="teams" className={cellClass}>
            <div className="flex flex-wrap gap-1">
              {project.teams.map((team) => (
                <TeamBadge key={team} name={team} isDark={isDark} />
              ))}
            </div>
          </td>
        )
      case "members":
        return (
          <td key="members" className={cellClass}>
            <div className="flex items-center gap-1.5">
              <User className={cn("h-3.5 w-3.5", isDark ? "text-[#3d4a3d]" : "text-slate-300")} />
              <span className={cn("text-sm", t.tableCell)}>{project.members}</span>
            </div>
          </td>
        )
      case "todos":
        return (
          <td key="todos" className={cellClass}>
            <TodoProgress done={project.todos.done} total={project.todos.total} isDark={isDark} />
          </td>
        )
      case "budget":
        return (
          <td key="budget" className={cellClass}>
            {project.budget ? (
              project.budget.total ? (
                <BudgetBar spent={project.budget.spent} total={project.budget.total} isDark={isDark} />
              ) : (
                <span className={cn("text-xs", t.tableCellMuted)}>{formatProjectBudget(project.budget.spent)}</span>
              )
            ) : (
              <span className={cn("text-xs", isDark ? "text-[#3d4a3d]" : "text-slate-300")}>—</span>
            )}
          </td>
        )
      case "member_limits":
        return (
          <td key="member_limits" className={cellClass}>
            <MemberLimit members={project.members} limit={project.memberLimit} isDark={isDark} />
          </td>
        )
      default:
        return null
    }
  }

  return (
    <div className="flex h-full min-h-0 w-full flex-1 flex-col">
      <PaginatedTableShell
        isDark={isDark}
        fillsRemaining={fillsRemaining}
        isEmpty={filtered.length === 0}
        emptyContent={emptyContent ?? "No projects found"}
        footer={
          filtered.length > 0 ? (
            <TablePagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={filtered.length}
              rowsPerPage={pageRows}
              onPageChange={setCurrentPage}
              isDark={isDark}
            />
          ) : undefined
        }
      >
        {filtered.length > 0 ? (
          <PeopleTableScroll visibleRowCount={visibleRows.length} scrollRef={tableBodyRef}>
            {(rowH) => (
              <table className="w-full">
                <thead>
                  <tr className={cn("border-b", isDark ? "border-[#3d4a3d]/40" : "border-slate-100")}>
                    <th className="w-10 px-5 py-3">
                      <Checkbox checked={allSelected} onChange={toggleAll} isDark={isDark} />
                    </th>
                    <th className="px-4 py-3 text-left">
                      <button
                        type="button"
                        onClick={() => onSort("name")}
                        className={cn(
                          "flex items-center gap-1 text-sm font-semibold transition-colors",
                          isDark ? "text-[#dce1fb] hover:text-[#4be277]" : "text-slate-700 hover:text-blue-500",
                        )}
                      >
                        Project
                        {sortCol === "name" &&
                          (sortDir === "asc" ? (
                            <ChevronUp className={cn("h-3.5 w-3.5", isDark ? "text-[#4be277]" : "text-blue-500")} />
                          ) : (
                            <ChevronDown className={cn("h-3.5 w-3.5", isDark ? "text-[#4be277]" : "text-blue-500")} />
                          ))}
                      </button>
                    </th>
                    {visibleColKeys.map((key) => {
                      const config = ALL_PROJECT_COLS.find((c) => c.key === key)
                      if (!config) return null
                      return (
                        <th
                          key={key}
                          className="px-4 py-3 text-left"
                          draggable
                          onDragStart={(e) => {
                            if (e.target instanceof HTMLButtonElement) e.preventDefault()
                            else onDragStart(key)
                          }}
                          onDragOver={(e) => onDragOver(e, key)}
                          onDrop={() => onDrop(key)}
                          onDragEnd={onDragEnd}
                          style={{ cursor: draggedCol ? "grabbing" : "grab", opacity: draggedCol === key ? 0.5 : 1 }}
                        >
                          <button
                            type="button"
                            onClick={() => onSort(key)}
                            className={cn(
                              "flex items-center gap-1 text-sm font-semibold transition-colors",
                              isDark ? "text-[#dce1fb] hover:text-[#4be277]" : "text-slate-700 hover:text-blue-500",
                            )}
                          >
                            {config.label}
                            {sortCol === key &&
                              (sortDir === "asc" ? (
                                <ChevronUp className={cn("h-3.5 w-3.5", isDark ? "text-[#4be277]" : "text-blue-500")} />
                              ) : (
                                <ChevronDown className={cn("h-3.5 w-3.5", isDark ? "text-[#4be277]" : "text-blue-500")} />
                              ))}
                          </button>
                        </th>
                      )
                    })}
                    <th className="w-10 px-2 py-3" />
                  </tr>
                </thead>
                <tbody className={cn("divide-y", isDark ? "divide-[#3d4a3d]/30" : "divide-slate-50")}>
                  {visibleRows.map((project, i) => (
                    <motion.tr
                      key={project.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.03, duration: 0.2 }}
                      style={peopleTableRowStyle(rowH)}
                      className={cn(
                        "group transition-colors",
                        t.tableRowHover,
                        selected.has(project.id) && (isDark ? "bg-[#4be277]/10" : "bg-blue-50/80"),
                      )}
                    >
                      <td className={peopleTableCellClass("px-5", rowH)}>
                        <Checkbox checked={selected.has(project.id)} onChange={() => toggleOne(project.id)} isDark={isDark} />
                      </td>
                      <td className={peopleTableCellClass("px-4", rowH)}>
                        <motion.div className="flex items-center gap-3">
                          <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: project.color }} />
                          <span className={cn("text-sm font-semibold", t.tableCell)}>{project.name}</span>
                        </motion.div>
                      </td>
                      {visibleColKeys.map((key) => renderCell(key, project, rowH))}
                      <td className={peopleTableCellClass("px-2", rowH)}>
                        <ProjectRowMenu
                          project={project}
                          onEdit={() => onEdit(project.id)}
                          onArchive={() => onArchive(project.id)}
                          onDelete={() => onDelete(project.id)}
                          isDark={isDark}
                        />
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            )}
          </PeopleTableScroll>
        ) : null}
      </PaginatedTableShell>
    </div>
  )
}
