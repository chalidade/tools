// toowl sync relay.
//
// Devices that share a sync key exchange encrypted records through here.
// Everything a record holds is encrypted in the browser with a key that
// never reaches this Worker (it travels only in the pairing link's #fragment).
// What the relay sees per record: an opaque key (an HMAC of the record's
// name), a timestamp + device tag used to keep the newest version, and
// ciphertext. One Durable Object (SQLite storage) per sync space.
//
// API (all JSON, CORS open — the data is ciphertext and every call needs the
// space's bearer token):
//   POST /v1/<space>/push   { items: [{ k, ts, d, c }] } → { seq, accepted }
//   GET  /v1/<space>/pull?since=N → { items: [{ k, ts, d, c, seq }], seq, more }
//   GET  /v1/<space>/ws      WebSocket; the relay sends {"seq":N} after a push
//   DELETE /v1/<space>       wipes the space
// A space that sees no push for INACTIVE_DAYS is deleted.

import { DurableObject } from 'cloudflare:workers'

interface Env {
  SPACE: DurableObjectNamespace<Space>
}

const MAX_BODY = 4 * 1024 * 1024
const MAX_ITEMS_PER_PUSH = 500
const MAX_ITEM_BYTES = 512 * 1024
const MAX_ITEMS = 50_000
const MAX_SPACE_BYTES = 100 * 1024 * 1024
const PULL_LIMIT = 500
const INACTIVE_DAYS = 365

const SPACE_RE = /^[A-Za-z0-9_-]{22}$/
const KEY_RE = /^[A-Za-z0-9_-]{1,64}$/
const DEV_RE = /^[A-Za-z0-9_-]{1,32}$/

const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'GET, POST, DELETE, OPTIONS',
  'access-control-allow-headers': 'authorization, content-type',
  'access-control-max-age': '86400',
}

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', ...CORS } })

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS })
    const url = new URL(req.url)
    if (url.pathname === '/' || url.pathname === '/health') return json({ ok: true, service: 'toowl-sync' })
    const m = url.pathname.match(/^\/v1\/([^/]+)(\/(push|pull|ws))?$/)
    if (!m || !SPACE_RE.test(m[1])) return json({ error: 'not found' }, 404)
    const stub = env.SPACE.get(env.SPACE.idFromName(m[1]))
    return stub.fetch(req)
  },
} satisfies ExportedHandler<Env>

async function sha256(s: string) {
  const d = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))
  return Array.from(d, (b) => b.toString(16).padStart(2, '0')).join('')
}

type Item = {
  k: string
  ts: number
  d: string
  c: string
}
type Row = Item & { seq: number }

