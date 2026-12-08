// Scaffold several packages at once from a batch spec (packages/_queue/batch-N.json):
//   node scripts/package-batch.mjs packages/_queue/batch-N.json
// Per tool: scripts/new-package.mjs, then src/index.ts re-exporting the logic
// files listed in `sources`, types/index.d.ts from tsc's declarations of those
// files, and types/check.ts asserting both match. Review the generated types
// (drop internals with `only`), then write the README (packages/_queue/readme.py).
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { mkdirSync, readdirSync } from 'node:fs'
mkdirSync('/tmp/package-batch', { recursive: true })
const specs = JSON.parse(readFileSync(process.argv[2], 'utf8'))
const root = process.cwd()
// 1. declarations for every source file
// vite/client declares the `?url` imports (pdf.js worker, qpdf wasm)
// src/types/*.d.ts declares untyped modules (gifenc, …)
// src/*.d.ts too (heic.d.ts declares libheif-js)
const ambient = [...readdirSync(`${root}/src/types`).filter((f) => f.endsWith('.d.ts')).map((f) => `${root}/src/types/${f}`), ...readdirSync(`${root}/src`).filter((f) => f.endsWith('.d.ts')).map((f) => `${root}/src/${f}`)]
const files = [`${root}/node_modules/vite/client.d.ts`, ...ambient, ...new Set(specs.flatMap((s) => s.sources.map((f) => `${root}/src/${f}.ts`)))]
writeFileSync('/tmp/package-batch/tsconfig.json', JSON.stringify({ compilerOptions: { declaration: true, emitDeclarationOnly: true, allowImportingTsExtensions: true, skipLibCheck: true, outDir: '/tmp/package-batch/dts', rootDir: `${root}/src`, ignoreDeprecations: '6.0', baseUrl: root, paths: { '@/*': ['src/*'] }, jsx: 'react-jsx', module: 'esnext', moduleResolution: 'bundler', target: 'es2022', lib: ['es2022', 'dom', 'dom.iterable'], strict: true }, files }))
execFileSync('npx', ['tsc', '-p', '/tmp/package-batch/tsconfig.json'], { stdio: 'inherit' })
for (const s of specs) {
  const dir = `packages/${s.name}`
  if (!existsSync(dir)) execFileSync('node', ['scripts/new-package.mjs', s.name, s.dir, s.tag, s.component, s.description], { stdio: 'inherit' })
  // index.ts
  let idx = `// The headless API. The source lives with the site (src/tools/${s.dir}/),\n// so the tool on lab.covatom.com and this package are the same code.\n\n`
  let dts = `// Public types of @chalidade/${s.name}. They mirror the tool's source;\n// types/check.ts fails the build if they drift.\n\n`
  const names = []
  for (const src of s.sources) {
    let d = readFileSync(`/tmp/package-batch/dts/${src}.d.ts`, 'utf8')
    const only = s.only?.[src]
    const found = []
    for (const m of d.matchAll(/^export (?:declare )?(interface|type|function|const|class|enum) (\w+)/gm)) {
      if (only && !only.includes(m[2])) continue
      if (!found.find((f) => f.n === m[2])) found.push({ n: m[2], kind: ['interface', 'type'].includes(m[1]) ? 'type' : 'value' })
    }
    // drop imports of things we also export, keep others to be inlined
    d = d.replace(/^import .*$\n/gm, '')
    if (only) {
      // keep only the declarations listed (top-level blocks starting with export)
      const blocks = d.split(/\n(?=(?:\/\*\*[\s\S]*?\*\/\n)?export )/)
      d = blocks.filter((b) => { const m = b.match(/export (?:declare )?(?:interface|type|function|const|class|enum) (\w+)/); return !m || only.includes(m[1]) }).join('\n')
    }
    d = d.replace(/^export \{\};?\n?/gm, '')
    dts += d.trim() + '\n\n'
    const vals = found.filter((f) => f.kind === 'value').map((f) => f.n)
    const types = found.filter((f) => f.kind === 'type').map((f) => f.n)
    idx += `export {\n${[...vals, ...types.map((t) => `type ${t}`)].map((n) => `  ${n},`).join('\n')}\n} from '@/${src}'\n`
    names.push(...found)
  }
  writeFileSync(`${dir}/src/index.ts`, idx)
  writeFileSync(`${dir}/types/index.d.ts`, dts.trimEnd() + '\n')
  let check = `// Compile-time guard: the hand-written public types (index.d.ts) must match\n// the real source. \`tsc --noEmit -p .\` in the build fails if they drift.\n\nimport type * as Public from './index'\nimport type * as Source from '../src/index'\n\ntype Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false\nconst assert = <T extends true>() => undefined as unknown as T\n\n`
  for (const f of names) check += f.kind === 'type' ? `assert<Same<Public.${f.n}, Source.${f.n}>>()\n` : `assert<Same<typeof Public.${f.n}, typeof Source.${f.n}>>()\n`
  writeFileSync(`${dir}/types/check.ts`, check)
  if (s.extraSource) {
    const css = `${dir}/src/element.css`
    let c = readFileSync(css, 'utf8')
    for (const x of s.extraSource) if (!c.includes(x)) c += `@source "../../../src/tools/${x}";\n`
    writeFileSync(css, c)
  }
}
