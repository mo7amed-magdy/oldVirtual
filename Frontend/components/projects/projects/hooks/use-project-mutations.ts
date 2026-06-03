"use client"

import {
  archiveProject as archiveProjectApi,
  deleteProject as deleteProjectApi,
  updateProjectWithDetails,
  createProjectWithDetails,
  type CreateProjectFormPayload,
} from "@/lib/api"
import type { ProjectListItem as Project } from "../types/list"

interface UseProjectMutationsProps {
  data: Project[]
  refetchProjects: () => Promise<any>
  setSelected: (value: Set<string> | ((prev: Set<string>) => Set<string>)) => void
  user: any
}

export function useProjectMutations({
  data,
  refetchProjects,
  setSelected,
  user,
}: UseProjectMutationsProps) {

  async function archiveProject(id: string) {
    const project = data.find((p) => p.id === id)
    if (!project) return
    const nextArchived = project.status === "active"
    try {
      await archiveProjectApi(id, nextArchived, user?.uid)
      await refetchProjects()
      setSelected((prev) => {
        const s = new Set(prev)
        s.delete(id)
        return s
      })
    } catch (err) {
      console.error("Failed to archive project:", err)
    }
  }

  async function deleteProject(id: string) {
    try {
      await deleteProjectApi(id)
      await refetchProjects()
      setSelected((prev) => {
        const s = new Set(prev)
        s.delete(id)
        return s
      })
    } catch (err) {
      console.error("Failed to delete project:", err)
    }
  }

  async function handleExportProjects(searchFiltered: Project[], tab: "active" | "archived", search: string) {
    const ExcelJS = await import("exceljs")
    const workbook = new ExcelJS.Workbook()
    const worksheet = workbook.addWorksheet("Projects")
    
    // Add headers
    worksheet.columns = [
      { header: "Name", key: "name", width: 20 },
      { header: "Status", key: "status", width: 15 },
      { header: "Teams", key: "teams", width: 25 },
      { header: "Members", key: "members", width: 15 },
      { header: "Member Limit", key: "memberLimit", width: 15 },
      { header: "To-dos Done", key: "todosDone", width: 15 },
      { header: "To-dos Total", key: "todosTotal", width: 15 },
      { header: "Budget Spent", key: "budgetSpent", width: 15 },
      { header: "Budget Total", key: "budgetTotal", width: 15 },
    ]
    
    // Add data rows
    const rows = searchFiltered.map((p) => ({
      name: p.name,
      status: p.status,
      teams: p.teams.join(", "),
      members: p.members,
      memberLimit: p.memberLimit ?? "—",
      todosDone: p.todos.done,
      todosTotal: p.todos.total,
      budgetSpent: p.budget ? `${p.budget.currency}${p.budget.spent}` : "—",
      budgetTotal: p.budget?.total ? `${p.budget.currency}${p.budget.total}` : "—",
    }))
    
    rows.forEach(row => worksheet.addRow(row))
    
    // Add metadata at the end
    worksheet.addRow({})
    worksheet.addRow(["Tab", tab])
    worksheet.addRow(["Search", search || "—"])
    worksheet.addRow(["Exported At", new Date().toLocaleString()])
    
    const buffer = await workbook.xlsx.writeBuffer()
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `projects-${tab}.xlsx`
    a.click()
    URL.revokeObjectURL(url)
  }

  async function saveProject(
    editingProjectId: string | null,
    payloads: CreateProjectFormPayload[],
    editingBudgetId?: string,
  ) {
    const actor = { firebaseUid: user?.uid, email: user?.email ?? undefined }
    if (editingProjectId) {
      await updateProjectWithDetails(
        editingProjectId,
        payloads[0]!,
        actor,
        { budgetId: editingBudgetId },
      )
    } else {
      for (const payload of payloads) {
        await createProjectWithDetails(payload, actor)
      }
    }
    await refetchProjects()
  }

  return {
    archiveProject,
    deleteProject,
    handleExportProjects,
    saveProject,
  }
}
