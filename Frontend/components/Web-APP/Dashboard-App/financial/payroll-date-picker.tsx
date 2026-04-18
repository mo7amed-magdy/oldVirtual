"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
] as const
const DAY_NAMES = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"] as const

function getDIM(y: number, m: number): number {
  return new Date(y, m + 1, 0).getDate()
}

function getFDOW(y: number, m: number): number {
  const d = new Date(y, m, 1).getDay()
  return d === 0 ? 6 : d - 1
}

function parseYMD(s: string): Date | null {
  const p = s.split("-").map(Number)
  if (p.length !== 3 || p.some(Number.isNaN)) return null
  const [y, mo, d] = p
  const dt = new Date(y, mo - 1, d)
  return dt.getFullYear() === y && dt.getMonth() === mo - 1 && dt.getDate() === d ? dt : null
}

function toYMD(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, "0")
  const day = String(d.getDate()).padStart(2, "0")
  return `${y}-${m}-${day}`
}

function fmtDisplay(d: Date): string {
  return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" })
}

function sameDay(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
}

/** Hidden-scrollbar utility classes for scrollable regions */
const hideScrollbar =
  "scrollbar-none [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"

type MonthKey = { y: number; m: number }

function buildMonthRange(startY: number, startM: number, count: number): MonthKey[] {
  const out: MonthKey[] = []
  let y = startY
  let m = startM
  for (let i = 0; i < count; i++) {
    out.push({ y, m })
    m += 1
    if (m > 11) {
      m = 0
      y += 1
    }
  }
  return out
}

function MonthGrid({
  year,
  month,
  selected,
  onSelect,
}: {
  year: number
  month: number
  selected: Date
  onSelect: (d: Date) => void
}) {
  const dim = getDIM(year, month)
  const fdow = getFDOW(year, month)
  const prevDim = getDIM(year, month - 1 < 0 ? 11 : month - 1)
  const cells: { date: Date; inMonth: boolean }[] = []

  for (let i = 0; i < fdow; i++) {
    const d =
      month === 0
        ? new Date(year - 1, 11, prevDim - fdow + 1 + i)
        : new Date(year, month - 1, prevDim - fdow + 1 + i)
    cells.push({ date: d, inMonth: false })
  }
  for (let day = 1; day <= dim; day++) {
    cells.push({ date: new Date(year, month, day), inMonth: true })
  }
  const rem = 42 - cells.length
  for (let i = 1; i <= rem; i++) {
    const d = month === 11 ? new Date(year + 1, 0, i) : new Date(year, month + 1, i)
    cells.push({ date: d, inMonth: false })
  }

  return (
    <div className="grid grid-cols-7 gap-y-0.5">
      {cells.map((cell, i) => {
        const isSel = cell.inMonth && sameDay(cell.date, selected)
        if (!cell.inMonth) {
          return (
            <div
              key={`${cell.date.getTime()}-${i}`}
              className="flex h-9 items-center justify-center text-sm text-slate-300"
            >
              {cell.date.getDate()}
            </div>
          )
        }
        return (
          <button
            key={`${cell.date.getTime()}-${i}`}
            type="button"
            onClick={() => onSelect(cell.date)}
            className={cn(
              "flex h-9 items-center justify-center rounded-full text-sm transition-colors",
              !isSel && "text-slate-800 hover:bg-slate-100",
              isSel && "bg-blue-500 font-semibold text-white hover:bg-blue-600"
            )}
          >
            {cell.date.getDate()}
          </button>
        )
      })}
    </div>
  )
}

