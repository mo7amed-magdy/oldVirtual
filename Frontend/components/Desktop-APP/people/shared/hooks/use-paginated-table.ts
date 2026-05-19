import { useEffect, useMemo, useState } from "react"
import { PEOPLE_TABLE_ROWS_PER_PAGE } from "../constants"

export type UsePaginatedTableResult<T> = {
  currentPage: number
  setCurrentPage: (page: number | ((prev: number) => number)) => void
  totalPages: number
  visibleRows: T[]
  fillsRemaining: boolean
  rowsPerPage: number
}

export function usePaginatedTable<T>(
  items: T[],
  rowsPerPage: number = PEOPLE_TABLE_ROWS_PER_PAGE,
): UsePaginatedTableResult<T> {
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
