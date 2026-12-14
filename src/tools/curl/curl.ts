// cURL command parser and code generators. No shell is run: the command is only tokenised.
import { tr } from '@/lib/i18n'

export interface Req {
  method: string
  url: string
  headers: [string, string][]
  body: string | null
  form: [string, string][]
  user: string | null
  insecure: boolean
}

export function tokenize(src: string): string[] {
  const s = src.replace(/\\\r?\n/g, ' ').replace(/\^\r?\n/g, ' ')
  const out: string[] = []
  let cur = ''
  let has = false
  for (let i = 0; i < s.length; i++) {
    const c = s[i]
    if (c === "'" ) {
      const j = s.indexOf("'", i + 1)
      if (j < 0) throw new Error(tr('Tanda kutip tunggal tidak ditutup.', 'Unclosed single quote.'))
      cur += s.slice(i + 1, j)
      has = true
      i = j
    } else if (c === '$' && s[i + 1] === "'") {
      let j = i + 2
      let v = ''
      for (; j < s.length && s[j] !== "'"; j++) {
        if (s[j] === '\\' && j + 1 < s.length) {
          const n = s[++j]
          v += n === 'n' ? '\n' : n === 't' ? '\t' : n === 'r' ? '\r' : n === 'x' ? String.fromCharCode(parseInt(s.slice(j + 1, j + 3), 16)) + ((j += 2), '') : n
        } else v += s[j]
      }
      if (j >= s.length) throw new Error(tr('Tanda kutip tunggal tidak ditutup.', 'Unclosed single quote.'))
      cur += v
      has = true
      i = j
    } else if (c === '"') {
      let j = i + 1
      let v = ''
      for (; j < s.length && s[j] !== '"'; j++) {
        if (s[j] === '\\' && '"\\$`'.includes(s[j + 1] ?? '')) v += s[++j]
        else v += s[j]
      }
      if (j >= s.length) throw new Error(tr('Tanda kutip ganda tidak ditutup.', 'Unclosed double quote.'))
      cur += v
      has = true
      i = j
    } else if (c === '\\' && i + 1 < s.length) {
      cur += s[++i]
      has = true
    } else if (/\s/.test(c)) {
      if (has) out.push(cur)
      cur = ''
      has = false
    } else {
      cur += c
      has = true
    }
  }
  if (has) out.push(cur)
  return out
}

const WITH_ARG: Record<string, string> = {
  '-X': 'method', '--request': 'method', '-H': 'header', '--header': 'header',
  '-d': 'data', '--data': 'data', '--data-raw': 'data', '--data-binary': 'data', '--data-ascii': 'data',
  '--data-urlencode': 'urlencode', '--json': 'json', '-F': 'form', '--form': 'form', '--form-string': 'form',
  '-u': 'user', '--user': 'user', '-A': 'ua', '--user-agent': 'ua', '-b': 'cookie', '--cookie': 'cookie',
  '-e': 'referer', '--referer': 'referer', '--url': 'url',
  '-o': 'skip', '--output': 'skip', '-m': 'skip', '--max-time': 'skip', '--connect-timeout': 'skip', '-x': 'skip', '--proxy': 'skip',
  '-w': 'skip', '--write-out': 'skip', '--retry': 'skip', '-T': 'skip', '--upload-file': 'skip', '--cacert': 'skip', '--cert': 'skip', '--key': 'skip',
}
const FLAGS = new Set(['-L', '--location', '-s', '--silent', '-S', '--show-error', '-v', '--verbose', '-i', '--include', '--compressed', '-f', '--fail', '-g', '--globoff', '-O', '-N', '--no-buffer', '#', '--http1.1', '--http2', '-#', '--progress-bar'])

