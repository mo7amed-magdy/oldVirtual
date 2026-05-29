"use client"

import { memo, Suspense, useMemo } from "react"
import { CHUNK_COMPONENTS } from "./routes/chunk-loaders"
import { ChunkRouteFallback } from "./routes/chunk-fallbacks"
import { resolveChunkId } from "./routes/resolve-chunk"
import type { NavigateHandler } from "./routes/types"

type PageContentProps = {
  activeItem: string
  onNavigate: NavigateHandler
}

function PageContentInner({ activeItem, onNavigate }: PageContentProps) {
  const chunkId = useMemo(() => resolveChunkId(activeItem), [activeItem])
  const Chunk = CHUNK_COMPONENTS[chunkId]

  return (
    <Suspense fallback={<ChunkRouteFallback pageId={activeItem} />}>
      <Chunk pageId={activeItem} onNavigate={onNavigate} />
    </Suspense>
  )
}

export const PageContent = memo(PageContentInner)
