import { lazy, type ComponentType, type LazyExoticComponent } from "react"
import type { AppChunkId, PageChunkProps } from "./types"

type ChunkModule = { default: ComponentType<PageChunkProps> }

/** Domain route bundles — loaded on first visit to any page in that domain. */
export const CHUNK_COMPONENTS: Record<AppChunkId, LazyExoticComponent<ComponentType<PageChunkProps>>> = {
  dashboard: lazy(() => import("./chunks/dashboard-chunk") as Promise<ChunkModule>),
  people: lazy(() => import("./chunks/people-chunk") as Promise<ChunkModule>),
  projects: lazy(() => import("./chunks/projects-chunk") as Promise<ChunkModule>),
  activity: lazy(() => import("./chunks/activity-chunk") as Promise<ChunkModule>),
  timesheets: lazy(() => import("./chunks/timesheets-chunk") as Promise<ChunkModule>),
  reports: lazy(() => import("./chunks/reports-chunk") as Promise<ChunkModule>),
  financials: lazy(() => import("./chunks/financials-chunk") as Promise<ChunkModule>),
  settings: lazy(() => import("./chunks/settings-chunk") as Promise<ChunkModule>),
  profile: lazy(() => import("./chunks/profile-chunk") as Promise<ChunkModule>),
}

/** Raw import fns for idle prefetch (no React wrapper). */
export const CHUNK_IMPORTS: Record<AppChunkId, () => Promise<unknown>> = {
  dashboard: () => import("./chunks/dashboard-chunk"),
  people: () => import("./chunks/people-chunk"),
  projects: () => import("./chunks/projects-chunk"),
  activity: () => import("./chunks/activity-chunk"),
  timesheets: () => import("./chunks/timesheets-chunk"),
  reports: () => import("./chunks/reports-chunk"),
  financials: () => import("./chunks/financials-chunk"),
  settings: () => import("./chunks/settings-chunk"),
  profile: () => import("./chunks/profile-chunk"),
}