export function parseCurl(src: string): Req {
  let args = tokenize(src.trim())
  if (args[0] === 'curl') args = args.slice(1)
  if (!args.length) throw new Error(tr('Tempel perintah cURL.', 'Paste a cURL command.'))
  const r: Req = { method: '', url: '', headers: [], body: null, form: [], user: null, insecure: false }
  const data: string[] = []
  let head = false
  let get = false
  let json = false
  for (let i = 0; i < args.length; i++) {
    let a = args[i]
    let inline: string | undefined
    if (a.startsWith('--') && a.includes('=')) {
      inline = a.slice(a.indexOf('=') + 1)
      a = a.slice(0, a.indexOf('='))
    } else if (/^-[A-Za-z]./.test(a) && !a.startsWith('--') && WITH_ARG[a.slice(0, 2)]) {
      inline = a.slice(2)
      a = a.slice(0, 2)
    } else if (/^-[A-Za-z]{2,}$/.test(a) && Array.from(a.slice(1)).every((ch) => FLAGS.has('-' + ch) || '-I-G-k'.includes('-' + ch))) {
      for (const ch of a.slice(1)) {
        if (ch === 'I') head = true
        else if (ch === 'G') get = true
        else if (ch === 'k') r.insecure = true
      }
      continue
    }
    if (a === '-I' || a === '--head') head = true
    else if (a === '-G' || a === '--get') get = true
    else if (a === '-k' || a === '--insecure') r.insecure = true
    else if (WITH_ARG[a]) {
      const kind = WITH_ARG[a]
      const v = inline ?? args[++i]
      if (v === undefined) throw new Error(tr(`Opsi ${a} butuh nilai.`, `Option ${a} needs a value.`))
      if (kind === 'method') r.method = v.toUpperCase()
      else if (kind === 'header') {
        const k = v.indexOf(':')
        if (k > 0) r.headers.push([v.slice(0, k).trim(), v.slice(k + 1).trim()])
      } else if (kind === 'data') data.push(v)
      else if (kind === 'urlencode') {
        const k = v.indexOf('=')
        data.push(k < 0 ? encodeURIComponent(v) : (k === 0 ? '' : v.slice(0, k) + '=') + encodeURIComponent(v.slice(k + 1)))
      } else if (kind === 'json') {
        json = true
        data.push(v)
      } else if (kind === 'form') {
        const k = v.indexOf('=')
        if (k > 0) r.form.push([v.slice(0, k), v.slice(k + 1)])
      } else if (kind === 'user') r.user = v
      else if (kind === 'ua') r.headers.push(['User-Agent', v])
      else if (kind === 'cookie') r.headers.push(['Cookie', v])
      else if (kind === 'referer') r.headers.push(['Referer', v])
      else if (kind === 'url') r.url = v
    } else if (FLAGS.has(a) || a.startsWith('-')) {
      // unknown or harmless flag: ignored
    } else if (!r.url) r.url = a
  }
  if (!r.url) throw new Error(tr('URL tidak ditemukan di perintah.', 'No URL found in the command.'))
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(r.url)) r.url = 'http://' + r.url
  if (json) {
    if (!r.headers.some(([k]) => k.toLowerCase() === 'content-type')) r.headers.push(['Content-Type', 'application/json'])
    if (!r.headers.some(([k]) => k.toLowerCase() === 'accept')) r.headers.push(['Accept', 'application/json'])
  }
  if (data.length) {
    if (get) r.url += (r.url.includes('?') ? '&' : '?') + data.join('&')
    else {
      r.body = data.join('&')
      if (!r.headers.some(([k]) => k.toLowerCase() === 'content-type') && !r.form.length) r.headers.push(['Content-Type', 'application/x-www-form-urlencoded'])
    }
  }
  r.method = r.method || (head ? 'HEAD' : r.body !== null || r.form.length ? 'POST' : 'GET')
  return r
}

// ---------- generators ----------

