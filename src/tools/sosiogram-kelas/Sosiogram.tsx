import { useState } from 'react'
import { Download, Printer } from 'lucide-react'
import { Note, Stat, Stats, fmt, inputCls } from '@/components/tool/Form'
import { downloadBlob } from '@/lib/download'
import { escapeHtml, printHtml } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'
import { svgToPng } from '@/tools/pembuat-grafik-dari-csv/chart'
import { analyse, sociogramSvg, type Pupil } from './sociogram'

// Class sociogram for counsellors and homeroom teachers: each student's
// chosen friends (and, if used, one student they would rather not work
// with) → choices received, mutual pairs, choice index, stars, isolates,
// rejected students and mutual-choice groups, drawn as rings with the most
// chosen in the middle; PNG and print. Kept on this device.

interface S { title: string; picks: number; useRej: boolean; pupils: Pupil[] }
const NAMES = ['Adinda', 'Bagas', 'Citra', 'Dimas', 'Eka', 'Farhan', 'Gita', 'Hendra', 'Indah', 'Joko', 'Kirana', 'Luthfi']
const sample = (): Pupil[] => {
  const ids = NAMES.map(() => rowId())
  const P: number[][] = [[2, 6, 8], [3, 5, 9], [0, 6, 4], [1, 5, 9], [0, 2, 6], [1, 3, 9], [0, 2, 8], [1, 3, 5], [0, 6, 2], [1, 3, 5], [0, 2, 4], [1, 5, 3]]
  const R: number[][] = [[], [11], [], [11], [], [], [], [], [], [11], [], []]
  return NAMES.map((name, i) => ({ id: ids[i], name, picks: P[i].map((j) => ids[j]), rejects: R[i].map((j) => ids[j]) }))
}

