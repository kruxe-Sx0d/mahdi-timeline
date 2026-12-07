import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Plain static SPA: the build output in `dist/` is served directly by
// Cloudflare Workers Static Assets (no Worker script, no SSR).
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { port: 5351, strictPort: false },
  build: { outDir: 'dist', emptyOutDir: true },
})
