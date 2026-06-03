import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

// @ts-expect-error process is a nodejs global
const host = process.env.TAURI_DEV_HOST;

// https://vite.dev/config/
export default defineConfig(async () => ({
  plugins: [react()],

  // Path aliases — matches Frontend's @/ convention
  // All synced code lives in src/frontend/, so @/ points there
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src/frontend"),
      "@tauri": path.resolve(__dirname, "./src/tauri"),
    },
  },

  // CSS — Tailwind v4 handled via PostCSS
  css: {
    postcss: "./postcss.config.mjs",
  },

  // Vite options tailored for Tauri development
  clearScreen: false,
  server: {
    port: 1420,
    strictPort: true,
    host: host || false,
    hmr: host
      ? {
          protocol: "ws",
          host,
          port: 1421,
        }
      : undefined,
    watch: {
      // Tell Vite to ignore watching src-tauri (Rust rebuilds separately)
      ignored: ["**/src-tauri/**"],
    },
  },
}));