export default function Sosiogram() {
  const t = useT()
  const [s, setS] = useSaved<S>('sosiogram-kelas', () => ({ title: 'Sosiogram kelas VII-A · "Teman yang paling kamu ajak belajar bersama"', picks: 3, useRej: true, pupils: sample() }))
  const [names, setNames] = useState('')
  const [showRej, setShowRej] = useState(true)
  const a = analyse(s.pupils)
  const svg = sociogramSvg(s.pupils, a, { rejects: s.useRej && showRej, size: 640 })
  const name = (id: string) => s.pupils.find((p) => p.id === id)?.name ?? '?'
  const setP = (id: string, patch: Partial<Pupil>) => setS({ ...s, pupils: s.pupils.map((p) => (p.id === id ? { ...p, ...patch } : p)) })
  const slot = (arr: string[], i: number, v: string) => { const n = [...arr]; n[i] = v; return n.filter((x, k) => x && n.indexOf(x) === k) }
  const add = () => { const n = names.split(/[\n,;]+/).map((x) => x.trim()).filter(Boolean); if (!n.length) return; setS({ ...s, pupils: [...s.pupils, ...n.map((nm) => ({ id: rowId(), name: nm, picks: [], rejects: [] }))] }); setNames('') }
  const list = (ids: string[]) => ids.map(name).join(', ') || '–'
  const sorted = [...s.pupils].sort((x, y) => a.got.get(y.id)! - a.got.get(x.id)! || x.name.localeCompare(y.name))
  const png = async () => downloadBlob(await svgToPng(svg, 640, 640), 'sosiogram.png')
  const print = () => {
    const e = escapeHtml
    printHtml(t('Sosiogram', 'Sociogram'), `<h1>${e(s.title)}</h1><div style="text-align:center">${svg.replace('width="640" height="640"', 'width="520" height="520"')}</div><p style="color:#000"><b>${t('Bintang', 'Stars')}:</b> ${e(list(a.stars))} · <b>${t('Terisolasi', 'Isolates')}:</b> ${e(list(a.isolates))}${s.useRej ? ` · <b>${t('Ditolak', 'Rejected')}:</b> ${e(list(a.rejected))}` : ''}<br><b>${t('Pasangan saling pilih', 'Mutual pairs')}:</b> ${e(a.mutual.map(([x, y]) => `${name(x)}–${name(y)}`).join(', ') || '–')}<br><b>${t('Kelompok', 'Groups')}:</b> ${e(a.groups.map((g) => g.map(name).join(', ')).join(' | ') || '–')}</p><table><tr><th>${t('Nama', 'Name')}</th><th>${t('Dipilih', 'Chosen')}</th><th>${t('Indeks pemilihan', 'Choice index')}</th>${s.useRej ? `<th>${t('Ditolak', 'Rejected')}</th>` : ''}<th>${t('Memilih', 'Chose')}</th></tr>${sorted.map((p) => `<tr><td>${e(p.name)}</td><td>${a.got.get(p.id)}</td><td>${fmt(a.index.get(p.id)!, 2)}</td>${s.useRej ? `<td>${a.rej.get(p.id)}</td>` : ''}<td>${e(list(p.picks))}</td></tr>`).join('')}</table>`)
  }

  return (
    <div className="space-y-5">
      <label className="block space-y-1 text-sm"><span>{t('Judul / pertanyaan yang diajukan ke siswa', 'Title / question asked')}</span><input className={inputCls} value={s.title} onChange={(e) => setS({ ...s, title: e.target.value })} /></label>
      <div className="flex flex-wrap items-center gap-4 text-sm">
        <label className="flex items-center gap-2">{t('Pilihan per siswa', 'Picks per student')}<select className={`${inputCls} w-20 max-w-20`} value={s.picks} onChange={(e) => setS({ ...s, picks: +e.target.value })}>{[1, 2, 3, 4, 5].map((n) => <option key={n}>{n}</option>)}</select></label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={s.useRej} onChange={(e) => setS({ ...s, useRej: e.target.checked })} />{t('Pakai pilihan penolakan (1 per siswa)', 'Use a rejection (1 per student)')}</label>
        {s.useRej && <label className="flex items-center gap-2"><input type="checkbox" checked={showRej} onChange={(e) => setShowRej(e.target.checked)} />{t('Gambar garis penolakan', 'Draw rejection lines')}</label>}
      </div>
      <div className="grid gap-4 lg:grid-cols-[1fr_minmax(0,640px)]">
        <div className="max-h-[640px] space-y-1.5 overflow-y-auto pr-1">
          {s.pupils.map((p) => (
            <div key={p.id} className="flex flex-wrap items-center gap-1.5 rounded-lg border p-2 text-sm">
              <input className="w-24 rounded border-0 bg-transparent px-1 font-medium" value={p.name} onChange={(e) => setP(p.id, { name: e.target.value })} aria-label={t('Nama', 'Name')} />
              <span className="text-xs text-muted-foreground">→</span>
              {Array.from({ length: s.picks }, (_, i) => (
                <select key={i} className="h-8 w-24 rounded border bg-background px-1 text-xs" value={p.picks[i] ?? ''} onChange={(e) => setP(p.id, { picks: slot(p.picks, i, e.target.value) })} aria-label={t(`Pilihan ${i + 1} ${p.name}`, `${p.name} pick ${i + 1}`)}>
                  <option value="">–</option>{s.pupils.filter((q) => q.id !== p.id).map((q) => <option key={q.id} value={q.id}>{q.name}</option>)}
                </select>
              ))}
              {s.useRej && <select className="h-8 w-24 rounded border border-red-400/60 bg-background px-1 text-xs" value={p.rejects[0] ?? ''} onChange={(e) => setP(p.id, { rejects: e.target.value ? [e.target.value] : [] })} aria-label={t(`Penolakan ${p.name}`, `${p.name} rejection`)}><option value="">✕ –</option>{s.pupils.filter((q) => q.id !== p.id).map((q) => <option key={q.id} value={q.id}>✕ {q.name}</option>)}</select>}
              <span className="ml-auto rounded bg-muted px-1.5 text-xs tabular-nums">{a.got.get(p.id)}</span>
              <button type="button" onClick={() => setS({ ...s, pupils: s.pupils.filter((q) => q.id !== p.id).map((q) => ({ ...q, picks: q.picks.filter((x) => x !== p.id), rejects: q.rejects.filter((x) => x !== p.id) })) })} aria-label={t('Hapus', 'Remove')} className="text-xs text-muted-foreground">✕</button>
            </div>
          ))}
          <div className="flex gap-2"><input className={`${inputCls} min-w-0 flex-1`} value={names} placeholder={t('Tambah siswa (pisah koma atau baris)', 'Add students (comma or line separated)')} onChange={(e) => setNames(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && add()} />
            <button type="button" onClick={add} className="h-10 rounded-lg border px-3 text-sm">{t('Tambah', 'Add')}</button></div>
        </div>
        <div className="space-y-2">
          <div className="overflow-hidden rounded-xl border bg-white" dangerouslySetInnerHTML={{ __html: svg.replace('width="640" height="640"', 'style="width:100%;height:auto;display:block"') }} />
          <div className="flex flex-wrap gap-3 text-xs"><span><i className="mr-1 inline-block size-3 rounded-full bg-yellow-400 align-middle" />{t('bintang', 'star')}</span><span><i className="mr-1 inline-block size-3 rounded-full bg-red-200 align-middle" />{t('terisolasi', 'isolate')}</span><span><i className="mr-1 inline-block h-1 w-5 bg-green-600 align-middle" />{t('saling pilih', 'mutual')}</span><span><i className="mr-1 inline-block h-0.5 w-5 bg-slate-400 align-middle" />{t('memilih', 'chose')}</span>{s.useRej && <span><i className="mr-1 inline-block w-5 border-t border-dashed border-red-500 align-middle" />{t('menolak', 'rejected')}</span>}<span>{t('Angka = jumlah dipilih; lingkar dalam = paling banyak dipilih', 'Number = times chosen; inner ring = most chosen')}</span></div>
        </div>
      </div>
      <Stats cols={4}>
        <Stat label={t('Bintang kelas', 'Class stars')} value={list(a.stars)} tone="good" />
        <Stat label={t('Terisolasi (tidak dipilih)', 'Isolates (not chosen)')} value={list(a.isolates)} tone={a.isolates.length ? 'bad' : undefined} />
        <Stat label={t('Pasangan saling pilih', 'Mutual pairs')} value={a.mutual.length} sub={a.mutual.slice(0, 4).map(([x, y]) => `${name(x)}–${name(y)}`).join(', ')} />
        <Stat label={t('Kelompok (klik)', 'Groups (cliques)')} value={a.groups.length} sub={a.groups.map((g) => g.map(name).join(', ')).join(' | ')} />
      </Stats>
      {s.useRej && a.rejected.length > 0 && <p className="text-sm text-red-500">{t(`Lebih sering ditolak daripada dipilih: ${list(a.rejected)}`, `Rejected more than chosen: ${list(a.rejected)}`)}</p>}
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={print} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Printer className="size-4" />{t('Cetak laporan', 'Print report')}</button>
        <button type="button" onClick={() => void png()} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><Download className="size-4" />PNG</button>
      </div>
      <Note>{t('Indeks pemilihan = jumlah dipilih ÷ (jumlah siswa − 1). Bintang = dipilih jauh di atas rata-rata kelas (≥ rata-rata + simpangan baku), atau yang terbanyak bila tidak ada. Hasil sosiometri sebaiknya dijaga kerahasiaannya dan dipakai untuk membantu siswa, bukan diumumkan; data tersimpan di perangkat ini saja.', 'Choice index = times chosen ÷ (students − 1). Stars = chosen well above the class average (≥ mean + SD) or, if none is, the most. Keep sociometric results confidential and use them to help students, not to announce; data stays on this device.')}</Note>
    </div>
  )
}
