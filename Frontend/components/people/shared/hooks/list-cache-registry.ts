type CacheSlot = {
  data: unknown | null
  lastFetchTime: number
  fetchPromise: Promise<void> | null
}

const slots = new Map<string, CacheSlot>()

function getSlot(key: string): CacheSlot {
  let slot = slots.get(key)
  if (!slot) {
    slot = { data: null, lastFetchTime: 0, fetchPromise: null }
    slots.set(key, slot)
  }
  return slot
}

export function readCache<T>(key: string): T | null {
  return (getSlot(key).data as T | null) ?? null
}

export function writeCache<T>(key: string, data: T): void {
  const slot = getSlot(key)
  slot.data = data
  slot.lastFetchTime = Date.now()
}

export function getLastFetchTime(key: string): number {
  return getSlot(key).lastFetchTime
}

export function getFetchPromise(key: string): Promise<void> | null {
  return getSlot(key).fetchPromise
}

export function setFetchPromise(key: string, promise: Promise<void> | null): void {
  getSlot(key).fetchPromise = promise
}

export function touchFetchTime(key: string): void {
  getSlot(key).lastFetchTime = Date.now()
}

export function hasCachedData(key: string): boolean {
  return getSlot(key).data !== null
}

/** Clears cached data for a key (e.g. after logout). */
export function invalidateCache(key: string): void {
  const slot = getSlot(key)
  slot.data = null
  slot.lastFetchTime = 0
  slot.fetchPromise = null
}

/** Clears all in-memory list caches (members, projects, clients, etc.). */
export function clearAllListCaches(): void {
  slots.clear()
}
