/**
 * Public API — import only from this file outside `Projects/`.
 *
 * ```
 * Projects/
 * ├── overview/     ProjectManagementOverview
 * ├── projects/     Projects
 * ├── tasks/        Tasks
 * ├── clients/      Clients
 * ├── time-off/     TimeOffRequestsPage
 * └── shared/       internal primitives & utils
 * ```
 */

export { ProjectManagementOverview } from "./overview"
export { Projects } from "./projects"
export { Tasks } from "./tasks"
export { Clients } from "./clients"
export { TimeOffRequestsPage } from "./time-off"
export type { Client, ClientFormData, ClientStatus } from "./clients"
