// Infer a type from JSON samples and print it as TypeScript, Zod, Go, Python, Kotlin or C#.

export type T =
  | { k: 'string' | 'int' | 'float' | 'bool' | 'null' | 'any' }
  | { k: 'array'; item: T }
  | { k: 'object'; fields: Field[]; name?: string }
  | { k: 'union'; items: T[] }
export interface Field {
  key: string
  type: T
  optional: boolean
}

const prim = (k: 'string' | 'int' | 'float' | 'bool' | 'null' | 'any'): T => ({ k })

export function infer(v: unknown): T {
  if (v === null) return prim('null')
  if (Array.isArray(v)) return { k: 'array', item: v.reduce<T>((a, x) => merge(a, infer(x)), prim('any')) }
  switch (typeof v) {
    case 'string':
      return prim('string')
    case 'number':
      return prim(Number.isInteger(v) ? 'int' : 'float')
    case 'boolean':
      return prim('bool')
    case 'object':
      return { k: 'object', fields: Object.entries(v as object).map(([key, x]) => ({ key, type: infer(x), optional: false })) }
    default:
      return prim('any')
  }
}

const members = (t: T): T[] => (t.k === 'union' ? t.items : [t])

export function merge(a: T, b: T): T {
  if (a.k === 'any') return b
  if (b.k === 'any') return a
  const out: T[] = []
  for (const m of [...members(a), ...members(b)]) {
    const i = out.findIndex((o) => o.k === m.k || (isNum(o) && isNum(m)))
    if (i < 0) {
      out.push(m)
      continue
    }
    const o = out[i]
    if (isNum(o) && isNum(m)) out[i] = prim(o.k === 'float' || m.k === 'float' ? 'float' : 'int')
    else if (o.k === 'array' && m.k === 'array') out[i] = { k: 'array', item: merge(o.item, m.item) }
    else if (o.k === 'object' && m.k === 'object') out[i] = mergeObj(o, m)
  }
  return out.length === 1 ? out[0] : { k: 'union', items: out }
}
const isNum = (t: T) => t.k === 'int' || t.k === 'float'

function mergeObj(a: Extract<T, { k: 'object' }>, b: Extract<T, { k: 'object' }>): T {
  const fields: Field[] = a.fields.map((f) => {
    const g = b.fields.find((x) => x.key === f.key)
    return g ? { key: f.key, type: merge(f.type, g.type), optional: f.optional || g.optional } : { ...f, optional: true }
  })
  for (const g of b.fields) if (!a.fields.some((f) => f.key === g.key)) fields.push({ ...g, optional: true })
  return { k: 'object', fields }
}

// ---------- naming ----------

const KEYWORDS = new Set(['class', 'def', 'from', 'import', 'return', 'None', 'True', 'False', 'in', 'is', 'not', 'or', 'and', 'if', 'else', 'for', 'while', 'with', 'as', 'type', 'lambda', 'pass', 'global', 'del', 'try', 'except', 'raise', 'yield', 'assert', 'break', 'continue', 'finally', 'nonlocal', 'async', 'await', 'elif'])

export const pascal = (s: string) => {
  const w = s.replace(/[^A-Za-z0-9]+/g, ' ').trim().split(' ').filter(Boolean)
  const r = w.map((x) => x[0].toUpperCase() + x.slice(1)).join('')
  return /^[0-9]/.test(r) || !r ? 'T' + r : r
}
const singular = (s: string) => (/ies$/i.test(s) ? s.replace(/ies$/i, 'y') : /[^s]s$/i.test(s) ? s.slice(0, -1) : s)

/** Gives every object node a unique type name (in place). Returns objects, children first. */
function name(t: T, hint: string, used: Set<string>, out: Extract<T, { k: 'object' }>[]) {
  if (t.k === 'array') return name(t.item, singular(hint), used, out)
  if (t.k === 'union') return t.items.forEach((x) => name(x, hint, used, out))
  if (t.k !== 'object') return
  let base = pascal(hint)
  let n = base
  for (let i = 2; used.has(n); i++) n = base + i
  used.add(n)
  t.name = n
  for (const f of t.fields) name(f.type, f.key, used, out)
  out.push(t)
}

const isIdent = (s: string) => /^[A-Za-z_$][A-Za-z0-9_$]*$/.test(s)
const pyIdent = (s: string) => {
  let r = s.replace(/[^A-Za-z0-9_]/g, '_') || '_'
  if (/^[0-9]/.test(r)) r = '_' + r
  return KEYWORDS.has(r) ? r + '_' : r
}

export type Lang = 'ts' | 'zod' | 'go' | 'python' | 'kotlin' | 'csharp'
export interface Opts {
  lang: Lang
  root: string
  optional: boolean // mark keys missing in some samples as optional
  nullable: boolean // keep null in types (off: null is dropped)
  tsType: boolean // TypeScript: `type` instead of `interface`
  pydantic: boolean // Python: Pydantic instead of dataclass
}

