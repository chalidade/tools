import { Printer } from 'lucide-react'
import { Field, Note, inputCls } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { escapeHtml, printHtml, todayIso } from '@/lib/ledger'
import { useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'

// Scaffold tags: green (safe to use), yellow (use with care: harness,
// restrictions) or red (do not use), with scaffold number, location, safe
// working load, inspector, date and next inspection → printable tags (2 or
// 4 per A4) with an inspection checklist and weekly log on each, to put in
// a plastic sleeve at the access point.

type Color = 'hijau' | 'kuning' | 'merah'
const TAG: Record<Color, { bg: string; fg: string; head: string; sub: string; en: string }> = {
  hijau: { bg: '#0a8a3a', fg: '#fff', head: 'AMAN DIGUNAKAN', sub: 'Perancah sudah diperiksa dan layak dipakai', en: 'Safe to use' },
  kuning: { bg: '#f2c200', fg: '#000', head: 'HATI-HATI', sub: 'Boleh dipakai dengan syarat di bawah. Wajib full body harness', en: 'Use with caution' },
  merah: { bg: '#d32f2f', fg: '#fff', head: 'DILARANG DIGUNAKAN', sub: 'Perancah belum selesai, rusak, atau belum diperiksa', en: 'Do not use' },
}
const CHECKS = ['Dasar (base plate, sole board) rata dan kokoh', 'Tegak lurus, bracing dan pengikat ke bangunan terpasang', 'Lantai kerja penuh, terkunci, tidak ada celah', 'Railing atas, tengah dan toe board terpasang', 'Akses tangga aman', 'Tidak ada komponen rusak atau berkarat parah']

interface S { color: Color; id: string; loc: string; load: string; height: string; inspector: string; date: string; days: string; cond: string; per: '2' | '4'; company: string }

export default function ScaffTag() {
  const t = useT()
  const [s, setS] = useSaved<S>('inspeksi-scaffolding-tag', () => ({ color: 'hijau', id: 'SC-01', loc: 'Gedung B, sisi timur', load: '225', height: '6', inspector: '', date: todayIso(), days: '7', cond: '', per: '2', company: 'PT Maju Selamat' }))
  const set = (k: keyof S) => (v: string) => setS({ ...s, [k]: v })
  const next = (() => { const d = new Date(`${s.date}T12:00`); d.setDate(d.getDate() + (parseInt(s.days) || 7)); return d })()
  const dmy = (d: Date) => d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
  const tag = TAG[s.color]
  const html = (k: number) => {
    const e = escapeHtml
    return `<div style="border:3px solid ${tag.bg};border-radius:8px;overflow:hidden;height:100%;box-sizing:border-box;display:flex;flex-direction:column;font-size:${k}px;color:#000">
      <div style="background:${tag.bg};color:${tag.fg};text-align:center;padding:${k * 0.8}px"><div style="font-size:${k * 0.9}px">PERANCAH / SCAFFOLDING</div><div style="font-size:${k * 2.3}px;font-weight:900;line-height:1.1">${tag.head}</div><div style="font-size:${k * 0.95}px">${tag.sub}</div></div>
      <div style="padding:${k * 0.7}px;flex:1"><table style="font-size:${k}px;margin:0"><tr><td style="border:0;padding:2px">No. perancah</td><td style="border:0;padding:2px"><b>${e(s.id)}</b></td></tr><tr><td style="border:0;padding:2px">Lokasi</td><td style="border:0;padding:2px">${e(s.loc)}</td></tr><tr><td style="border:0;padding:2px">Beban kerja aman</td><td style="border:0;padding:2px"><b>${e(s.load)} kg/m²</b> · tinggi ${e(s.height)} m</td></tr><tr><td style="border:0;padding:2px">Diperiksa</td><td style="border:0;padding:2px">${dmy(new Date(`${s.date}T12:00`))} oleh ${e(s.inspector || '............')}</td></tr><tr><td style="border:0;padding:2px">Periksa lagi</td><td style="border:0;padding:2px"><b>${dmy(next)}</b></td></tr></table>
      ${s.cond ? `<div style="border:1px solid #000;padding:4px;margin-top:4px"><b>${s.color === 'merah' ? 'Alasan' : 'Syarat'}:</b> ${e(s.cond)}</div>` : ''}
      <div style="margin-top:4px">${CHECKS.map((c) => `<div>☐ ${e(c)}</div>`).join('')}</div>
      <table style="margin-top:4px;font-size:${k * 0.85}px"><tr><th>Tanggal</th><th>Pemeriksa</th><th>Paraf</th></tr>${'<tr><td>&nbsp;</td><td></td><td></td></tr>'.repeat(3)}</table></div>
      <div style="text-align:center;font-size:${k * 0.8}px;padding:2px;border-top:1px solid #ccc">${e(s.company)} · Jangan melepas tag ini tanpa izin pemeriksa</div></div>`
  }
  const print = () => { const per = Number(s.per); printHtml(`Tag perancah ${s.id}`, `<div style="display:grid;grid-template-columns:repeat(${per === 4 ? 2 : 1},1fr);grid-template-rows:repeat(2,130mm);gap:5mm">${Array.from({ length: per }, () => html(per === 4 ? 9 : 13)).join('')}</div>`) }

  return (
    <div className="space-y-5">
      <div role="radiogroup" aria-label={t('Warna tag', 'Tag colour')} className="grid grid-cols-3 gap-2">
        {(Object.keys(TAG) as Color[]).map((c) => <button key={c} type="button" role="radio" aria-checked={s.color === c} onClick={() => setS({ ...s, color: c })} style={{ background: TAG[c].bg, color: TAG[c].fg }} className={`rounded-lg p-3 text-sm font-bold ${s.color === c ? 'ring-4 ring-brand-2' : 'opacity-60'}`}>{TAG[c].head}<span className="block text-xs font-normal">{t(c[0].toUpperCase() + c.slice(1), TAG[c].en)}</span></button>)}
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('Nomor perancah', 'Scaffold no.')} numeric={false} value={s.id} onChange={set('id')} />
        <Field label={t('Lokasi', 'Location')} numeric={false} value={s.loc} onChange={set('loc')} />
        <Field label={t('Beban kerja aman (kg/m²)', 'Safe working load (kg/m²)')} value={s.load} onChange={set('load')} hint={t('ringan 150, sedang 225, berat 300', 'light 150, medium 225, heavy 300')} />
        <Field label={t('Tinggi (m)', 'Height (m)')} value={s.height} onChange={set('height')} />
        <Field label={t('Pemeriksa', 'Inspector')} numeric={false} value={s.inspector} onChange={set('inspector')} />
        <Field label={t('Tanggal periksa', 'Inspection date')} type="date" numeric={false} value={s.date} onChange={(v) => setS({ ...s, date: v || todayIso() })} />
        <Field label={t('Periksa ulang tiap (hari)', 'Re-inspect every (days)')} value={s.days} onChange={set('days')} />
        <Field label={t('Perusahaan', 'Company')} numeric={false} value={s.company} onChange={set('company')} />
      </div>
      <label className="block space-y-1 text-sm"><span>{s.color === 'merah' ? t('Alasan dilarang', 'Reason') : t('Syarat / catatan', 'Conditions / notes')}</span><textarea className={`${inputCls} min-h-14`} value={s.cond} onChange={(e) => setS({ ...s, cond: e.target.value })} /></label>
      <div className="flex flex-wrap items-end gap-3">
        <Segmented label={t('Tag per A4', 'Tags per A4')} value={s.per} options={[{ value: '2', label: '2' }, { value: '4', label: '4' }]} onChange={set('per')} />
        <button type="button" onClick={print} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Printer className="size-4" />{t('Cetak tag', 'Print tags')}</button>
      </div>
      <div className="max-w-sm rounded-lg bg-white p-2" style={{ height: 480 }} dangerouslySetInnerHTML={{ __html: html(11) }} />
      <Note>{t('Tag hanya dipasang oleh pemeriksa perancah yang kompeten (scaffolding inspector). Periksa ulang minimal tiap 7 hari, setelah cuaca buruk, atau setelah perancah diubah. Tag dicetak dalam bahasa Indonesia; laminasi atau masukkan ke sarung plastik.', 'Tags are put up only by a competent scaffold inspector. Re-inspect at least every 7 days, after bad weather or after any change. Tags print in Indonesian; laminate or sleeve them.')}</Note>
    </div>
  )
}
