// bcrypt is slow on purpose (cost 12 ≈ a second), so it runs off the main thread.
// bcryptjs (BSD-3-Clause) is bundled by Vite and loaded only when this worker starts.
type In = { id: number; op: 'hash'; password: string; cost: number } | { id: number; op: 'check'; password: string; hash: string }

self.onmessage = async (e: MessageEvent<In>) => {
  const m = e.data
  try {
    const bcrypt = (await import('bcryptjs')).default
    if (m.op === 'hash') self.postMessage({ id: m.id, hash: bcrypt.hashSync(m.password, m.cost) })
    else self.postMessage({ id: m.id, match: bcrypt.compareSync(m.password, m.hash) })
  } catch (err) {
    self.postMessage({ id: m.id, error: err instanceof Error ? err.message : String(err) })
  }
}