export function PayrollDatePicker({
  valueYMD,
  onChangeYMD,
  className,
}: {
  valueYMD: string
  onChangeYMD: (ymd: string) => void
  className?: string
}) {
  const selected = useMemo(() => parseYMD(valueYMD) ?? new Date(), [valueYMD])
  const [open, setOpen] = useState(false)
  const [headerYM, setHeaderYM] = useState<MonthKey>({
    y: selected.getFullYear(),
    m: selected.getMonth(),
  })

  const triggerRef = useRef<HTMLButtonElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const popoverRef = useRef<HTMLDivElement>(null)
  const [coords, setCoords] = useState({ top: 0, left: 0, width: 0 })

  const flatMonths = useMemo(() => buildMonthRange(2024, 0, 60), [])

  const syncHeaderFromScroll = useCallback(() => {
    const root = scrollRef.current
    if (!root) return
    const rootRect = root.getBoundingClientRect()
    const mid = rootRect.top + Math.min(48, rootRect.height * 0.15)
    let best: MonthKey | null = null
    let bestDist = Infinity
    root.querySelectorAll<HTMLElement>("[data-cal-month]").forEach(el => {
      const r = el.getBoundingClientRect()
      if (r.bottom < rootRect.top || r.top > rootRect.bottom) return
      const dist = Math.abs(r.top + r.height / 2 - mid)
      const raw = el.dataset.calMonth
      if (!raw) return
      const [y, m] = raw.split("-").map(Number)
      if (dist < bestDist) {
        bestDist = dist
        best = { y, m }
      }
    })
    if (best) setHeaderYM(best)
  }, [])

  const scrollToMonth = useCallback((y: number, m: number) => {
    const el = document.getElementById(`payroll-cal-${y}-${m}`)
    el?.scrollIntoView({ behavior: "smooth", block: "start" })
  }, [])

  const flatIndex = useCallback(
    (y: number, m: number) => flatMonths.findIndex(x => x.y === y && x.m === m),
    [flatMonths]
  )

  const goPrevMonth = useCallback(() => {
    const i = flatIndex(headerYM.y, headerYM.m)
    if (i > 0) {
      const { y, m } = flatMonths[i - 1]
      scrollToMonth(y, m)
    }
  }, [flatIndex, flatMonths, headerYM, scrollToMonth])

  const goNextMonth = useCallback(() => {
    const i = flatIndex(headerYM.y, headerYM.m)
    if (i >= 0 && i < flatMonths.length - 1) {
      const { y, m } = flatMonths[i + 1]
      scrollToMonth(y, m)
    }
  }, [flatIndex, flatMonths, headerYM, scrollToMonth])

  useEffect(() => {
    if (!open) return
    const t = triggerRef.current
    if (!t) return
    const r = t.getBoundingClientRect()
    setCoords({ top: r.bottom + 6, left: r.left, width: r.width })
  }, [open])

  useEffect(() => {
    if (!open) return
    const y = selected.getFullYear()
    const m = selected.getMonth()
    setHeaderYM({ y, m })
    const id = requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        scrollToMonth(y, m)
        syncHeaderFromScroll()
      })
    })
    const t = window.setTimeout(() => syncHeaderFromScroll(), 200)
    return () => {
      cancelAnimationFrame(id)
      window.clearTimeout(t)
    }
  }, [open, selected, scrollToMonth, syncHeaderFromScroll])

  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => {
      const t = e.target as Node
      if (popoverRef.current?.contains(t) || triggerRef.current?.contains(t)) return
      setOpen(false)
    }
    document.addEventListener("mousedown", onDown)
    return () => document.removeEventListener("mousedown", onDown)
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false)
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [open])

  const popover =
    open &&
    typeof document !== "undefined" &&
    createPortal(
      <div
        ref={popoverRef}
        style={{
          position: "fixed",
          top: coords.top,
          left: Math.max(8, Math.min(coords.left, window.innerWidth - 288 - 8)),
          zIndex: 200000,
          width: 280,
        }}
        className="rounded-xl border border-slate-200 bg-white p-3 shadow-xl"
        role="dialog"
        aria-label="Choose date"
      >
        <div className="mb-2 flex items-center justify-between px-0.5">
          <button
            type="button"
            onClick={goPrevMonth}
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
            aria-label="Previous month"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <div className="text-center text-sm">
            <span className="font-bold text-blue-500">{MONTHS[headerYM.m]}</span>
            <span className="text-slate-400"> {headerYM.y}</span>
          </div>
          <button
            type="button"
            onClick={goNextMonth}
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
            aria-label="Next month"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <div
          ref={scrollRef}
          onScroll={syncHeaderFromScroll}
          className={cn(
            "max-h-[min(280px,calc(100vh-220px))] overflow-y-auto scroll-smooth snap-y snap-proximity",
            hideScrollbar
          )}
        >
          {flatMonths.map(({ y, m }) => (
            <div
              key={`${y}-${m}`}
              id={`payroll-cal-${y}-${m}`}
              data-cal-month={`${y}-${m}`}
              className="snap-start border-b border-slate-100 pb-3 pt-1 last:border-b-0 last:pb-1"
            >
              <div className="mb-1.5 grid grid-cols-7">
                {DAY_NAMES.map(n => (
                  <div key={`${y}-${m}-${n}`} className="py-1 text-center text-xs font-bold text-slate-600">
                    {n}
                  </div>
                ))}
              </div>
              <MonthGrid
                year={y}
                month={m}
                selected={selected}
                onSelect={d => {
                  onChangeYMD(toYMD(d))
                  setOpen(false)
                }}
              />
            </div>
          ))}
        </div>
      </div>,
      document.body
    )

  return (
    <div className={cn("relative", className)}>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(o => !o)}
        className={cn(
          "relative flex w-full items-center justify-between gap-2 rounded-xl border border-blue-400 py-3 pl-4 pr-11 text-left text-sm text-slate-800 transition-shadow focus:outline-none focus:ring-2 focus:ring-blue-400/30"
        )}
      >
        <span>{fmtDisplay(selected)}</span>
        <Calendar className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-blue-500" />
      </button>
      {popover}
    </div>
  )
}


