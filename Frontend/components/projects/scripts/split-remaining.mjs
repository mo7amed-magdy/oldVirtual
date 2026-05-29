import fs from "fs"
import path from "path"
import { fileURLToPath } from "url"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.join(__dirname, "..")

function ensureDir(p) {
  fs.mkdirSync(p, { recursive: true })
}

function copyPage(srcFile, destDir, pageName, exportName, newExportName) {
  const src = fs.readFileSync(path.join(root, srcFile), "utf8")
  let body = src.replace(
    new RegExp(`export function ${exportName}`),
    `export function ${newExportName}`,
  )
  const header = `"use client"\n\n`
  if (!body.startsWith('"use client"')) {
    body = header + body.replace(/^\/\/.*\n/, "")
  }
  ensureDir(destDir)
  fs.writeFileSync(path.join(destDir, `${pageName}.tsx`), body)
}

// projects
ensureDir(path.join(root, "projects", "pages"))
copyPage("project-management.tsx", path.join(root, "projects", "pages"), "projects-page", "Projects", "ProjectsPage")

// tasks
ensureDir(path.join(root, "tasks", "pages"))
copyPage("task-management.tsx", path.join(root, "tasks", "pages"), "tasks-page", "Tasks", "TasksPage")

// overview
ensureDir(path.join(root, "overview", "pages"))
copyPage("Overview.tsx", path.join(root, "overview", "pages"), "overview-page", "ProjectManagementOverview", "ProjectManagementOverview")

// time-off
ensureDir(path.join(root, "time-off", "pages"))
copyPage("time-off-requests-page.tsx", path.join(root, "time-off", "pages"), "time-off-page", "TimeOffRequestsPage", "TimeOffRequestsPage")

fs.writeFileSync(
  path.join(root, "projects", "index.ts"),
  `export { ProjectsPage as Projects } from "./pages/projects-page"\n`,
)
fs.writeFileSync(
  path.join(root, "tasks", "index.ts"),
  `export { TasksPage as Tasks } from "./pages/tasks-page"\n`,
)
fs.writeFileSync(
  path.join(root, "overview", "index.ts"),
  `export { ProjectManagementOverview } from "./pages/overview-page"\n`,
)
fs.writeFileSync(
  path.join(root, "time-off", "index.ts"),
  `export { TimeOffRequestsPage } from "./pages/time-off-page"\n`,
)

// clients barrel - export Clients alias
fs.writeFileSync(
  path.join(root, "clients", "index.ts"),
  `export { ClientsPage as Clients } from "./pages/clients-page"
export type { Client, ClientFormData, ClientStatus } from "./types"
`,
)

// main barrel
fs.writeFileSync(
  path.join(root, "index.ts"),
  `/**
 * Public API — import only from this file outside \`Projects/\`.
 *
 * \`\`\`
 * Projects/
 * ├── overview/     ProjectManagementOverview
 * ├── projects/     Projects
 * ├── tasks/        Tasks
 * ├── clients/      Clients
 * ├── time-off/     TimeOffRequestsPage
 * └── shared/       internal primitives & utils
 * \`\`\`
 */

export { ProjectManagementOverview } from "./overview"
export { Projects } from "./projects"
export { Tasks } from "./tasks"
export { Clients } from "./clients"
export { TimeOffRequestsPage } from "./time-off"
export type { Client, ClientFormData, ClientStatus } from "./clients"
`,
)

// backward-compatible re-exports at root
const reexports = [
  ["client-management.tsx", `export { Clients } from "./clients"\n`],
  ["project-management.tsx", `export { Projects } from "./projects"\n`],
  ["task-management.tsx", `export { Tasks } from "./tasks"\n`],
  ["Overview.tsx", `export { ProjectManagementOverview } from "./overview"\n`],
  ["time-off-requests-page.tsx", `export { TimeOffRequestsPage } from "./time-off"\n`],
]
for (const [file, content] of reexports) {
  fs.writeFileSync(path.join(root, file), content)
}

console.log("Split remaining modules and wrote barrels + re-exports")
