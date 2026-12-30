import { copyFileSync } from 'node:fs'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

// GitHub Pages has no SPA rewrites: serving the app as 404.html makes deep links like /now work.
const spaFallback = (): Plugin => ({
  name: 'spa-fallback',
  apply: 'build',
  closeBundle: () => copyFileSync('dist/index.html', 'dist/404.html'),
})

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), spaFallback()],
  base: '/nathangwang.github.io/', // For GitHub Pages project site
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
  },
})
