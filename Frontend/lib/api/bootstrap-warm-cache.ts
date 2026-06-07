import { BOOTSTRAP_WARM_TTL_MS } from "@/lib/config/firestore-throttle"

const STORAGE_KEY = "vt-bootstrap-warm-v1"

type WarmRecord = {
  uid: string
  at: number
}

export function shouldSkipBootstrapWarm(uid: string): boolean {
  if (typeof window === "undefined" || !uid) return false
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY)
    if (!raw) return false
    const rec = JSON.parse(raw) as WarmRecord
    return rec.uid === uid && Date.now() - rec.at < BOOTSTRAP_WARM_TTL_MS
  } catch {
    return false
  }
}

export function markBootstrapWarm(uid: string): void {
  if (typeof window === "undefined" || !uid) return
  try {
    const rec: WarmRecord = { uid, at: Date.now() }
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(rec))
  } catch {
    /* private mode */
  }
}

export function clearBootstrapWarm(): void {
  if (typeof window === "undefined") return
  try {
    sessionStorage.removeItem(STORAGE_KEY)
  } catch {
    /* ignore */
  }
}
