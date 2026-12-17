import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

// The site is served from GitHub Pages at https://rajath-hk.github.io/portfolio_rajath/,
// so production assets must be requested under that path. Override with BASE_PATH
// (for example BASE_PATH=/ for a custom domain or Netlify).
// Vercel (https://rajathhegde.vercel.app/) serves the site from the root; it sets VERCEL=1
// during its builds, so those builds use "/".
const PAGES_BASE = "/portfolio_rajath/";

export default defineConfig(({ command, isPreview }) => ({
  base:
    process.env.BASE_PATH ??
    (process.env.VERCEL ? "/" : command === "build" || isPreview ? PAGES_BASE : "/"),
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    // three.js lives in the lazily loaded KineticSculpture chunk (~220 KB gzip), fetched
    // only after the page is interactive and only when WebGL is available.
    chunkSizeWarningLimit: 900,
  },
}));
