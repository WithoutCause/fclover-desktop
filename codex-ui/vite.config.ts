import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// Frontend root is codex-ui/frontend; the build emits into codex-ui/dist
// (the directory main.go embeds with `//go:embed all:dist`).
// base "./" keeps asset URLs relative so the bundle loads both from a
// static file server and from MyGo's mygo://localhost scheme.
export default defineConfig({
  root: "frontend",
  base: "./",
  plugins: [react(), tailwindcss()],
  build: {
    outDir: "../dist",
    emptyOutDir: true
  }
});
