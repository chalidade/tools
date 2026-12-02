import { defineConfig, type Plugin } from 'vite'
import { fileURLToPath, URL } from 'node:url'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

/**
 * A browser only starts a Worker from a script on the page's own origin, and
 * this package is loaded from a CDN, so the matching worker is inlined (Vite
 * starts it from a blob: URL) instead of emitted next to element.js.
 */
const inlineWorker: Plugin = {
  name: 'regex-inline-worker',
  enforce: 'pre',
  transform(code, id) {
    if (!id.endsWith('/tools/regex/Regex.tsx')) return
    if (!code.includes("new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' })")) this.error('Regex.tsx no longer starts its workers as expected')
    code = code.replace("new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' })", 'new RegexWorker()')
    return `import RegexWorker from './worker.ts?worker&inline'\n${code}`
  },
}

// Library build of the site's regex tool. React is bundled, so a page
// needs nothing but one <script type="module">.
export default defineConfig({
  plugins: [inlineWorker, react(), tailwindcss()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('../../src', import.meta.url)) },
  },
  define: { 'process.env.NODE_ENV': JSON.stringify('production') },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    lib: {
      entry: { index: 'src/index.ts', element: 'src/element.tsx' },
      formats: ['es'],
    },
    rollupOptions: {
      output: { chunkFileNames: 'chunks/[name]-[hash].js' },
    },
  },
})
