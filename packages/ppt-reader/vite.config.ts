import { defineConfig, type Plugin } from 'vite'
import { fileURLToPath, URL } from 'node:url'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

/**
 * PdfView.tsx imports pdf-view.css for the site, where Vite puts it in the
 * page. In a library build that would be a separate file outside the Shadow
 * DOM, so the import is dropped here and element.css @imports the same file.
 */
const pdfViewCss: Plugin = {
  name: 'reader-pdf-view-css',
  enforce: 'pre',
  transform(code, id) {
    if (!id.endsWith('/tools/reader/PdfView.tsx')) return
    const line = "import './pdf-view.css'\n"
    if (!code.includes(line)) this.error('PdfView.tsx no longer imports pdf-view.css as expected')
    return code.replace(line, '')
  },
}

// Library build of the site's reader tool. React is bundled, so a page
// needs nothing but one <script type="module">.
export default defineConfig({
  plugins: [pdfViewCss, react(), tailwindcss()],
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
