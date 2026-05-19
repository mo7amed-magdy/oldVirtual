import { useEffect, useState, type RefObject } from "react"

const MIN_ROW_HEIGHT_PX = 52

/**
 * When the table body has extra vertical space (sparse page), returns a min row
 * height so visible rows expand evenly instead of leaving a blank gap below.
 */
export function useDistributedRowHeight(
  containerRef: RefObject<HTMLElement | null>,
  enabled: boolean,
  visibleRowCount: number,
): number | undefined {
  const [rowHeight, setRowHeight] = useState<number | undefined>(undefined)

  useEffect(() => {
    if (!enabled || visibleRowCount < 1) {
      setRowHeight(undefined)
      return
    }

    const el = containerRef.current
    if (!el) return

    const measure = (): void => {
      const containerHeight = el.getBoundingClientRect().height
      const thead = el.querySelector("thead")
      const theadHeight = thead?.getBoundingClientRect().height ?? 0
      const borderFudge = Math.max(0, visibleRowCount - 1)
      const bodyHeight = containerHeight - theadHeight - borderFudge
      if (bodyHeight < MIN_ROW_HEIGHT_PX) return
      const next = Math.max(MIN_ROW_HEIGHT_PX, Math.floor(bodyHeight / visibleRowCount))
      setRowHeight((prev) => (prev === next ? prev : next))
    }

    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    window.addEventListener("resize", measure)
    return () => {
      observer.disconnect()
      window.removeEventListener("resize", measure)
    }
  }, [containerRef, enabled, visibleRowCount])

  return rowHeight
}
