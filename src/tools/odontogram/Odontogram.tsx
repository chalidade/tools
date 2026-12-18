import { useState } from 'react'
import { Printer, RotateCcw } from 'lucide-react'
import { Note, inputCls } from '@/components/tool/Form'
import { escapeHtml, printHtml, todayIso } from '@/lib/ledger'
import { useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'

// FDI two-digit numbering; each tooth has five surfaces (M, D, B/La, L/P, O/I)
// drawn as the classic square-in-square. Surface marks: caries, filling;
// whole-tooth marks: missing, crown, root remnant, extraction indicated,
// impacted, unerupted. Colours/symbols follow the usual Indonesian chart
// conventions (red = needs care, black/blue = done).

type Surface = 'M' | 'D' | 'B' | 'L' | 'O'
type SurfMark = 'car' | 'amf' | 'cof'
type ToothMark = 'mis' | 'poc' | 'rrx' | 'ext' | 'imp' | 'une'
interface ToothState {
  s?: Partial<Record<Surface, SurfMark>>
  w?: ToothMark
}

const ROWS: number[][] = [
  [18, 17, 16, 15, 14, 13, 12, 11, 21, 22, 23, 24, 25, 26, 27, 28],
  [55, 54, 53, 52, 51, 61, 62, 63, 64, 65],
  [85, 84, 83, 82, 81, 71, 72, 73, 74, 75],
  [48, 47, 46, 45, 44, 43, 42, 41, 31, 32, 33, 34, 35, 36, 37, 38],
]
const SURF: Record<SurfMark, { label: [string, string]; fill: string }> = {
  car: { label: ['Karies', 'Caries'], fill: '#ef4444' },
  amf: { label: ['Tambalan amalgam', 'Amalgam filling'], fill: '#111827' },
  cof: { label: ['Tambalan komposit', 'Composite filling'], fill: '#2563eb' },
}
const WHOLE: Record<ToothMark, { label: [string, string]; code: string }> = {
  mis: { label: ['Hilang', 'Missing'], code: 'mis' },
  poc: { label: ['Mahkota (crown)', 'Crown'], code: 'poc' },
  rrx: { label: ['Sisa akar', 'Root remnant'], code: 'rrx' },
  ext: { label: ['Indikasi cabut', 'Extraction indicated'], code: 'ext' },
  imp: { label: ['Impaksi', 'Impacted'], code: 'imp' },
  une: { label: ['Belum erupsi', 'Unerupted'], code: 'une' },
}
const SURF_NAME: Record<Surface, [string, string]> = { M: ['mesial', 'mesial'], D: ['distal', 'distal'], B: ['bukal/labial', 'buccal/labial'], L: ['lingual/palatal', 'lingual/palatal'], O: ['oklusal/insisal', 'occlusal/incisal'] }

function toothSvg(n: number, st: ToothState | undefined, size = 34) {
  const q = Math.floor(n / 10)
  const right = q === 1 || q === 4 || q === 5 || q === 8 // patient's right = drawn on the left: mesial faces the midline (right side)
  const upper = q === 1 || q === 2 || q === 5 || q === 6
  const s = size
  const i = s * 0.3
  const fill = (k: Surface) => (st?.s?.[k] ? SURF[st.s[k]!].fill : '#fff')
  const mSide = right ? 'R' : 'L'
  const side = (k: Surface) => (k === 'M' ? mSide : k === 'D' ? (mSide === 'R' ? 'L' : 'R') : k === 'B' ? (upper ? 'T' : 'B') : k === 'L' ? (upper ? 'B' : 'T') : 'C')
  const poly: Record<string, string> = {
    T: `0,0 ${s},0 ${s - i},${i} ${i},${i}`,
    B: `0,${s} ${s},${s} ${s - i},${s - i} ${i},${s - i}`,
    L: `0,0 ${i},${i} ${i},${s - i} 0,${s}`,
    R: `${s},0 ${s - i},${i} ${s - i},${s - i} ${s},${s}`,
    C: `${i},${i} ${s - i},${i} ${s - i},${s - i} ${i},${s - i}`,
  }
  const parts = (['M', 'D', 'B', 'L', 'O'] as Surface[]).map((k) => `<polygon data-s="${k}" points="${poly[side(k)]}" fill="${fill(k)}" stroke="#333" stroke-width="1"/>`).join('')
  let over = ''
  if (st?.w === 'mis') over = `<line x1="2" y1="2" x2="${s - 2}" y2="${s - 2}" stroke="#111" stroke-width="2.5"/><line x1="${s - 2}" y1="2" x2="2" y2="${s - 2}" stroke="#111" stroke-width="2.5"/>`
  else if (st?.w === 'ext') over = `<line x1="2" y1="2" x2="${s - 2}" y2="${s - 2}" stroke="#ef4444" stroke-width="2.5"/><line x1="${s - 2}" y1="2" x2="2" y2="${s - 2}" stroke="#ef4444" stroke-width="2.5"/>`
  else if (st?.w === 'poc') over = `<rect x="1.5" y="1.5" width="${s - 3}" height="${s - 3}" fill="none" stroke="#2563eb" stroke-width="3"/>`
  else if (st?.w === 'rrx') over = `<text x="${s / 2}" y="${s / 2 + 5}" text-anchor="middle" font-size="16" font-weight="bold" fill="#ef4444">√</text>`
  else if (st?.w) over = `<text x="${s / 2}" y="${s / 2 + 4}" text-anchor="middle" font-size="10" font-weight="bold" fill="#111">${WHOLE[st.w].code}</text>`
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 ${s} ${s}">${parts}${over}</svg>`
}

export default function Odontogram() {
  const t = useT()
  const [s, setS] = useSaved('odontogram', () => ({ patient: '', date: todayIso(), dentist: '', teeth: {} as Record<number, ToothState>, notes: '' }))
  const [tool, setTool] = useState<SurfMark | ToothMark | 'clear'>('car')

  const click = (n: number, surf: Surface | null) => {
    const cur = s.teeth[n] ?? {}
    let next: ToothState
    if (tool === 'clear') next = {}
    else if (tool in SURF) {
      if (!surf) return
      const sm = { ...cur.s }
      sm[surf] = sm[surf] === tool ? undefined : (tool as SurfMark)
      next = { ...cur, s: sm }
    } else next = { ...cur, w: cur.w === tool ? undefined : (tool as ToothMark) }
    setS({ ...s, teeth: { ...s.teeth, [n]: next } })
  }

  const findings = Object.entries(s.teeth)
    .flatMap(([n, st]) => [
      ...(st.w ? [[n, t(...WHOLE[st.w].label)]] : []),
      ...Object.entries(st.s ?? {})
        .filter(([, m]) => m)
        .map(([k, m]) => [n, `${t(...SURF[m as SurfMark].label)} ${t(...SURF_NAME[k as Surface])}`]),
    ])
    .sort((a, b) => Number(a[0]) - Number(b[0]))

  const chartHtml = (size: number) =>
    ROWS.map(
      (row, ri) =>
        `<div style="display:flex;justify-content:center;gap:3px;margin:${ri === 2 ? '10px' : '4px'} 0">${row
          .map((n, i) => `<div style="text-align:center;font:9px Arial;${i === row.length / 2 ? 'margin-left:10px' : ''}">${ri < 2 ? `${n}<br>` : ''}<span data-t="${n}">${toothSvg(n, s.teeth[n], size)}</span>${ri >= 2 ? `<br>${n}` : ''}</div>`)
          .join('')}</div>`,
    ).join('')

  const print = () =>
    printHtml(
      'Odontogram',
      `<h1>Odontogram</h1><p>${t('Pasien', 'Patient')}: ${escapeHtml(s.patient)} · ${t('Tanggal', 'Date')}: ${s.date} · ${t('Dokter gigi', 'Dentist')}: ${escapeHtml(s.dentist)}</p>${chartHtml(30)}<h2>${t('Temuan', 'Findings')}</h2><table><tr><th>${t('Gigi', 'Tooth')}</th><th>${t('Keadaan', 'Condition')}</th></tr>${findings.map(([n, d]) => `<tr><td>${n}</td><td>${escapeHtml(d)}</td></tr>`).join('')}</table><p>${escapeHtml(s.notes)}</p>`,
    )

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-3">
        <input className={inputCls} value={s.patient} onChange={(e) => setS({ ...s, patient: e.target.value })} placeholder={t('Nama / No. RM pasien', 'Patient name / MRN')} />
        <input type="date" className={inputCls} value={s.date} onChange={(e) => setS({ ...s, date: e.target.value })} />
        <input className={inputCls} value={s.dentist} onChange={(e) => setS({ ...s, dentist: e.target.value })} placeholder={t('Dokter gigi', 'Dentist')} />
      </div>
      <div className="flex flex-wrap gap-1.5">
        {(Object.keys(SURF) as SurfMark[]).map((k) => (
          <button key={k} type="button" onClick={() => setTool(k)} className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs ${tool === k ? 'ring-2 ring-brand-2' : ''}`}><span className="size-3 rounded-sm" style={{ background: SURF[k].fill }} />{t(...SURF[k].label)}</button>
        ))}
        {(Object.keys(WHOLE) as ToothMark[]).map((k) => (
          <button key={k} type="button" onClick={() => setTool(k)} className={`rounded-lg border px-2.5 py-1.5 text-xs ${tool === k ? 'ring-2 ring-brand-2' : ''}`}>{t(...WHOLE[k].label)}</button>
        ))}
        <button type="button" onClick={() => setTool('clear')} className={`rounded-lg border px-2.5 py-1.5 text-xs ${tool === 'clear' ? 'ring-2 ring-brand-2' : ''}`}>{t('Hapus tanda', 'Clear tooth')}</button>
      </div>
      <div
        className="overflow-x-auto rounded-xl border bg-white p-3 text-black"
        onClick={(e) => {
          const el = e.target as Element
          const toothEl = el.closest('[data-t]')
          if (!toothEl) return
          click(Number(toothEl.getAttribute('data-t')), (el.getAttribute('data-s') as Surface) ?? null)
        }}
        dangerouslySetInnerHTML={{ __html: `<div style="min-width:640px;cursor:pointer">${chartHtml(34)}</div>` }}
      />
      <p className="text-xs text-muted-foreground">{t('Pilih tanda, lalu ketuk permukaan gigi (tanda permukaan) atau gigi mana saja (tanda gigi utuh). Atas–bawah: gigi tetap rahang atas, gigi susu atas, gigi susu bawah, gigi tetap rahang bawah; sisi kiri gambar = kanan pasien.', 'Pick a mark, then tap a tooth surface (surface marks) or anywhere on a tooth (whole-tooth marks). Rows: upper permanent, upper primary, lower primary, lower permanent; the left of the chart is the patient’s right.')}</p>
      {findings.length > 0 && (
        <table className="w-full text-sm">
          <tbody>{findings.map(([n, d], i) => <tr key={i} className="border-t"><td className="w-16 py-1 font-mono">{n}</td><td>{d}</td></tr>)}</tbody>
        </table>
      )}
      <textarea className={`${inputCls} text-sm`} rows={2} value={s.notes} onChange={(e) => setS({ ...s, notes: e.target.value })} placeholder={t('Catatan (oklusi, kebersihan mulut, rencana perawatan)…', 'Notes (occlusion, oral hygiene, treatment plan)…')} />
      <div className="flex gap-2">
        <button type="button" onClick={print} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Printer className="size-4" /> {t('Cetak / PDF', 'Print / PDF')}</button>
        <button type="button" onClick={() => confirm(t('Kosongkan odontogram?', 'Clear the chart?')) && setS({ ...s, teeth: {}, notes: '' })} className="inline-flex h-10 items-center gap-2 rounded-lg border px-4 text-sm hover:bg-muted"><RotateCcw className="size-4" /> {t('Pasien baru', 'New patient')}</button>
      </div>
      <Note>{t('Penomoran FDI dan lima permukaan per gigi. Simbol mengikuti konvensi odontogram yang umum dipakai; sesuaikan dengan format rekam medis gigi di fasilitas Anda. Data tersimpan di perangkat ini.', 'FDI numbering, five surfaces per tooth. Symbols follow common odontogram conventions; adapt to your clinic’s dental record format. Data stays on this device.')}</Note>
    </div>
  )
}
