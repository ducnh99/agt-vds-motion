import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from 'node:url';

const workspace = fileURLToPath(new URL('..', import.meta.url)).replace(/\\/g, '/').replace(/\/$/, '');

export default defineConfig({
  plugins: [react(), tailwindcss()],
  root: ".",
  server: {
    port: Number(process.env.STUDIO_WEB_PORT ?? 3001),
    open: process.env.STUDIO_NO_OPEN !== '1',
    strictPort: true,
    // Runtime heartbeats/backups must not trigger Vite's full-page reload fallback.
    watch: { ignored: ['.updates', 'studio-projects', 'output', 'releases'].map(dir => `${workspace}/${dir}/**`) },
    proxy: {
      "/api": {
        target: `http://localhost:${process.env.STUDIO_PORT ?? 3002}`,
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: "dist",
    emptyOutDir: true,
    rollupOptions: {
      output: {
        manualChunks: {
          "react-vendor": ["react", "react-dom"],
          icons: ["lucide-react"],
        },
      },
    },
  },
});
