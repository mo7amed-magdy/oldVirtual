const PREF_KEY = "vt-capture-pref"

export type CapturePreference = "ask" | "always" | "never"

export function getCapturePreference(): CapturePreference {
  if (typeof window === "undefined") return "ask"
  try {
    const v = localStorage.getItem(PREF_KEY)
    if (v === "always" || v === "never" || v === "ask") return v
  } catch {
    /* ignore */
  }
  return "ask"
}

export function setCapturePreference(pref: CapturePreference): void {
  if (typeof window === "undefined") return
  try {
    localStorage.setItem(PREF_KEY, pref)
  } catch {
    /* ignore */
  }
}
