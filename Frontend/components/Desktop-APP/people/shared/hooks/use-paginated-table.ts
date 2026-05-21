import { useEffect, useMemo, useState, type RefObject } from "react"
import { PEOPLE_TABLE_ROWS_PER_PAGE } from "../constants"

export type UsePaginatedTableResult<T> = {
  currentPage: number
  setCurrentPage: (page: number | ((prev: number) => number)) => void
  totalPages: number
  visibleRows: T[]
  fillsRemaining: boolean
  rowsPerPage: number
}

const MIN_ROW_HEIGHT_PX = 52
const HEADER_HEIGHT_PX = 44
const PAGINATION_HEIGHT_PX = 56

export function useDynamicRowCount(
  containerRef?: RefObject<HTMLElement | null>,
  defaultRowCount: number = PEOPLE_TABLE_ROWS_PER_PAGE
): number {
  const [rowCount, setRowCount] = useState(defaultRowCount)

  useEffect(() => {
    if (!containerRef) return

    const el = containerRef.current
    if (!el) return

    const measure = () => {
      const height = el.getBoundingClientRect().height
      const availableHeight = height - HEADER_HEIGHT_PX - PAGINATION_HEIGHT_PX
      const count = Math.max(3, Math.floor(availableHeight / MIN_ROW_HEIGHT_PX))
      setRowCount((prev) => (prev === count ? prev : count))
    }

    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    window.addEventListener("resize", measure)
    return () => {
      observer.disconnect()
      window.removeEventListener("resize", measure)
    }
  }, [containerRef])

  return rowCount
}

export function usePaginatedTable<T>(
  items: T[],
  defaultRowsPerPage: number = PEOPLE_TABLE_ROWS_PER_PAGE,
  containerRef?: RefObject<HTMLElement | null>,
): UsePaginatedTableResult<T> {
  const rowsPerPage = useDynamicRowCount(containerRef, defaultRowsPerPage)
  const [currentPage, setCurrentPage] = useState(1)

  const totalPages = Math.max(1, Math.ceil(items.length / rowsPerPage))

  useEffect(() => {
    setCurrentPage(1)
  }, [items, rowsPerPage])

  useEffect(() => {
    setCurrentPage((page) => Math.min(page, totalPages))
  }, [totalPages])

  const visibleRows = useMemo(() => {
    const start = (currentPage - 1) * rowsPerPage
    return items.slice(start, start + rowsPerPage)
  }, [items, currentPage, rowsPerPage])

  const fillsRemaining = items.length === 0 || visibleRows.length < rowsPerPage

  return {
    currentPage,
    setCurrentPage,
    totalPages,
    visibleRows,
    fillsRemaining,
    rowsPerPage,
  }
}