export class Space extends DurableObject<Env> {
  sql: SqlStorage

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env)
    this.sql = ctx.storage.sql
    this.init()
  }

  private init() {
    this.sql.exec(`CREATE TABLE IF NOT EXISTS items (k TEXT PRIMARY KEY, ts INTEGER NOT NULL, d TEXT NOT NULL, c TEXT NOT NULL, seq INTEGER NOT NULL)`)
    this.sql.exec(`CREATE INDEX IF NOT EXISTS items_seq ON items(seq)`)
    this.sql.exec(`CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v TEXT NOT NULL)`)
  }

  private meta(k: string): string | null {
    const rows = this.sql.exec<{ v: string }>(`SELECT v FROM meta WHERE k = ?`, k).toArray()
    return rows[0]?.v ?? null
  }

  private setMeta(k: string, v: string) {
    this.sql.exec(`INSERT INTO meta (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v`, k, v)
  }

  private seq() {
    return Number(this.meta('seq') ?? 0)
  }

  /** The first push sets the token; afterwards every call must carry it. */
  private async authorized(req: Request, claim: boolean) {
    const auth = req.headers.get('authorization') ?? new URL(req.url).searchParams.get('token') ?? ''
    const token = auth.replace(/^Bearer\s+/i, '')
    if (!/^[A-Za-z0-9_-]{43}$/.test(token)) return false
    const hash = await sha256(token)
    const stored = this.meta('auth')
    if (stored) return stored === hash
    if (!claim) return true // empty space: nothing to read yet
    this.setMeta('auth', hash)
    return true
  }

  async fetch(req: Request): Promise<Response> {
    const url = new URL(req.url)
    const action = url.pathname.split('/')[3] ?? ''

    if (action === 'ws') {
      if (req.headers.get('upgrade')?.toLowerCase() !== 'websocket') return json({ error: 'expected websocket' }, 426)
      if (!(await this.authorized(req, false))) return json({ error: 'unauthorized' }, 401)
      const pair = new WebSocketPair()
      this.ctx.acceptWebSocket(pair[1])
      pair[1].send(JSON.stringify({ seq: this.seq() }))
      return new Response(null, { status: 101, webSocket: pair[0] })
    }

    if (action === 'pull' && req.method === 'GET') {
      if (!(await this.authorized(req, false))) return json({ error: 'unauthorized' }, 401)
      const since = Math.max(0, Number(url.searchParams.get('since')) || 0)
      const rows = this.sql.exec<Row>(`SELECT k, ts, d, c, seq FROM items WHERE seq > ? ORDER BY seq LIMIT ?`, since, PULL_LIMIT + 1).toArray()
      const more = rows.length > PULL_LIMIT
      const items = rows.slice(0, PULL_LIMIT)
      return json({ items, seq: more ? items[items.length - 1].seq : this.seq(), more })
    }

    if (action === 'push' && req.method === 'POST') {
      if (Number(req.headers.get('content-length') ?? 0) > MAX_BODY) return json({ error: 'too large' }, 413)
      const text = await req.text()
      if (text.length > MAX_BODY) return json({ error: 'too large' }, 413)
      let items: Item[]
      try {
        items = (JSON.parse(text) as { items: Item[] }).items
      } catch {
        return json({ error: 'bad json' }, 400)
      }
      if (!Array.isArray(items) || items.length > MAX_ITEMS_PER_PUSH) return json({ error: 'bad items' }, 400)
      for (const it of items) {
        if (
          !it ||
          typeof it.k !== 'string' ||
          !KEY_RE.test(it.k) ||
          !Number.isSafeInteger(it.ts) ||
          typeof it.d !== 'string' ||
          !DEV_RE.test(it.d) ||
          typeof it.c !== 'string' ||
          it.c.length > MAX_ITEM_BYTES
        )
          return json({ error: 'bad item' }, 400)
      }
      if (!(await this.authorized(req, true))) return json({ error: 'unauthorized' }, 401)

      const stats = this.sql.exec<{ n: number; bytes: number }>(`SELECT COUNT(*) AS n, COALESCE(SUM(LENGTH(c)), 0) AS bytes FROM items`).one()
      if (stats.n + items.length > MAX_ITEMS || stats.bytes + text.length > MAX_SPACE_BYTES) return json({ error: 'space full' }, 507)

      let seq = this.seq()
      let accepted = 0
      this.ctx.storage.transactionSync(() => {
        for (const it of items) {
          const cur = this.sql.exec<{ ts: number; d: string }>(`SELECT ts, d FROM items WHERE k = ?`, it.k).toArray()[0]
          // Last writer wins, decided by (timestamp, device) — the same rule the devices use.
          if (cur && (cur.ts > it.ts || (cur.ts === it.ts && cur.d >= it.d))) continue
          seq++
          accepted++
          this.sql.exec(
            `INSERT INTO items (k, ts, d, c, seq) VALUES (?, ?, ?, ?, ?) ON CONFLICT(k) DO UPDATE SET ts = excluded.ts, d = excluded.d, c = excluded.c, seq = excluded.seq`,
            it.k,
            it.ts,
            it.d,
            it.c,
            seq,
          )
        }
        this.setMeta('seq', String(seq))
      })
      await this.ctx.storage.setAlarm(Date.now() + INACTIVE_DAYS * 86_400_000)
      if (accepted) {
        const msg = JSON.stringify({ seq })
        for (const ws of this.ctx.getWebSockets()) {
          try {
            ws.send(msg)
          } catch {
            // closed
          }
        }
      }
      return json({ seq, accepted })
    }

    if (url.pathname.split('/').length === 3 && req.method === 'DELETE') {
      if (!(await this.authorized(req, false))) return json({ error: 'unauthorized' }, 401)
      await this.wipe()
      return json({ ok: true })
    }

    return json({ error: 'not found' }, 404)
  }

  async alarm() {
    await this.wipe()
  }

  private async wipe() {
    for (const ws of this.ctx.getWebSockets()) ws.close(1000, 'deleted')
    await this.ctx.storage.deleteAlarm()
    await this.ctx.storage.deleteAll()
    this.init()
  }

  webSocketMessage(ws: WebSocket, msg: string | ArrayBuffer) {
    if (msg === 'ping') ws.send('pong')
  }

  webSocketClose(ws: WebSocket, code: number) {
    try {
      ws.close(code === 1005 ? 1000 : code, 'bye')
    } catch {
      // already closed
    }
  }
}
