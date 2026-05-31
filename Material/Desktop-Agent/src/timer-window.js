import { BrowserWindow, ipcMain, screen } from "electron";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const TIMER_WIDTH = 300;
const TIMER_HEIGHT = 280;

/** @type {BrowserWindow|null} */
let timerWindow = null;

function positionTimerWindow(win) {
  const { workArea } = screen.getPrimaryDisplay();
  const x = Math.round(workArea.x + workArea.width - TIMER_WIDTH - 24);
  const y = Math.round(workArea.y + workArea.height - TIMER_HEIGHT - 24);
  win.setBounds({ x, y, width: TIMER_WIDTH, height: TIMER_HEIGHT });
}

/**
 * @param {{ fetchSession: () => Promise<object|null>, postSessionAction: (action: string, counters?: object) => Promise<object|null> }} api
 */
export function registerTimerWindowIpc(api) {
  ipcMain.handle("timer:session", async () => api.fetchSession());
  ipcMain.handle("timer:action", async (_event, action, counters) =>
    api.postSessionAction(action, counters),
  );
  ipcMain.handle("timer:hide", () => {
    hideTimerWindow();
  });
}

export function showTimerWindow() {
  if (timerWindow && !timerWindow.isDestroyed()) {
    positionTimerWindow(timerWindow);
    timerWindow.show();
    timerWindow.focus();
    return;
  }

  timerWindow = new BrowserWindow({
    width: TIMER_WIDTH,
    height: TIMER_HEIGHT,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    resizable: false,
    skipTaskbar: false,
    show: false,
    hasShadow: true,
    webPreferences: {
      preload: path.join(__dirname, "timer-preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });

  timerWindow.setAlwaysOnTop(true, "screen-saver");
  positionTimerWindow(timerWindow);
  timerWindow.loadFile(path.join(__dirname, "timer.html"));
  timerWindow.once("ready-to-show", () => {
    if (timerWindow && !timerWindow.isDestroyed()) timerWindow.show();
  });
  timerWindow.on("closed", () => {
    timerWindow = null;
  });
}

export function hideTimerWindow() {
  if (timerWindow && !timerWindow.isDestroyed()) {
    timerWindow.hide();
  }
}

export function destroyTimerWindow() {
  if (timerWindow && !timerWindow.isDestroyed()) {
    timerWindow.destroy();
  }
  timerWindow = null;
}

export function isTimerWindowVisible() {
  return Boolean(timerWindow && !timerWindow.isDestroyed() && timerWindow.isVisible());
}
