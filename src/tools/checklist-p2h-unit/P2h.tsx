import { useState } from 'react'
import { PenLine, Printer, X } from 'lucide-react'
import { Field, Note, inputCls } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { escapeHtml, printHtml, todayIso } from '@/lib/ledger'
import { useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'
import { SignaturePad } from '@/tools/sign-pdf/SignaturePad'
import { pngDataUrl } from '@/tools/laporan-kecelakaan-nearmiss/photo'

// Pre-use inspection (P2H) of a unit before the shift: unit type (light
// vehicle, dump truck, excavator, dozer/grader), unit number, operator, hour
// meter or km, date and shift; each item OK / not OK / n.a. with a note,
// items marked critical stop the unit → verdict, signatures of operator and
// supervisor, and a printable A4 form.

type Kind = 'lv' | 'dt' | 'exc' | 'dozer'
type Mark = 'ok' | 'bad' | 'na' | ''
// [id, en, critical]
const COMMON: [string, string, boolean][] = [
  ['Rem utama dan rem parkir berfungsi', 'Service and parking brakes work', true], ['Klakson dan alarm mundur bunyi', 'Horn and reverse alarm sound', true], ['Sabuk pengaman baik', 'Seat belt in good order', true], ['Lampu utama, sein, rem, rotari', 'Head, indicator, brake and beacon lights', false],
  ['Kaca dan spion bersih, tidak retak', 'Glass and mirrors clean, not cracked', false], ['Wiper berfungsi', 'Wipers work', false], ['APAR ada, segel dan tekanan baik', 'Fire extinguisher present, sealed, charged', true], ['Level oli mesin', 'Engine oil level', false],
  ['Level air radiator', 'Radiator coolant level', false], ['Tidak ada kebocoran oli / BBM / air', 'No oil, fuel or water leaks', true], ['Kondisi aki dan kabel', 'Battery and cables', false], ['Indikator panel normal saat mesin hidup', 'Dashboard gauges normal with engine running', false],
]
const EXTRA: Record<Kind, [string, string, boolean][]> = {
  lv: [['Ban dan tekanan angin, ban cadangan', 'Tyres, pressure and spare', true], ['Bendera dan buggy whip terpasang', 'Flag and buggy whip fitted', false], ['Radio komunikasi berfungsi', 'Two-way radio works', true], ['Ganjal roda dan segitiga pengaman', 'Wheel chocks and warning triangle', false]],
  dt: [['Ban, baut roda, tekanan angin', 'Tyres, wheel nuts, pressure', true], ['Sistem angkat bak (hoist) dan pengunci', 'Body hoist and body lock', true], ['Kemudi tidak oblak', 'Steering has no free play', true], ['Radio komunikasi berfungsi', 'Two-way radio works', true], ['Tangga dan pegangan aman', 'Steps and handrails secure', false]],
  exc: [['Track, sprocket, idler, roller', 'Tracks, sprocket, idler, rollers', false], ['Bucket, kuku, pin dan bushing', 'Bucket, teeth, pins and bushings', false], ['Silinder dan selang hidrolik tidak bocor', 'Hydraulic cylinders and hoses not leaking', true], ['Level oli hidrolik', 'Hydraulic oil level', false], ['Kunci pengaman tuas (lock lever)', 'Control lock lever', true], ['Area putar (swing) bebas', 'Swing area clear', true]],
  dozer: [['Track dan undercarriage', 'Tracks and undercarriage', false], ['Blade, cutting edge, ripper', 'Blade, cutting edge, ripper', false], ['Silinder dan selang hidrolik tidak bocor', 'Hydraulic cylinders and hoses not leaking', true], ['Kunci pengaman tuas', 'Control lock lever', true], ['ROPS / FOPS tidak rusak', 'ROPS / FOPS undamaged', true]],
}
const KINDS: [Kind, string, string][] = [['lv', 'Light vehicle', 'Light vehicle'], ['dt', 'Dump truck', 'Dump truck'], ['exc', 'Excavator', 'Excavator'], ['dozer', 'Dozer / grader', 'Dozer / grader']]
interface S { kind: Kind; unit: string; op: string; spv: string; hm: string; date: string; shift: string; marks: Record<string, Mark>; notes: Record<string, string> }

export default function P2h() {
  const t = useT()
  const [s, setS] = useSaved<S>('checklist-p2h-unit', () => ({ kind: 'dt', unit: 'DT-017', op: '', spv: '', hm: '', date: todayIso(), shift: 'Pagi', marks: {}, notes: {} }))
  const [signs, setSigns] = useState<{ op?: string; spv?: string }>({})
  const [signing, setSigning] = useState<'op' | 'spv' | null>(null)
  const items = [...COMMON, ...EXTRA[s.kind]]
  const key = (i: number) => `${s.kind}:${items[i][0]}`
  const mark = (i: number) => s.marks[key(i)] ?? ''
  const bad = items.map((it, i) => ({ it, i })).filter(({ i }) => mark(i) === 'bad')
  const critical = bad.filter(({ it }) => it[2])
  const left = items.filter((_, i) => !mark(i)).length
  const verdict = critical.length ? 'stop' : bad.length ? 'cond' : left ? 'todo' : 'ok'
  const V = { ok: [t('LAYAK OPERASI', 'FIT FOR USE'), 'bg-green-600'], cond: [t('LAYAK DENGAN CATATAN', 'FIT WITH REMARKS'), 'bg-amber-500'], stop: [t('TIDAK LAYAK: JANGAN DIOPERASIKAN', 'NOT FIT: DO NOT OPERATE'), 'bg-red-600'], todo: [t(`${left} butir belum diperiksa`, `${left} items not checked`), 'bg-muted'] }[verdict]
  const setMark = (i: number, m: Mark) => setS({ ...s, marks: { ...s.marks, [key(i)]: m } })
  const allOk = () => setS({ ...s, marks: { ...s.marks, ...Object.fromEntries(items.map((_, i) => [key(i), mark(i) || 'ok'])) } })
  const [sure, setSure] = useState(false)
  const clear = () => { if (!sure) { setSure(true); return } setSure(false); setS({ ...s, marks: {}, notes: {} }) }

  const print = () => {
    const e = escapeHtml
    const sym = (m: Mark) => (m === 'ok' ? '✔' : m === 'bad' ? '✘' : m === 'na' ? 'N/A' : '')
    const sig = (k: 'op' | 'spv', label: string, who: string) => `<td style="border:0;text-align:center;width:50%">${label}<br>${signs[k] ? `<img src="${signs[k]}" style="height:50px">` : '<div style="height:50px"></div>'}<br>( ${e(who || '................')} )</td>`
    printHtml(`P2H ${s.unit}`, `<h1>Pemeriksaan Harian Unit (P2H)</h1><table><tr><th>Jenis unit</th><td>${KINDS.find((k) => k[0] === s.kind)![1]}</td><th>No. unit</th><td>${e(s.unit)}</td></tr><tr><th>Tanggal / shift</th><td>${e(s.date)} · ${e(s.shift)}</td><th>HM / km</th><td>${e(s.hm)}</td></tr><tr><th>Operator</th><td>${e(s.op)}</td><th>Pengawas</th><td>${e(s.spv)}</td></tr></table>
<table><thead><tr><th style="width:5%">No</th><th>Butir pemeriksaan</th><th style="width:9%">Hasil</th><th style="width:30%">Catatan</th></tr></thead><tbody>${items.map((it, i) => `<tr><td>${i + 1}</td><td>${e(it[0])}${it[2] ? ' <b style="color:#c00">*</b>' : ''}</td><td style="text-align:center;font-weight:700;color:${mark(i) === 'bad' ? '#c00' : '#000'}">${sym(mark(i))}</td><td>${e(s.notes[key(i)] ?? '')}</td></tr>`).join('')}</tbody></table>
<p style="color:#000">* butir kritis: bila tidak baik, unit tidak boleh dioperasikan.</p><h2 style="padding:8px;border:2px solid #000;text-align:center">${V[0]}</h2><table style="margin-top:16px"><tr>${sig('op', 'Operator', s.op)}${sig('spv', 'Pengawas / mekanik', s.spv)}</tr></table>`)
  }

  return (
    <div className="space-y-5">
      <Segmented label={t('Jenis unit', 'Unit type')} value={s.kind} options={KINDS.map(([v, id, en]) => ({ value: v, label: t(id, en) }))} onChange={(v) => setS({ ...s, kind: v as Kind })} />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Field label={t('No. unit', 'Unit no.')} numeric={false} value={s.unit} onChange={(v) => setS({ ...s, unit: v })} />
        <Field label="Operator" numeric={false} value={s.op} onChange={(v) => setS({ ...s, op: v })} />
        <Field label={t('Pengawas / mekanik', 'Supervisor / mechanic')} numeric={false} value={s.spv} onChange={(v) => setS({ ...s, spv: v })} />
        <Field label={t('HM / km', 'HM / km')} numeric={false} value={s.hm} onChange={(v) => setS({ ...s, hm: v })} />
        <Field label={t('Tanggal', 'Date')} type="date" numeric={false} value={s.date} onChange={(v) => setS({ ...s, date: v })} />
        <Field label="Shift" numeric={false} value={s.shift} onChange={(v) => setS({ ...s, shift: v })} />
      </div>
      <div className={`rounded-lg px-4 py-3 text-center text-lg font-bold ${V[1]} ${verdict === 'todo' ? '' : 'text-white'}`}>{V[0]}</div>
      <div className="flex gap-2"><button type="button" onClick={allOk} className="h-9 rounded-lg border px-3 text-sm">{t('Sisanya OK semua', 'Mark the rest OK')}</button><button type="button" onClick={clear} onBlur={() => setSure(false)} className="h-9 rounded-lg border px-3 text-sm">{sure ? t('Yakin? Klik lagi', 'Sure? Click again') : t('Kosongkan', 'Clear')}</button></div>
      <div className="divide-y rounded-lg border">
        {items.map((it, i) => (
          <div key={key(i)} className="space-y-1.5 px-3 py-2">
            <div className="flex flex-wrap items-center gap-2">
              <p className="min-w-0 flex-1 text-sm">{i + 1}. {t(it[0], it[1])}{it[2] && <span className="ml-1 text-red-500" title={t('kritis', 'critical')}>*</span>}</p>
              <div className="flex gap-1">{([['ok', 'OK'], ['bad', t('Rusak', 'Fault')], ['na', 'N/A']] as const).map(([m, l]) => <button key={m} type="button" onClick={() => setMark(i, mark(i) === m ? '' : m)} className={`h-8 rounded-md border px-2.5 text-xs font-medium ${mark(i) === m ? (m === 'ok' ? 'border-green-500 bg-green-500/20' : m === 'bad' ? 'border-red-500 bg-red-500/20' : 'border-brand-2') : ''}`}>{l}</button>)}</div>
            </div>
            {mark(i) === 'bad' && <input className={`${inputCls} h-8 py-1 text-sm`} value={s.notes[key(i)] ?? ''} onChange={(e) => setS({ ...s, notes: { ...s.notes, [key(i)]: e.target.value } })} placeholder={t('kerusakan apa?', 'what is wrong?')} aria-label={t('Catatan', 'Note')} />}
          </div>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">{t('* Butir kritis: bila rusak, unit tidak boleh dioperasikan sampai diperbaiki.', '* Critical item: if faulty, the unit must not be operated until repaired.')}</p>
      <div className="flex flex-wrap gap-3">{(['op', 'spv'] as const).map((k) => <div key={k} className="flex items-center gap-2 text-sm"><span>{k === 'op' ? 'TTD operator' : t('TTD pengawas', 'Supervisor signs')}</span>{signs[k] ? <img src={signs[k]} alt="" className="h-10 w-28 rounded border bg-white object-contain" /> : <button type="button" onClick={() => setSigning(k)} className="inline-flex h-9 items-center gap-1 rounded-lg border px-2"><PenLine className="size-4" />{t('Tanda tangan', 'Sign')}</button>}</div>)}</div>
      {signing && <div className="space-y-2 rounded-lg border p-3"><div className="flex justify-between"><p className="text-sm font-medium">{signing === 'op' ? s.op || 'Operator' : s.spv || t('Pengawas', 'Supervisor')}</p><button type="button" onClick={() => setSigning(null)} aria-label={t('Tutup', 'Close')}><X className="size-4" /></button></div><SignaturePad key={signing} onDone={(sig) => { setSigns((a) => ({ ...a, [signing]: pngDataUrl(sig.png) })); URL.revokeObjectURL(sig.url); setSigning(null) }} /></div>}
      <button type="button" onClick={print} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Printer className="size-4" />{t('Cetak / PDF', 'Print / PDF')}</button>
      <Note>{t('Daftar butir ini umum; sesuaikan dengan form P2H perusahaan dan buku manual unit. Isian tersimpan di perangkat ini, tanda tangan hanya di memori sampai halaman ditutup.', 'This item list is generic; match it to your company’s pre-use form and the unit manual. Entries are saved on this device; signatures stay in memory until the page closes.')}</Note>
    </div>
  )
}
