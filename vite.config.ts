import { defineConfig, type Plugin } from 'vite'
import { createHash } from 'node:crypto'
import { gzipSync } from 'node:zlib'
import { readFileSync } from 'node:fs'
import { fileURLToPath, URL } from 'node:url'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

/**
 * Emits sw.js (from pwa/sw.js) with this build's app shell — index.html plus
 * the entry chunk, the chunks it imports statically, and their CSS — and a
 * version derived from those file names, so each deploy installs a fresh
 * worker. Tool chunks are left out on purpose: they are cached on first use.
 */
function serviceWorker(): Plugin {
  return {
    name: 'tools-service-worker',
    apply: 'build',
    generateBundle(_, bundle) {
      const core = new Set<string>(['index.html'])
      const visit = (name: string) => {
        const chunk = bundle[name]
        if (!chunk || chunk.type !== 'chunk' || core.has(name)) return
        core.add(name)
        chunk.viteMetadata?.importedCss.forEach((css) => core.add(css))
        chunk.imports.forEach(visit)
      }
      for (const [name, chunk] of Object.entries(bundle)) if (chunk.type === 'chunk' && chunk.isEntry) visit(name)
      const list = [...core].sort()
      const version = createHash('sha256').update(list.join('\n')).digest('hex').slice(0, 12)
      const template = readFileSync(fileURLToPath(new URL('./pwa/sw.js', import.meta.url)), 'utf8')
      this.emitFile({
        type: 'asset',
        fileName: 'sw.js',
        // Replace the code tokens, not their mentions in the header comment.
        source: template.replace("= '__VERSION__'", `= '${version}'`).replace('= __CORE__', `= ${JSON.stringify(list)}`),
      })
    },
  }
}

/**
 * Emits warm.json: for each tool, the files its page loads only once the tool
 * is used — its engine (wasm, workers, libraries, AI models) — with their size
 * and gzip size. The app reads it to fetch a light engine as soon as the tool
 * opens (lib/warm.ts) and to show progress while a heavy one downloads.
 * Tools are found by the `slug:` that precedes each `import('./<dir>/<File>')`
 * in the registry.
 */
function toolWarmMap(): Plugin {
  return {
    name: 'tools-warm-map',
    apply: 'build',
    generateBundle(_, bundle) {
      const registry = readFileSync(fileURLToPath(new URL('./src/tools/registry.ts', import.meta.url)), 'utf8')
      const slugOf = new Map<string, string>()
      let slug = ''
      for (const m of registry.matchAll(/slug: '([^']+)'|import\('\.\/([^']+)'\)/g)) {
        if (m[1]) slug = m[1]
        else if (slug && !slugOf.has(m[2])) slugOf.set(m[2], slug)
      }
      // What every page loads anyway: the entry and its static imports.
      const core = new Set<string>()
      const visitCore = (name: string) => {
        const chunk = bundle[name]
        if (!chunk || chunk.type !== 'chunk' || core.has(name)) return
        core.add(name)
        chunk.imports.forEach(visitCore)
      }
      for (const [name, chunk] of Object.entries(bundle)) if (chunk.type === 'chunk' && chunk.isEntry) visitCore(name)

      const size = new Map<string, [number, number]>()
      const sizeOf = (name: string): [number, number] => {
        if (!size.has(name)) {
          const out = bundle[name]
          const data = out.type === 'chunk' ? Buffer.from(out.code) : Buffer.from(out.source as string | Uint8Array)
          // The gzipped size is what crosses the network (and what the progress bar counts in).
          size.set(name, [data.length, gzipSync(data, { level: 6 }).length])
        }
        return size.get(name)!
      }
      const assetNames = Object.keys(bundle).filter((n) => bundle[n].type === 'asset')
      const map: Record<string, [string, number, number][]> = {}
      for (const [name, chunk] of Object.entries(bundle)) {
        if (chunk.type !== 'chunk' || !chunk.facadeModuleId) continue
        const rel = chunk.facadeModuleId.split('/src/tools/')[1]?.replace(/\.tsx?$/, '')
        const tool = rel && slugOf.get(rel)
        if (!tool) continue
        const files = new Set<string>()
        const visit = (n: string) => {
          const c = bundle[n]
          if (!c || files.has(n) || core.has(n)) return
          files.add(n)
          if (c.type !== 'chunk') return
          c.imports.forEach(visit)
          c.dynamicImports.forEach(visit)
          c.viteMetadata?.importedAssets.forEach(visit)
          c.viteMetadata?.importedCss.forEach(visit)
          // `?url` imports and `new URL(…, import.meta.url)` workers are plain strings in the code.
          for (const a of assetNames) if (c.code.includes(a.split('/').pop()!)) visit(a)
        }
        visit(name)
        files.delete(name)
        map[tool] = [...files].map((f) => [f, ...sizeOf(f)])
      }
      this.emitFile({ type: 'asset', fileName: 'warm.json', source: JSON.stringify(map) })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), serviceWorker(), toolWarmMap()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})
