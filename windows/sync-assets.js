// Copies the shared web app files into windows/dist so Tauri can bundle them.
// Single source of truth: the web app at the repo root.
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const dist = path.join(__dirname, "dist");
const FILES = ["index.html", "manifest.json", "sw.js",
  "icon.svg", "icon-192.png", "icon-512.png", "apple-touch-icon.png"];

fs.mkdirSync(dist, { recursive: true });
for (const f of FILES) {
  fs.copyFileSync(path.join(root, f), path.join(dist, f));
}
console.log("synced " + FILES.length + " web assets -> windows/dist");
