"use client"

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react"

type PageSearchContextValue = {
  query: string
  setQuery: (value: string) => void
  clearQuery: () => void
}

const PageSearchContext = createContext<PageSearchContextValue | null>(null)

const noop = () => {}

export function PageSearchProvider({
  children,
  activePageId,
}: {
  children: ReactNode
  activePageId: string
}) {
  const [query, setQuery] = useState("")

  useEffect(() => {
    setQuery("")
  }, [activePageId])

  const clearQuery = useCallback(() => setQuery(""), [])

  const value = useMemo(
    () => ({ query, setQuery, clearQuery }),
    [query, clearQuery],
  )

  return (
    <PageSearchContext.Provider value={value}>{children}</PageSearchContext.Provider>
  )
}

/** Page-local table/list filter query (each page owns its search input; not the top bar). */
export function usePageSearch(): PageSearchContextValue {
  const ctx = useContext(PageSearchContext)
  if (!ctx) {
    return { query: "", setQuery: noop, clearQuery: noop }
  }
  return ctx
}