const q = (s: string) => JSON.stringify(s)
const sq = (s: string) => `'${s.replace(/'/g, `'\\''`)}'`
const header = (r: Req, name: string) => r.headers.find(([k]) => k.toLowerCase() === name)?.[1]
const jsonBody = (r: Req): unknown => {
  if (r.body === null || !/json/i.test(header(r, 'content-type') ?? '')) return undefined
  try {
    return JSON.parse(r.body)
  } catch {
    return undefined
  }
}
const indent = (s: string, pad: string) => s.split('\n').map((l, i) => (i ? pad + l : l)).join('\n')

export function toCurl(r: Req): string {
  const parts = [`curl ${sq(r.url)}`]
  const defMethod = r.body !== null || r.form.length ? 'POST' : 'GET'
  if (r.method === 'HEAD') parts[0] = `curl -I ${sq(r.url)}`
  else if (r.method !== defMethod) parts.push(`-X ${r.method}`)
  for (const [k, v] of r.headers) parts.push(`-H ${sq(`${k}: ${v}`)}`)
  if (r.user) parts.push(`-u ${sq(r.user)}`)
  if (r.insecure) parts.push('-k')
  if (r.body !== null) parts.push(`--data-raw ${sq(r.body)}`)
  for (const [k, v] of r.form) parts.push(`-F ${sq(`${k}=${v}`)}`)
  return parts.join(' \\\n  ')
}

export function toFetch(r: Req): string {
  const o: string[] = []
  if (r.method !== 'GET') o.push(`  method: ${q(r.method)},`)
  const lines = r.headers.map(([k, v]) => `    ${q(k)}: ${q(v)},`)
  if (r.user) lines.push(`    "Authorization": "Basic " + btoa(${q(r.user)}),`)
  if (lines.length) o.push(`  headers: {\n${lines.join('\n')}\n  },`)
  const jb = jsonBody(r)
  let pre = ''
  if (r.form.length) {
    pre = 'const form = new FormData()\n' + r.form.map(([k, v]) => `form.append(${q(k)}, ${v.startsWith('@') ? `/* file ${v.slice(1)} */ fileInput.files[0]` : q(v)})`).join('\n') + '\n\n'
    o.push('  body: form,')
  } else if (jb !== undefined) o.push(`  body: JSON.stringify(${indent(JSON.stringify(jb, null, 2), '  ')}),`)
  else if (r.body !== null) o.push(`  body: ${q(r.body)},`)
  return `${pre}const res = await fetch(${q(r.url)}${o.length ? `, {\n${o.join('\n')}\n}` : ''})\nconst data = await res.text()`
}

export function toAxios(r: Req): string {
  const o = [`  method: ${q(r.method.toLowerCase())},`, `  url: ${q(r.url)},`]
  if (r.headers.length) o.push(`  headers: {\n${r.headers.map(([k, v]) => `    ${q(k)}: ${q(v)},`).join('\n')}\n  },`)
  if (r.user) {
    const [u, ...p] = r.user.split(':')
    o.push(`  auth: { username: ${q(u)}, password: ${q(p.join(':'))} },`)
  }
  const jb = jsonBody(r)
  let pre = ''
  if (r.form.length) {
    pre = 'const form = new FormData()\n' + r.form.map(([k, v]) => `form.append(${q(k)}, ${v.startsWith('@') ? `/* file ${v.slice(1)} */ fileInput.files[0]` : q(v)})`).join('\n') + '\n\n'
    o.push('  data: form,')
  } else if (jb !== undefined) o.push(`  data: ${indent(JSON.stringify(jb, null, 2), '  ')},`)
  else if (r.body !== null) o.push(`  data: ${q(r.body)},`)
  if (r.insecure) o.push('  // -k: set httpsAgent: new https.Agent({ rejectUnauthorized: false }) in Node')
  return `import axios from 'axios'\n\n${pre}const res = await axios({\n${o.join('\n')}\n})`
}

const pyStr = (s: string) => JSON.stringify(s).replace(/\\u([0-9a-f]{4})/gi, (_, h) => String.fromCharCode(parseInt(h, 16)))
const pyVal = (v: unknown, pad = ''): string => {
  if (v === null) return 'None'
  if (v === true) return 'True'
  if (v === false) return 'False'
  if (typeof v === 'string') return pyStr(v)
  if (typeof v === 'number') return String(v)
  if (Array.isArray(v)) return v.length ? `[\n${v.map((x) => `${pad}    ${pyVal(x, pad + '    ')},`).join('\n')}\n${pad}]` : '[]'
  const e = Object.entries(v as object)
  return e.length ? `{\n${e.map(([k, x]) => `${pad}    ${pyStr(k)}: ${pyVal(x, pad + '    ')},`).join('\n')}\n${pad}}` : '{}'
}

export function toPython(r: Req): string {
  const lines: string[] = ['import requests', '']
  lines.push(`url = ${pyStr(r.url)}`)
  const args: string[] = []
  if (r.headers.length) {
    lines.push(`headers = ${pyVal(Object.fromEntries(r.headers))}`)
    args.push('headers=headers')
  }
  const jb = jsonBody(r)
  if (r.form.length) {
    lines.push(`files = {\n${r.form.map(([k, v]) => `    ${pyStr(k)}: ${v.startsWith('@') ? `(${pyStr(v.slice(1).split('/').pop() ?? '')}, open(${pyStr(v.slice(1))}, "rb"))` : `(None, ${pyStr(v)})`},`).join('\n')}\n}`)
    args.push('files=files')
  } else if (jb !== undefined) {
    lines.push(`payload = ${pyVal(jb)}`)
    args.push('json=payload')
  } else if (r.body !== null) {
    lines.push(`payload = ${pyStr(r.body)}`)
    args.push('data=payload')
  }
  if (r.user) {
    const [u, ...p] = r.user.split(':')
    args.push(`auth=(${pyStr(u)}, ${pyStr(p.join(':'))})`)
  }
  if (r.insecure) args.push('verify=False')
  const m = r.method.toLowerCase()
  const call = ['get', 'post', 'put', 'patch', 'delete', 'head', 'options'].includes(m)
    ? `requests.${m}(url${args.length ? ', ' + args.join(', ') : ''})`
    : `requests.request(${pyStr(r.method)}, url${args.length ? ', ' + args.join(', ') : ''})`
  lines.push('', `response = ${call}`, 'print(response.text)')
  return lines.join('\n')
}

const goStr = (s: string) => (s.includes('`') || s.includes('\n') ? JSON.stringify(s) : '`' + s + '`')

