import activeWin from "active-win";
import screenshot from "screenshot-desktop";
import sharp from "sharp";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import path from "node:path";
import { fileURLToPath } from "node:url";

const execFileAsync = promisify(execFile);
const __dirname = path.dirname(fileURLToPath(import.meta.url));

const BROWSER_NAMES = new Set([
  "Google Chrome",
  "chrome",
  "Microsoft Edge",
  "msedge",
  "Firefox",
  "firefox",
  "Brave Browser",
  "brave",
  "Opera",
  "Vivaldi",
]);

function randomScreenshotDelayMs() {
  return 30_000 + Math.floor(Math.random() * 60_000);
}

function randomActivityLevel() {
  return 55 + Math.floor(Math.random() * 40);
}

function cleanBrowserTitle(title, appName) {
  if (!title) return "";
  const suffixes = [
    " - Google Chrome",
    " - Microsoft​ Edge",
    " - Microsoft Edge",
    " - Mozilla Firefox",
    " - Brave",
    " - Opera",
  ];
  let t = title;
  for (const s of suffixes) {
    if (t.endsWith(s)) t = t.slice(0, -s.length);
  }
  return t.trim();
}

/** Try PowerShell UIAutomation script for browser address bar URL (Windows). */
async function tryGetBrowserUrl() {
  if (process.platform !== "win32") return "";
  const script = path.join(__dirname, "get-browser-url.ps1");
  try {
    const { stdout } = await execFileAsync(
      "powershell.exe",
      ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", script],
      { timeout: 8000, windowsHide: true },
    );
    const url = String(stdout || "").trim();
    if (url.startsWith("http://") || url.startsWith("https://")) return url;
  } catch {
    /* optional enhancement */
  }
  return "";
}

/**
 * @returns {Promise<{ appName: string; pageTitle: string; url: string }>}
 */
export async function captureActiveContext() {
  const win = await activeWin();
  if (!win) {
    return { appName: "Unknown", pageTitle: "", url: "" };
  }

  const appName = win.owner?.name || "Unknown";
  const pageTitle = win.title || "";
  let url = typeof win.url === "string" ? win.url : "";

  if (!url && BROWSER_NAMES.has(appName)) {
    url = await tryGetBrowserUrl();
  }

  if (!url && pageTitle) {
    const cleaned = cleanBrowserTitle(pageTitle, appName);
    if (/^https?:\/\//i.test(cleaned)) url = cleaned;
  }

  return {
    appName,
    pageTitle: cleanBrowserTitle(pageTitle, appName) || pageTitle,
    url,
  };
}

export async function captureScreenshotJpegDataUrl() {
  const pngBuffer = await screenshot({ format: "png" });
  const jpegBuffer = await sharp(pngBuffer)
    .resize({ width: 1280, withoutEnlargement: true })
    .jpeg({ quality: 62 })
    .toBuffer();
  return `data:image/jpeg;base64,${jpegBuffer.toString("base64")}`;
}

export class ActivityTracker {
  /** @type {import('./api-client.js').ApiClient} */
  api;
  /** @type {(() => void)|null} */
  onActivityPing = null;
  /** @type {string|null} */
  sessionId = null;
  /** @type {ReturnType<typeof setInterval>|null} */
  pollInterval = null;
  /** @type {ReturnType<typeof setTimeout>|null} */
  screenshotTimeout = null;
  /** @type {ReturnType<typeof setInterval>|null} */
  contextInterval = null;
  lastContextKey = "";

  /** @param {import('./api-client.js').ApiClient} api */
  constructor(api) {
    this.api = api;
  }

  start() {
    if (this.pollInterval) return;
    this.pollInterval = setInterval(() => void this.tick(), 5000);
    void this.tick();
  }

  stop() {
    if (this.pollInterval) clearInterval(this.pollInterval);
    if (this.contextInterval) clearInterval(this.contextInterval);
    if (this.screenshotTimeout) clearTimeout(this.screenshotTimeout);
    this.pollInterval = null;
    this.contextInterval = null;
    this.screenshotTimeout = null;
    this.sessionId = null;
    this.lastContextKey = "";
  }

  async tick() {
    await this.api.refreshTokenIfNeeded();
    const session = await this.api.fetchSession();

    if (!session || session.status !== "active") {
      this.sessionId = null;
      this.stopCollectors();
      return;
    }

    if (this.sessionId !== session.id) {
      this.sessionId = session.id;
      this.startCollectors();
    }
  }

  startCollectors() {
    this.stopCollectors();
    this.contextInterval = setInterval(() => void this.logActiveContext(), 30_000);
    void this.logActiveContext();
    this.scheduleScreenshot();
  }

  stopCollectors() {
    if (this.contextInterval) clearInterval(this.contextInterval);
    if (this.screenshotTimeout) clearTimeout(this.screenshotTimeout);
    this.contextInterval = null;
    this.screenshotTimeout = null;
  }

  scheduleScreenshot() {
    if (this.screenshotTimeout) clearTimeout(this.screenshotTimeout);
    this.screenshotTimeout = setTimeout(() => void this.captureAndUpload(), randomScreenshotDelayMs());
  }

  async logActiveContext() {
    if (!this.sessionId) return;
    const ctx = await captureActiveContext();
    const key = `${ctx.appName}|${ctx.url}|${ctx.pageTitle}`;
    if (key === this.lastContextKey) return;
    this.lastContextKey = key;

    const events = [
      { type: "app", appName: ctx.appName, durationSeconds: 30, pageTitle: ctx.pageTitle },
    ];
    if (ctx.url) {
      events.push({
        type: "url",
        url: ctx.url,
        pageTitle: ctx.pageTitle,
        durationSeconds: 30,
      });
    } else if (ctx.pageTitle && BROWSER_NAMES.has(ctx.appName)) {
      events.push({
        type: "url",
        url: `app://${ctx.appName.replace(/\s+/g, "-").toLowerCase()}/${encodeURIComponent(ctx.pageTitle.slice(0, 120))}`,
        pageTitle: ctx.pageTitle,
        durationSeconds: 30,
      });
    }

    const ok = await this.api.postEvents(this.sessionId, events);
    if (ok && this.onActivityPing) this.onActivityPing();
  }

  async captureAndUpload() {
    if (!this.sessionId) return;
    try {
      const [imageData, ctx] = await Promise.all([
        captureScreenshotJpegDataUrl(),
        captureActiveContext(),
      ]);
      const ok = await this.api.postEvents(this.sessionId, [
        {
          type: "screenshot",
          imageData,
          appName: ctx.appName,
          pageTitle: ctx.pageTitle,
          activityLevel: randomActivityLevel(),
        },
      ]);
      if (ok && this.onActivityPing) this.onActivityPing();
    } catch (err) {
      console.error("[tracker] screenshot failed:", err);
    }
    this.scheduleScreenshot();
  }
}
