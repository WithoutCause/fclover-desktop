// Builds the React + Vite + Tailwind frontend into dist/
// (the directory embedded by main.go via `//go:embed all:dist`).
// Steps: `tsc --noEmit` (strict typecheck, incl. the i18n key-set check
// in src/i18n.ts), then `vite build`. No network beyond the local
// node_modules; all data is static mock data.
import { execSync } from "node:child_process";
import { build } from "vite";

execSync("node_modules/.bin/tsc --noEmit", { stdio: "inherit" });
await build({ configFile: "vite.config.ts" });
console.log("tsc + vite build -> dist/ done");
