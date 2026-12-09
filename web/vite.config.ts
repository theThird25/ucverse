import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import path from "node:path";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],

  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },

  server: {
    host: "0.0.0.0",
    port: 5173,
    strictPort: true,

    watch: {
      usePolling: true,
    },

    proxy: {
      "/api": {
        target:
          process.env.BACKEND_URL ||
          "http://localhost:8080",
        changeOrigin: true,
      },

      "/psgc": {
        target: "https://psgc.cloud",
        changeOrigin: true,
        secure: true,
        rewrite: (path) =>
          path.replace(/^\/psgc/, "/api/v2"),
      },
    },
  },
});