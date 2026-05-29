import { app, Tray, Menu, nativeImage, shell, BrowserWindow } from "electron";
import path from "node:path";
import { fileURLToPath } from "node:url";
import Store from "electron-store";
import { API_URL, WEB_URL, AUTH_PORT } from "./config.js";
import { ApiClient } from "./api-client.js";
import { ActivityTracker } from "./tracker.js";
import { startAuthServer } from "./auth-server.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const store = new Store({ name: "virtual-tracker-agent" });
const api = new ApiClient();
const tracker = new ActivityTracker(api);

/** @type {Tray|null} */
let tray = null;
/** @type {string} */
let statusText = "Not signed in";

function setStatus(text) {
  statusText = text;
  rebuildMenu();
}

function rebuildMenu() {
  if (!tray) return;
  const signedIn = Boolean(api.idToken);
  tray.setToolTip(`Virtual Tracker Agent — ${statusText}`);
  tray.setContextMenu(
    Menu.buildFromTemplate([
      { label: `Status: ${statusText}`, enabled: false },
      { type: "separator" },
      {
        label: signedIn ? "Re-link account" : "Sign in",
        click: () => openAuthPage(),
      },
      {
        label: "Open Virtual Tracker",
        click: () => shell.openExternal(WEB_URL),
      },
      { type: "separator" },
      {
        label: "Quit",
        click: () => app.quit(),
      },
    ]),
  );
}

function openAuthPage() {
  shell.openExternal(`${WEB_URL}/agent-auth?port=${AUTH_PORT}`);
}

function applyTokens(idToken, refreshToken) {
  store.set("idToken", idToken);
  api.setToken(idToken);
  if (refreshToken) {
    store.set("refreshToken", refreshToken);
    api.setRefreshToken(refreshToken);
  }
}

function loadStoredToken() {
  const token = store.get("idToken");
  const refreshToken = store.get("refreshToken");
  if (typeof token === "string" && token.length > 20) {
    applyTokens(token, typeof refreshToken === "string" ? refreshToken : "");
    api.onTokensRefreshed = ({ idToken, refreshToken: nextRefresh }) => {
      applyTokens(idToken, nextRefresh);
    };
    setStatus("Signed in — waiting for timer");
    void api.registerAgent();
    tracker.start();
  }
}

function onTokenReceived({ idToken, refreshToken }) {
  applyTokens(idToken, refreshToken || "");
  api.onTokensRefreshed = ({ idToken: nextId, refreshToken: nextRefresh }) => {
    applyTokens(nextId, nextRefresh);
  };
  setStatus("Signed in — waiting for timer");
  void api.registerAgent();
  tracker.start();
  rebuildMenu();
}

app.whenReady().then(() => {
  const icon = nativeImage.createEmpty();
  tray = new Tray(icon);
  rebuildMenu();

  startAuthServer({ onToken: onTokenReceived });
  loadStoredToken();

  tracker.onActivityPing = () => setStatus("Task session active");

  if (!api.idToken) {
    openAuthPage();
  }

  console.log(`[agent] API: ${API_URL}`);
  console.log("[agent] Linked for sign-in only. Screen/app capture runs during task tracking (not enabled yet).");
});

app.on("window-all-closed", (e) => {
  e.preventDefault();
});

app.on("before-quit", () => {
  tracker.stop();
});
