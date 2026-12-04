// Copies the static frontend into dist/ (the directory embedded by main.go).
// No bundler, no network: plain HTML/CSS/JS, mock data only.
import { cpSync, rmSync, mkdirSync } from "node:fs";
rmSync("dist", { recursive: true, force: true });
mkdirSync("dist", { recursive: true });
cpSync("frontend", "dist", { recursive: true });
console.log("frontend -> dist/ copied");