/** Removes null from unions when nullable is off; flags fields. */
function strip(t: T): T {
  if (t.k === 'array') return { k: 'array', item: strip(t.item) }
  if (t.k === 'object') return { ...t, fields: t.fields.map((f) => ({ ...f, type: strip(f.type) })) }
  if (t.k === 'union') {
    const items = t.items.filter((x) => x.k !== 'null').map(strip)
    return items.length === 1 ? items[0] : items.length ? { k: 'union', items } : prim('any')
  }
  return t
}

/** [type without null, whether null is part of it] */
function split(t: T): [T, boolean] {
  if (t.k === 'null') return [prim('any'), true]
  if (t.k !== 'union') return [t, false]
  const rest = t.items.filter((x) => x.k !== 'null')
  if (rest.length === t.items.length) return [t, false]
  return [rest.length === 1 ? rest[0] : { k: 'union', items: rest }, true]
}

export function generate(value: unknown, o: Opts): string {
  let root = infer(value)
  if (!o.nullable) root = strip(root)
  const used = new Set<string>()
  const objs: Extract<T, { k: 'object' }>[] = []
  if (root.k === 'object') name(root, o.root || 'Root', used, objs)
  else name(root, o.root || 'Root', used, objs)
  const opt = (f: Field) => o.optional && f.optional
  const body = EMIT[o.lang](root, objs, o, opt)
  return body
}

type Emit = (root: T, objs: Extract<T, { k: 'object' }>[], o: Opts, opt: (f: Field) => boolean) => string

const quote = (s: string) => JSON.stringify(s)

// ----- TypeScript -----
const tsRef = (t: T): string => {
  switch (t.k) {
    case 'string': return 'string'
    case 'int': case 'float': return 'number'
    case 'bool': return 'boolean'
    case 'null': return 'null'
    case 'any': return 'unknown'
    case 'array': return (t.item.k === 'union' ? `(${tsRef(t.item)})` : tsRef(t.item)) + '[]'
    case 'object': return t.name!
    case 'union': return t.items.map(tsRef).join(' | ')
  }
}
const ts: Emit = (root, objs, o, opt) => {
  const defs = [...objs].reverse().map((ob) => {
    const lines = ob.fields.map((f) => `  ${isIdent(f.key) ? f.key : quote(f.key)}${opt(f) ? '?' : ''}: ${tsRef(f.type)}${o.tsType ? ';' : ''}`)
    return o.tsType ? `export type ${ob.name} = {\n${lines.join('\n')}\n}` : `export interface ${ob.name} {\n${lines.join('\n')}\n}`
  })
  if (root.k !== 'object') defs.push(`export type ${pascal(o.root || 'Root')} = ${tsRef(root)}`)
  return defs.join('\n\n')
}

// ----- Zod -----
const zRef = (t: T): string => {
  switch (t.k) {
    case 'string': return 'z.string()'
    case 'int': return 'z.number().int()'
    case 'float': return 'z.number()'
    case 'bool': return 'z.boolean()'
    case 'null': return 'z.null()'
    case 'any': return 'z.unknown()'
    case 'array': return `z.array(${zRef(t.item)})`
    case 'object': return `${t.name}Schema`
    case 'union': return `z.union([${t.items.map(zRef).join(', ')}])`
  }
}
const zod: Emit = (root, objs, o, opt) => {
  const defs = objs.map((ob) => {
    const lines = ob.fields.map((f) => `  ${isIdent(f.key) ? f.key : quote(f.key)}: ${zRef(f.type)}${opt(f) ? '.optional()' : ''},`)
    return `export const ${ob.name}Schema = z.object({\n${lines.join('\n')}\n})\nexport type ${ob.name} = z.infer<typeof ${ob.name}Schema>`
  })
  if (root.k !== 'object') {
    const n = pascal(o.root || 'Root')
    defs.push(`export const ${n}Schema = ${zRef(root)}\nexport type ${n} = z.infer<typeof ${n}Schema>`)
  }
  return `import { z } from 'zod'\n\n` + defs.join('\n\n')
}

// ----- Go -----
const goRef = (t: T): string => {
  switch (t.k) {
    case 'string': return 'string'
    case 'int': return 'int64'
    case 'float': return 'float64'
    case 'bool': return 'bool'
    case 'null': case 'any': case 'union': return 'any'
    case 'array': return '[]' + goRef(t.item)
    case 'object': return t.name!
  }
}
const go: Emit = (root, objs, o, opt) => {
  const defs = [...objs].reverse().map((ob) => {
    const rows = ob.fields.map((f) => {
      const [base, nul] = split(f.type)
      let ty = goRef(base)
      if ((nul || opt(f)) && base.k !== 'array' && ty !== 'any') ty = '*' + ty
      return [pascal(f.key), ty, `\`json:"${f.key}${opt(f) ? ',omitempty' : ''}"\``]
    })
    const w0 = Math.max(0, ...rows.map((r) => r[0].length))
    const w1 = Math.max(0, ...rows.map((r) => r[1].length))
    return `type ${ob.name} struct {\n${rows.map((r) => `\t${r[0].padEnd(w0)} ${r[1].padEnd(w1)} ${r[2]}`).join('\n')}\n}`
  })
  if (root.k !== 'object') defs.push(`type ${pascal(o.root || 'Root')} ${goRef(root)}`)
  return defs.join('\n\n')
}

