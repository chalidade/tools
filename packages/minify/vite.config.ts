import { defineConfig, type Plugin } from 'vite'
import { fileURLToPath, URL } from 'node:url'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

/**
 * A browser only starts a Worker from a script on the page's own origin, and
 * this package is loaded from a CDN, so each worker is inlined (Vite
 * starts it from a blob: URL) instead of emitted next to element.js.
 */
const inlineWorker: Plugin = {
  name: 'minify-inline-worker',
  enforce: 'pre',
  transform(code, id) {
    if (!id.endsWith('/tools/minify/Minify.tsx')) return
    let head = ''
    for (const name of ['beautify', 'js', 'css', 'html']) {
      const call = `new Worker(new URL('./workers/${name}.ts', import.meta.url), { type: 'module' })`
      if (!code.includes(call)) this.error('Minify.tsx no longer starts its workers as expected')
      head += `import W_${name} from './workers/${name}.ts?worker&inline'\n`
      code = code.replace(call, `new W_${name}()`)
    }
    return head + code
  },
}

// Library build of the site's minify tool. React is bundled, so a page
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
