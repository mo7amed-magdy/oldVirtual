import { contextBridge, ipcRenderer } from "electron";

contextBridge.exposeInMainWorld("vtTimer", {
  getSession: () => ipcRenderer.invoke("timer:session"),
  postAction: (action, counters) => ipcRenderer.invoke("timer:action", action, counters),
  hide: () => ipcRenderer.invoke("timer:hide"),
});