export function toGo(r: Req): string {
  const imp = new Set(['"fmt"', '"io"', '"net/http"'])
  const body: string[] = []
  let reader = 'nil'
  if (r.form.length) {
    imp.add('"bytes"').add('"mime/multipart"')
    body.push('\tvar buf bytes.Buffer', '\tw := multipart.NewWriter(&buf)')
    for (const [k, v] of r.form) {
      if (v.startsWith('@')) {
        imp.add('"os"')
        body.push('\t{', `\t\tfile, _ := os.Open(${JSON.stringify(v.slice(1))})`, `\t\tpart, _ := w.CreateFormFile(${JSON.stringify(k)}, ${JSON.stringify(v.slice(1).split('/').pop())})`, '\t\tio.Copy(part, file)', '\t\tfile.Close()', '\t}')
      } else body.push(`\tw.WriteField(${JSON.stringify(k)}, ${JSON.stringify(v)})`)
    }
    body.push('\tw.Close()', '')
    reader = '&buf'
  } else if (r.body !== null) {
    imp.add('"strings"')
    body.push(`\tpayload := strings.NewReader(${goStr(r.body)})`, '')
    reader = 'payload'
  }
  const lines = ['package main', '', 'import (', ...[...imp].sort().map((x) => `\t${x}`), ')', '', 'func main() {', ...body]
  lines.push(`\treq, err := http.NewRequest(${JSON.stringify(r.method)}, ${JSON.stringify(r.url)}, ${reader})`, '\tif err != nil {', '\t\tpanic(err)', '\t}')
  for (const [k, v] of r.headers) lines.push(`\treq.Header.Set(${JSON.stringify(k)}, ${JSON.stringify(v)})`)
  if (r.form.length) lines.push('\treq.Header.Set("Content-Type", w.FormDataContentType())')
  if (r.user) {
    const [u, ...p] = r.user.split(':')
    lines.push(`\treq.SetBasicAuth(${JSON.stringify(u)}, ${JSON.stringify(p.join(':'))})`)
  }
  lines.push('', '\tres, err := http.DefaultClient.Do(req)', '\tif err != nil {', '\t\tpanic(err)', '\t}', '\tdefer res.Body.Close()', '\tout, _ := io.ReadAll(res.Body)', '\tfmt.Println(string(out))', '}')
  if (r.insecure) lines.push('// -k: set http.Client{Transport: &http.Transport{TLSClientConfig: &tls.Config{InsecureSkipVerify: true}}}')
  return lines.join('\n')
}

const phpStr = (s: string) => `'${s.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`

export function toPhp(r: Req): string {
  const o: string[] = [`  CURLOPT_URL => ${phpStr(r.url)},`, '  CURLOPT_RETURNTRANSFER => true,', `  CURLOPT_CUSTOMREQUEST => ${phpStr(r.method)},`]
  if (r.headers.length) o.push(`  CURLOPT_HTTPHEADER => [\n${r.headers.map(([k, v]) => `    ${phpStr(`${k}: ${v}`)},`).join('\n')}\n  ],`)
  if (r.form.length) o.push(`  CURLOPT_POSTFIELDS => [\n${r.form.map(([k, v]) => `    ${phpStr(k)} => ${v.startsWith('@') ? `new CURLFile(${phpStr(v.slice(1))})` : phpStr(v)},`).join('\n')}\n  ],`)
  else if (r.body !== null) o.push(`  CURLOPT_POSTFIELDS => ${phpStr(r.body)},`)
  if (r.user) o.push(`  CURLOPT_USERPWD => ${phpStr(r.user)},`)
  if (r.insecure) o.push('  CURLOPT_SSL_VERIFYPEER => false,')
  return `<?php\n$ch = curl_init();\ncurl_setopt_array($ch, [\n${o.join('\n')}\n]);\n\n$response = curl_exec($ch);\nif ($response === false) {\n  die(curl_error($ch));\n}\ncurl_close($ch);\necho $response;`
}

export const TARGETS = [
  { value: 'fetch', label: 'fetch', run: toFetch },
  { value: 'axios', label: 'axios', run: toAxios },
  { value: 'python', label: 'Python', run: toPython },
  { value: 'go', label: 'Go', run: toGo },
  { value: 'php', label: 'PHP', run: toPhp },
  { value: 'curl', label: 'cURL', run: toCurl },
] as const
export type Target = (typeof TARGETS)[number]['value']
