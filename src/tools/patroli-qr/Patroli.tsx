import { useState } from 'react'
import { CheckCircle2, Circle, FileSpreadsheet, Plus, Printer, Trash2 } from 'lucide-react'
import { Field, Note, inputCls } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { escapeHtml, printHtml, saveXlsx, todayIso } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { locale, useT } from '@/lib/i18n'
import { CameraScanner } from '@/tools/qr/QrReader'
import { qrMatrix, toSvg } from '@/tools/qr/render'

// Guard patrol with QR checkpoints: list the points, print a QR sheet to stick
// at each one, then on patrol scan them with the phone camera. Each scan is
// logged with the time and guard; a round shows which points are done. The
// codes carry only an id and the point's name, so any QR reader can read them
// and nothing is sent anywhere.

interface Point {
  id: string
  name: string
}
interface Hit {
  id: string
  round: string
  point: string
  guard: string
  at: number
  manual: boolean
}
interface State {
  site: string
  points: Point[]
  hits: Hit[]
  round: { id: string; guard: string; start: number } | null
}

const PREFIX = 'toowl-patrol:'
const payload = (p: Point) => `${PREFIX}${p.id}:${p.name}`
const isoOf = (ms: number) => {
  const d = new Date(ms)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export default function Patroli() {
  const t = useT()
  const [s, setS] = useSaved<State>('patroli-qr', () => ({ site: '', points: ['Pos depan', 'Gudang', 'Parkir belakang', 'Ruang server'].map((name) => ({ id: rowId(), name })), hits: [], round: null }))
  const [tab, setTab] = useState<'patrol' | 'points' | 'log'>(s.round ? 'patrol' : 'points')
  const [guard, setGuard] = useState(s.round?.guard ?? '')
  const [newPoint, setNewPoint] = useState('')
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const [day, setDay] = useState(todayIso())
  const time = (ms: number) => new Date(ms).toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit', second: '2-digit' })
  const pName = (id: string) => s.points.find((p) => p.id === id)?.name ?? '?'
  const roundHits = s.round ? s.hits.filter((h) => h.round === s.round!.id) : []
  const done = new Set(roundHits.map((h) => h.point))

  const log = (pointId: string, manual: boolean) => {
    if (!s.round) return
    const hit: Hit = { id: rowId(), round: s.round.id, point: pointId, guard: s.round.guard, at: Date.now(), manual }
    setS({ ...s, hits: [hit, ...s.hits] })
    setMsg({ ok: true, text: t(`${pName(pointId)} tercatat ${time(hit.at)}`, `${pName(pointId)} logged at ${time(hit.at)}`) })
  }
  const onScan = (text: string) => {
    if (!text.startsWith(PREFIX)) return setMsg({ ok: false, text: t('Kode ini bukan titik patroli.', 'This code is not a patrol point.') })
    const [id, ...rest] = text.slice(PREFIX.length).split(':')
    const p = s.points.find((x) => x.id === id) ?? s.points.find((x) => x.name === rest.join(':'))
    if (!p) return setMsg({ ok: false, text: t(`Titik "${rest.join(':')}" tidak ada di daftar perangkat ini.`, `Point "${rest.join(':')}" is not in this device’s list.`) })
    log(p.id, false)
  }
  const printSheet = async () => {
    const cards = await Promise.all(
      s.points.map(async (p) => `<div class="card">${toSvg(await qrMatrix(payload(p), 'M'), { fg: '#000', bg: '#fff', margin: 2, style: 'square', logo: null })}<b>${escapeHtml(p.name)}</b><small>${escapeHtml(s.site)}</small></div>`),
    )
    printHtml(t('Titik Patroli', 'Patrol Points'), `<style>.grid{display:grid;grid-template-columns:1fr 1fr;gap:14px}.card{border:1px dashed #999;padding:14px;text-align:center;break-inside:avoid}.card svg{width:62mm;height:62mm;display:block;margin:0 auto 6px}.card b{display:block;font-size:16px}.card small{color:#555}</style><h1>${t('Titik Patroli', 'Patrol Points')}${s.site ? ` — ${escapeHtml(s.site)}` : ''}</h1><div class="grid">${cards.join('')}</div>`)
  }
  const dayHits = s.hits.filter((h) => isoOf(h.at) === day)
  const exportXlsx = () =>
    saveXlsx(`patroli-${day}.xlsx`, [{ name: day, rows: [[t('Tanggal', 'Date'), t('Jam', 'Time'), t('Titik', 'Point'), t('Petugas', 'Guard'), t('Cara', 'Method'), t('Putaran', 'Round')], ...dayHits.slice().reverse().map((h) => [isoOf(h.at), time(h.at), pName(h.point), h.guard, h.manual ? t('manual', 'manual') : 'QR', h.round])] }])

  return (
    <div className="space-y-5">
      <Segmented label={t('Bagian', 'Section')} value={tab} onChange={setTab} options={[{ value: 'patrol', label: t('Patroli', 'Patrol') }, { value: 'points', label: t('Titik & QR', 'Points & QR') }, { value: 'log', label: t('Riwayat', 'Log') }]} />

      {tab === 'points' && (
        <div className="space-y-3">
          <Field label={t('Nama lokasi', 'Site name')} numeric={false} value={s.site} onChange={(v) => setS({ ...s, site: v })} placeholder={t('Perumahan Griya Asri', 'Green Park Estate')} />
          <ul className="space-y-2">
            {s.points.map((p, i) => (
              <li key={p.id} className="flex items-center gap-2">
                <span className="w-6 text-right text-xs text-muted-foreground">{i + 1}</span>
                <input className={inputCls} value={p.name} onChange={(e) => setS({ ...s, points: s.points.map((x) => (x.id === p.id ? { ...x, name: e.target.value } : x)) })} aria-label={t('Nama titik', 'Point name')} />
                <button type="button" onClick={() => setS({ ...s, points: s.points.filter((x) => x.id !== p.id) })} aria-label={t('Hapus titik', 'Delete point')} className="text-muted-foreground hover:text-red-500"><Trash2 className="size-4" /></button>
              </li>
            ))}
          </ul>
          <div className="flex items-end gap-2">
            <Field label={t('Titik baru', 'New point')} numeric={false} value={newPoint} onChange={setNewPoint} />
            <button type="button" onClick={() => { if (!newPoint.trim()) return; setS({ ...s, points: [...s.points, { id: rowId(), name: newPoint.trim() }] }); setNewPoint('') }} aria-label={t('Tambah titik', 'Add point')} className="inline-flex h-10 items-center rounded-lg border px-3"><Plus className="size-4" /></button>
          </div>
          <button type="button" onClick={() => void printSheet()} disabled={!s.points.length} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink disabled:opacity-50"><Printer className="size-4" />{t('Cetak lembar QR', 'Print QR sheet')}</button>
          <p className="text-xs text-muted-foreground">{t('Tempel tiap QR di titiknya. Mengganti nama titik tidak perlu mencetak ulang; menghapus lalu menambah titik baru perlu.', 'Stick each QR at its point. Renaming a point needs no reprint; deleting and re-adding one does.')}</p>
        </div>
      )}

      {tab === 'patrol' && (
        <div className="space-y-4">
          {!s.round ? (
            <div className="flex flex-wrap items-end gap-2">
              <div className="w-56"><Field label={t('Nama petugas', 'Guard name')} numeric={false} value={guard} onChange={setGuard} /></div>
              <button type="button" disabled={!guard.trim() || !s.points.length} onClick={() => { setS({ ...s, round: { id: rowId(), guard: guard.trim(), start: Date.now() } }); setMsg(null) }} className="inline-flex h-10 items-center rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink disabled:opacity-50">{t('Mulai putaran', 'Start round')}</button>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border p-3 text-sm">
                <span>{t('Putaran oleh', 'Round by')} <b>{s.round.guard}</b> · {t('mulai', 'started')} {time(s.round.start)} · <b>{done.size}/{s.points.length}</b> {t('titik', 'points')}</span>
                <button type="button" onClick={() => setS({ ...s, round: null })} className="rounded-lg border px-3 py-1.5 text-sm">{t('Selesai putaran', 'End round')}</button>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-muted"><div className="h-full bg-brand-fill transition-all" style={{ width: `${(done.size / Math.max(1, s.points.length)) * 100}%` }} /></div>
              <CameraScanner onFound={(scan) => onScan(scan.text)} />
              {msg && <p className={`rounded-lg p-2 text-sm ${msg.ok ? 'bg-green-500/10 text-green-700 dark:text-green-400' : 'bg-red-500/10 text-red-700 dark:text-red-400'}`}>{msg.text}</p>}
              <ul className="divide-y rounded-xl border text-sm">
                {s.points.map((p) => {
                  const h = roundHits.find((x) => x.point === p.id)
                  return (
                    <li key={p.id} className="flex items-center gap-2 p-2">
                      {h ? <CheckCircle2 className="size-4 text-green-600" /> : <Circle className="size-4 text-muted-foreground" />}
                      <span className="flex-1">{p.name}</span>
                      {h ? <span className="text-xs tabular-nums text-muted-foreground">{time(h.at)}{h.manual ? ` · ${t('manual', 'manual')}` : ''}</span> : <button type="button" onClick={() => log(p.id, true)} className="text-xs underline">{t('catat manual', 'log manually')}</button>}
                    </li>
                  )
                })}
              </ul>
            </>
          )}
        </div>
      )}

      {tab === 'log' && (
        <div className="space-y-3">
          <div className="flex items-end gap-2">
            <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Tanggal', 'Date')}<input type="date" className={inputCls} value={day} onChange={(e) => e.target.value && setDay(e.target.value)} /></label>
            <button type="button" onClick={exportXlsx} disabled={!dayHits.length} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm disabled:opacity-50"><FileSpreadsheet className="size-4" />Excel</button>
          </div>
          <ul className="divide-y rounded-xl border text-sm">
            {dayHits.map((h) => <li key={h.id} className="flex gap-3 p-2"><span className="w-20 tabular-nums text-muted-foreground">{time(h.at)}</span><span className="flex-1">{pName(h.point)}</span><span className="text-muted-foreground">{h.guard}{h.manual ? ` · ${t('manual', 'manual')}` : ''}</span></li>)}
            {!dayHits.length && <li className="p-3 text-muted-foreground">{t('Belum ada catatan patroli di tanggal ini.', 'No patrol records on this date.')}</li>}
          </ul>
        </div>
      )}
      <Note>{t('Catatan patroli tersimpan di HP yang dipakai memindai. Untuk satu pos dengan beberapa petugas, pakai satu HP pos atau gabungkan file Excel tiap HP.', 'Patrol records stay on the phone used to scan. For one post with several guards, share one post phone or merge each phone’s Excel file.')}</Note>
    </div>
  )
}
