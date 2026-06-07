const EXE_DISPLAY_NAMES: Record<string, string> = {
  "chrome.exe": "Google Chrome",
  "msedge.exe": "Microsoft Edge",
  "firefox.exe": "Mozilla Firefox",
  "brave.exe": "Brave",
  "cursor.exe": "Cursor",
  "code.exe": "VS Code",
  "explorer.exe": "File Explorer",
  "python.exe": "Python",
  "pythonw.exe": "Python",
}

function isInvalidAppToken(name: string): boolean {
  const text = name.trim()
  if (!text || text.toLowerCase() === "unknown") return true
  const lower = text.toLowerCase()
  return lower.includes("://") || lower.includes("media-stream") || lower.startsWith("current-web-contents")
}

/** Friendly label for activity app rows (also cleans legacy web-capture stream IDs). */
export function formatActivityAppName(raw: string): string | null {
  const name = (raw || "").trim()
  if (isInvalidAppToken(name)) return null

  const mapped = EXE_DISPLAY_NAMES[name.toLowerCase()]
  if (mapped) return mapped

  if (name.toLowerCase().endsWith(".exe")) {
    const stem = name.slice(0, -4).replace(/\./g, " ").trim()
    return stem ? stem.charAt(0).toUpperCase() + stem.slice(1) : null
  }

  return name
}
