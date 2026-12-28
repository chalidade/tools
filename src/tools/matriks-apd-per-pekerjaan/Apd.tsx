import { Plus, Printer, Trash2 } from 'lucide-react'
import { Field, Note, inputCls } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { escapeHtml, printHtml } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { useLang, useT } from '@/lib/i18n'

// PPE matrix: jobs (rows) × protective equipment (columns), filled from
// common presets and editable by tapping → a printable matrix for the
// notice board, or one A4 poster per job with big pictograms and the
// required PPE ("Wajib memakai APD").

const PPE: { k: string; e: string; id: string; en: string }[] = [
  { k: 'helm', e: '⛑️', id: 'Helm', en: 'Hard hat' }, { k: 'kaca', e: '🥽', id: 'Kacamata', en: 'Safety glasses' }, { k: 'face', e: '🛡️', id: 'Face shield / kedok las', en: 'Face shield / welding mask' },
  { k: 'telinga', e: '🎧', id: 'Pelindung telinga', en: 'Hearing protection' }, { k: 'masker', e: '😷', id: 'Masker debu', en: 'Dust mask' }, { k: 'respirator', e: '🫁', id: 'Respirator gas/kimia', en: 'Chemical respirator' },
  { k: 'sarung', e: '🧤', id: 'Sarung tangan', en: 'Gloves' }, { k: 'sepatu', e: '🥾', id: 'Sepatu safety', en: 'Safety shoes' }, { k: 'harness', e: '🪢', id: 'Full body harness', en: 'Full body harness' },
  { k: 'rompi', e: '🦺', id: 'Rompi reflektif', en: 'Hi-vis vest' }, { k: 'apron', e: '🥼', id: 'Apron / baju kerja khusus', en: 'Apron / coverall' },
]
const PRESETS: [string, string, string[]][] = [
  ['Pengelasan', 'Welding', ['helm', 'face', 'masker', 'sarung', 'sepatu', 'apron']],
  ['Menggerinda / memotong', 'Grinding / cutting', ['helm', 'kaca', 'face', 'telinga', 'masker', 'sarung', 'sepatu']],
  ['Bekerja di ketinggian', 'Work at height', ['helm', 'sarung', 'sepatu', 'harness', 'rompi']],
  ['Menangani bahan kimia', 'Handling chemicals', ['kaca', 'face', 'respirator', 'sarung', 'sepatu', 'apron']],
  ['Pekerjaan listrik', 'Electrical work', ['helm', 'kaca', 'sarung', 'sepatu']],
  ['Gudang & forklift', 'Warehouse & forklift', ['helm', 'sarung', 'sepatu', 'rompi']],
  ['Area mesin bising', 'Noisy machine area', ['kaca', 'telinga', 'sepatu']],
  ['Konstruksi umum', 'General construction', ['helm', 'kaca', 'sarung', 'sepatu', 'rompi']],
  ['Pengecatan semprot', 'Spray painting', ['kaca', 'respirator', 'sarung', 'apron']],
  ['Ruang terbatas', 'Confined space', ['helm', 'respirator', 'sarung', 'sepatu', 'harness']],
]
interface Job { id: string; name: string; ppe: string[] }
interface S { company: string; jobs: Job[]; out: 'matriks' | 'poster' }

