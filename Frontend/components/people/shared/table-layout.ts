export const TABLE_MIN_ROW_HEIGHT_PX = 52
export const TABLE_FALLBACK_THEAD_HEIGHT_PX = 44
export const TABLE_LAYOUT_SAFETY_PX = 4

export function measureTbodyArea(
  container: HTMLElement,
  visibleRowCount = 1,
): { containerHeight: number; theadHeight: number; tbodyArea: number } {
  const containerHeight = container.getBoundingClientRect().height
  const thead = container.querySelector("thead")
  const theadHeight = thead?.getBoundingClientRect().height ?? TABLE_FALLBACK_THEAD_HEIGHT_PX
  const borderFudge = Math.max(0, visibleRowCount - 1)
  const tbodyArea = Math.max(0, containerHeight - theadHeight - borderFudge)
  return { containerHeight, theadHeight, tbodyArea }
}

export function rowsThatFit(tbodyArea: number): number {
  const safeArea = Math.max(0, tbodyArea - TABLE_LAYOUT_SAFETY_PX)
  return Math.max(1, Math.floor(safeArea / TABLE_MIN_ROW_HEIGHT_PX))
}

export function distributeRowHeight(tbodyArea: number, visibleRowCount: number): number | undefined {
  if (visibleRowCount < 1 || tbodyArea < 1) return undefined
  const height = Math.floor(tbodyArea / visibleRowCount)
  return height >= 32 ? height : undefined
}
