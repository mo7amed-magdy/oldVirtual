import { useEffect, useMemo, useState, type RefObject } from "react"

/** Lowest-priority columns are hidden first when the table is too narrow. */
export const MEMBER_COL_AUTO_HIDE_PRIORITY = [
  "email",
  "phone",
  "teams",
  "projects",
  "limits",
  "payment",
  "date_added",
  "role",
  "status",
] as const

export const INVITE_COL_AUTO_HIDE_PRIORITY = [
  "teams",
  "projects",
  "payment",
  "weeklyLimit",
  "role",
  "status",
] as const

export const MEMBER_COL_MIN_WIDTH: Record<string, number> = {
  status: 88,
  role: 96,
  projects: 108,
  payment: 96,
  limits: 88,
  date_added: 116,
  teams: 108,
  phone: 120,
  email: 152,
}

export const INVITE_COL_MIN_WIDTH: Record<string, number> = {
  email: 240,
  role: 96,
  teams: 108,
  projects: 108,
  payment: 96,
  weeklyLimit: 112,
  status: 120,
}

export function useAutoHiddenTableColumns(
  containerRef: RefObject<HTMLElement | null>,
  enabledCols: Set<string>,
  colOrder: string[],
  hidePriority: readonly string[],
  colMinWidths: Record<string, number>,
  fixedWidth: number,
): Set<string> {
  const [autoHidden, setAutoHidden] = useState<Set<string>>(() => new Set())
  const enabledKey = useMemo(
    () => colOrder.filter((key) => enabledCols.has(key)).join("|"),
    [colOrder, enabledCols],
  )

  useEffect(() => {
    const el = containerRef.current
    if (!el) return

    const compute = () => {
      const available = el.clientWidth
      const orderedEnabled = colOrder.filter((key) => enabledCols.has(key))
      const hidden = new Set<string>()
      const visibleKeys = [...orderedEnabled]

      const totalWidth = (keys: string[]) =>
        fixedWidth + keys.reduce((sum, key) => sum + (colMinWidths[key] ?? 100), 0)

      let width = totalWidth(visibleKeys)

      for (const key of hidePriority) {
        if (width <= available) break
        if (!visibleKeys.includes(key)) continue
        hidden.add(key)
        visibleKeys.splice(visibleKeys.indexOf(key), 1)
        width = totalWidth(visibleKeys)
      }

      setAutoHidden((prev) => {
        if (prev.size === hidden.size && [...hidden].every((key) => prev.has(key))) return prev
        return hidden
      })
    }

    compute()
    const observer = new ResizeObserver(compute)
    observer.observe(el)
    window.addEventListener("resize", compute)
    return () => {
      observer.disconnect()
      window.removeEventListener("resize", compute)
    }
  }, [containerRef, enabledKey, colOrder, hidePriority, colMinWidths, fixedWidth])

  return autoHidden
}