export default function Apd() {
  const t = useT()
  const en = useLang() === 'en'
  const [s, setS] = useSaved<S>('matriks-apd-per-pekerjaan', () => ({ company: 'PT Maju Selamat', out: 'matriks', jobs: PRESETS.slice(0, 6).map(([id, , ppe]) => ({ id: rowId(), name: id, ppe })) }))
  const toggle = (j: Job, k: string) => setS({ ...s, jobs: s.jobs.map((x) => (x.id === j.id ? { ...x, ppe: x.ppe.includes(k) ? x.ppe.filter((y) => y !== k) : [...x.ppe, k] } : x)) })
  const unused = PRESETS.filter(([id]) => !s.jobs.some((j) => j.name === id))

  const print = () => {
    const e = escapeHtml
    if (s.out === 'matriks') {
      printHtml('Matriks APD', `<style>@page{size:A4 landscape}th.v{writing-mode:vertical-rl;transform:rotate(180deg);height:120px;font-size:11px}td.c{text-align:center;font-size:16px}</style><h1>${e(s.company)} · Matriks APD per pekerjaan</h1><p>✔ = wajib dipakai</p><table><thead><tr><th>Pekerjaan</th>${PPE.map((p) => `<th class="v">${p.e} ${e(p.id)}</th>`).join('')}</tr></thead><tbody>${s.jobs.map((j) => `<tr><td><b>${e(j.name)}</b></td>${PPE.map((p) => `<td class="c">${j.ppe.includes(p.k) ? '✔' : ''}</td>`).join('')}</tr>`).join('')}</tbody></table>`)
    } else {
      printHtml('Poster APD', `<style>.pg{page-break-after:always;text-align:center;padding-top:10px}.pg:last-child{page-break-after:auto}.bar{background:#0b57d0;color:#fff;font-size:30px;font-weight:800;padding:14px;border-radius:10px}.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-top:22px}.it{border:3px solid #0b57d0;border-radius:50%;width:150px;height:150px;margin:0 auto;display:flex;align-items:center;justify-content:center;font-size:76px}.lb{font-size:17px;font-weight:700;margin-top:8px}</style>${s.jobs.map((j) => `<div class="pg"><div class="bar">WAJIB MEMAKAI APD</div><h1 style="font-size:28px;margin:18px 0 0">${e(j.name)}</h1><div class="grid">${PPE.filter((p) => j.ppe.includes(p.k)).map((p) => `<div><div class="it">${p.e}</div><div class="lb">${e(p.id)}</div></div>`).join('')}</div><p style="margin-top:28px;font-size:14px;color:#000">${e(s.company)}</p></div>`).join('')}`)
    }
  }

  return (
    <div className="space-y-5">
      <div className="max-w-sm"><Field label={t('Perusahaan', 'Company')} numeric={false} value={s.company} onChange={(v) => setS({ ...s, company: v })} /></div>
      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-xs"><tr><th className="px-2 py-1.5 text-left">{t('Pekerjaan', 'Job')}</th>{PPE.map((p) => <th key={p.k} className="px-1 py-1.5 font-normal" title={en ? p.en : p.id}><div className="text-lg">{p.e}</div><div className="w-14 text-[10px] leading-tight">{en ? p.en : p.id}</div></th>)}<th /></tr></thead>
          <tbody className="divide-y">{s.jobs.map((j) => (
            <tr key={j.id}>
              <td className="px-2 py-1"><input className={`${inputCls} h-8 min-w-40 py-1 text-sm`} value={j.name} onChange={(e) => setS({ ...s, jobs: s.jobs.map((x) => (x.id === j.id ? { ...x, name: e.target.value } : x)) })} aria-label={t('Pekerjaan', 'Job')} /></td>
              {PPE.map((p) => <td key={p.k} className="text-center"><button type="button" role="checkbox" aria-checked={j.ppe.includes(p.k)} aria-label={`${j.name}: ${en ? p.en : p.id}`} onClick={() => toggle(j, p.k)} className={`size-8 rounded-md border text-base ${j.ppe.includes(p.k) ? 'border-brand-2 bg-brand-fill text-brand-ink' : 'text-transparent hover:text-muted-foreground'}`}>✔</button></td>)}
              <td className="px-1"><button type="button" onClick={() => setS({ ...s, jobs: s.jobs.filter((x) => x.id !== j.id) })} aria-label={t('Hapus', 'Delete')} className="text-muted-foreground hover:text-red-500"><Trash2 className="size-4" /></button></td>
            </tr>
          ))}</tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => setS({ ...s, jobs: [...s.jobs, { id: rowId(), name: '', ppe: ['sepatu'] }] })} className="inline-flex items-center gap-1 text-sm"><Plus className="size-4" />{t('Pekerjaan kosong', 'Blank job')}</button>
        {unused.length > 0 && <select className="h-8 rounded-full border bg-background px-2 text-sm" value="" onChange={(e) => { const p = PRESETS.find((x) => x[0] === e.target.value); if (p) setS({ ...s, jobs: [...s.jobs, { id: rowId(), name: p[0], ppe: p[2] }] }) }} aria-label={t('Tambah dari contoh', 'Add a preset')}>
          <option value="">{t('+ Tambah dari contoh…', '+ Add a preset…')}</option>{unused.map(([id, enT]) => <option key={id} value={id}>{en ? enT : id}</option>)}
        </select>}
      </div>
      <div className="flex flex-wrap items-end gap-3">
        <Segmented label={t('Cetak sebagai', 'Print as')} value={s.out} options={[{ value: 'matriks', label: t('Matriks (A4 mendatar)', 'Matrix (A4 landscape)') }, { value: 'poster', label: t('Poster per pekerjaan', 'Poster per job') }]} onChange={(v) => setS({ ...s, out: v as S['out'] })} />
        <button type="button" onClick={print} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Printer className="size-4" />{t('Cetak / PDF', 'Print / PDF')}</button>
      </div>
      <Note>{t('Contoh isian adalah kebutuhan APD yang umum; sesuaikan dengan hasil identifikasi bahaya (HIRADC/JSA) di tempat kerja Anda. Poster dan matriks dicetak dalam bahasa Indonesia.', 'Presets are typical PPE needs; adjust them to your own hazard assessment (HIRADC/JSA). Posters and the matrix print in Indonesian.')}</Note>
    </div>
  )
}
