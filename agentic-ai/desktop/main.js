const { app, BrowserWindow } = require("electron");
const path = require("node:path");

const DEFAULT_URL = "https://agentic-298bde26.vercel.app";

function resolveAppUrl() {
  const url = process.env.AGENTIC_APP_URL || DEFAULT_URL;
  if (!/^https?:\/\//.test(url)) {
    return `http://${url}`;
  }
  return url;
}

const APP_URL = resolveAppUrl();

function createWindow() {
  const window = new BrowserWindow({
    width: 1280,
    height: 900,
    minWidth: 1024,
    minHeight: 720,
    show: false,
    title: "Axiom Agentic Workspace",
    backgroundColor: "#020817",
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
    },
  });

  window.once("ready-to-show", () => {
    window.show();
  });

  window.loadURL(APP_URL);
}

app.whenReady().then(() => {
  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});
