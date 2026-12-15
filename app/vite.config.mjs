import path from 'node:path'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'
import { DIST, ROOT, siteBase } from '../scripts/lib/site.mjs'
import { deckIndex } from './deck-index.mjs'

export default defineConfig({
  root: import.meta.dirname,
  base: siteBase(),
  plugins: [vue(), deckIndex()],
  server: { fs: { allow: [ROOT] } },
  build: {
    outDir: DIST,
    emptyOutDir: true,
    rollupOptions: {
      input: ['index.html', 'create/index.html', '404.html'].map((name) => path.join(import.meta.dirname, name)),
    },
  },
})
