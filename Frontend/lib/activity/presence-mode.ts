/** When set, presence reporter uses this instead of auto idle/tracking detection. */
export type ManualPresenceMode = "online" | "active" | "idle" | null

let manualMode: ManualPresenceMode = null

export function setManualPresenceMode(mode: ManualPresenceMode): void {
  manualMode = mode
}

export function getManualPresenceMode(): ManualPresenceMode {
  return manualMode
}