// ----- Python -----
const pyRef = (t: T): string => {
  switch (t.k) {
    case 'string': return 'str'
    case 'int': return 'int'
    case 'float': return 'float'
    case 'bool': return 'bool'
    case 'null': return 'None'
    case 'any': return 'Any'
    case 'array': return `List[${pyRef(t.item)}]`
    case 'object': return t.name!
    case 'union': return `Union[${t.items.map(pyRef).join(', ')}]`
  }
}
const python: Emit = (root, objs, o, opt) => {
  const defs = objs.map((ob) => {
    const req: string[] = []
    const withDefault: string[] = []
    for (const f of ob.fields) {
      const id = pyIdent(f.key)
      const [base, nul] = split(f.type)
      const optional = opt(f)
      const ty = nul || optional ? `Optional[${pyRef(base)}]` : pyRef(f.type)
      let line = `    ${id}: ${ty}`
      if (o.pydantic) {
        const alias = id !== f.key ? `Field(${optional || nul ? 'None, ' : ''}alias=${quote(f.key)})` : optional || nul ? 'None' : ''
        if (alias) line += ` = ${alias}`
        req.push(line) // pydantic takes fields in any order
      } else {
        if (id !== f.key) line += optional || nul ? ` = None  # json: ${quote(f.key)}` : `  # json: ${quote(f.key)}`
        else if (optional || nul) line += ' = None'
        ;(optional || nul ? withDefault : req).push(line)
      }
    }
    const head = o.pydantic ? `class ${ob.name}(BaseModel):` : `@dataclass\nclass ${ob.name}:`
    const lines = [...req, ...withDefault]
    return `${head}\n${lines.length ? lines.join('\n') : '    pass'}`
  })
  if (root.k !== 'object') defs.push(`${pascal(o.root || 'Root')} = ${pyRef(root)}`)
  const hasField = o.pydantic && objs.some((ob) => ob.fields.some((f) => pyIdent(f.key) !== f.key))
  const imp = o.pydantic ? `from pydantic import BaseModel${hasField ? ', Field' : ''}` : 'from dataclasses import dataclass'
  return `from typing import Any, List, Optional, Union\n${imp}\n\n\n` + defs.join('\n\n\n')
}

// ----- Kotlin -----
const ktRef = (t: T): string => {
  switch (t.k) {
    case 'string': return 'String'
    case 'int': return 'Long'
    case 'float': return 'Double'
    case 'bool': return 'Boolean'
    case 'null': case 'any': case 'union': return 'Any'
    case 'array': return `List<${ktRef(t.item)}>`
    case 'object': return t.name!
  }
}
const kotlin: Emit = (root, objs, o, opt) => {
  const defs = [...objs].reverse().map((ob) => {
    const lines = ob.fields.map((f) => {
      const [base, nul] = split(f.type)
      const id = isIdent(f.key) && !['class', 'val', 'var', 'fun', 'in', 'is', 'object', 'when', 'if', 'else', 'for', 'while', 'return', 'true', 'false', 'null', 'this', 'super', 'typealias', 'package', 'interface'].includes(f.key) ? f.key : '`' + f.key + '`'
      const optional = opt(f)
      const ty = ktRef(base)
      const q = (nul || optional) && ty !== 'Any' ? '?' : ty === 'Any' && (nul || optional) ? '?' : ''
      return `    val ${id}: ${ty}${q}${optional ? ' = null' : ''},`
    })
    return `data class ${ob.name}(\n${lines.join('\n')}\n)`
  })
  if (root.k !== 'object') defs.push(`typealias ${pascal(o.root || 'Root')} = ${ktRef(root)}`)
  return defs.join('\n\n')
}

// ----- C# -----
const csRef = (t: T): string => {
  switch (t.k) {
    case 'string': return 'string'
    case 'int': return 'long'
    case 'float': return 'double'
    case 'bool': return 'bool'
    case 'null': case 'any': case 'union': return 'object'
    case 'array': return `List<${csRef(t.item)}>`
    case 'object': return t.name!
  }
}
const csharp: Emit = (root, objs, _o, opt) => {
  const defs = [...objs].reverse().map((ob) => {
    const lines = ob.fields.map((f) => {
      const [base, nul] = split(f.type)
      const prop = pascal(f.key)
      const ty = csRef(base) + (nul || opt(f) ? '?' : '')
      const attr = prop !== f.key ? `    [JsonPropertyName(${quote(f.key)})]\n` : ''
      return `${attr}    public ${ty} ${prop} { get; set; }`
    })
    return `public class ${ob.name}\n{\n${lines.join('\n')}\n}`
  })
  if (root.k !== 'object') defs.push(`// root: ${csRef(root)}`)
  return `using System.Collections.Generic;\nusing System.Text.Json.Serialization;\n\n` + defs.join('\n\n')
}

const EMIT: Record<Lang, Emit> = { ts, zod, go, python, kotlin, csharp }
