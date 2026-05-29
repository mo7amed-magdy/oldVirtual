/**
 * App shell — lazy route chunks + layout helpers for `app/page.tsx`.
 *
 * ```
 * app/
 * ├── page-content.tsx      Memoized router (Suspense per domain chunk)
 * ├── page-layout.ts        Full-bleed page ids
 * ├── prefetch-routes.ts    Idle prefetch after login
 * └── routes/
 *     ├── resolve-chunk.ts  pageId → domain chunk
 *     ├── chunk-loaders.ts  React.lazy domain imports
 *     └── chunks/           One file per domain (dashboard, people, projects, …)
 *
 * Shell lives in ../layout/ and ../providers/; features in sibling folders (see components/README.md).
 * ```
 */

export { PageContent } from "./page-content"
export { FULL_BLEED_PAGE_IDS, isFullBleedPage } from "./page-layout"
export { prefetchAppRoutesForRole, prefetchChunkForPage } from "./prefetch-routes"
export { resolveChunkId } from "./routes/resolve-chunk"
export type { AppChunkId, NavigateHandler } from "./routes/types"
