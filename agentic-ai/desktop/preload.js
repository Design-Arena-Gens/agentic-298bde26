const { contextBridge } = require("electron");

contextBridge.exposeInMainWorld("axiomAgent", {
  target: process.env.AGENTIC_APP_URL,
});
