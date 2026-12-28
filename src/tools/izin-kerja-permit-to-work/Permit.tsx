import { Printer } from 'lucide-react'
import { Field, Note, inputCls } from '@/components/tool/Form'
import { escapeHtml, printHtml, todayIso } from '@/lib/ledger'
import { useSaved } from '@/lib/use-saved'
import { useLang, useT } from '@/lib/i18n'

// Permit to work: type of high-risk work (hot work, height, confined
// space, electrical isolation, excavation, lifting), job details, validity,
// workers, the precaution checklist for that type, gas test readings where
// they apply, PPE and four signature blocks → an A4 form to print or save
// as PDF. Checklist items are our own wording of common practice.

type Kind = 'panas' | 'tinggi' | 'terbatas' | 'listrik' | 'galian' | 'angkat'
const KIND: Record<Kind, { name: [string, string]; gas: boolean; checks: [string, string][] }> = {
  panas: { name: ['Kerja panas (las, gerinda, potong)', 'Hot work (welding, grinding, cutting)'], gas: true, checks: [
    ['Bahan mudah terbakar dalam radius 11 m sudah dipindah atau ditutup selimut api', 'Combustibles within 11 m removed or covered with fire blankets'],
    ['APAR siap di lokasi dan petugas jaga api (fire watch) ditunjuk', 'Extinguisher on site and a fire watch assigned'],
    ['Uji gas mudah terbakar dilakukan sebelum mulai', 'Flammable gas test done before starting'],
    ['Saluran pembuangan dan lubang lantai ditutup', 'Drains and floor openings covered'],
    ['Peralatan las dan selang diperiksa, tidak bocor', 'Welding set and hoses inspected, no leaks'],
    ['Fire watch tetap 30 menit setelah pekerjaan selesai', 'Fire watch stays 30 min after the work ends'],
  ] },
  tinggi: { name: ['Bekerja di ketinggian', 'Work at height'], gas: false, checks: [
    ['Perancah/tangga diperiksa dan diberi tanda layak pakai', 'Scaffold/ladder inspected and tagged safe'],
    ['Full body harness dengan dua lanyard dan titik tambat kuat', 'Full body harness, double lanyard, strong anchor'],
    ['Area bawah dibatasi dan diberi rambu', 'Area below barricaded and signed'],
    ['Alat kerja diikat agar tidak jatuh', 'Tools tethered against dropping'],
    ['Cuaca aman (tidak hujan deras, angin kencang, petir)', 'Weather safe (no heavy rain, strong wind, lightning)'],
    ['Rencana penyelamatan bila pekerja tergantung sudah disiapkan', 'Rescue plan for a suspended worker in place'],
  ] },
  terbatas: { name: ['Masuk ruang terbatas', 'Confined space entry'], gas: true, checks: [
    ['Ruang diisolasi: pipa diblind, pompa/mixer dikunci (LOTO)', 'Space isolated: lines blinded, pumps/mixers locked out'],
    ['Ruang sudah dibersihkan dan diberi ventilasi paksa', 'Space cleaned and force-ventilated'],
    ['Uji gas dilakukan dan dipantau terus selama di dalam', 'Gas tested and monitored continuously inside'],
    ['Petugas jaga (attendant) di luar, tidak ikut masuk', 'Attendant stationed outside, not entering'],
    ['Alat penyelamat (tripod, winch, harness) siap', 'Rescue gear (tripod, winch, harness) ready'],
    ['Komunikasi dan daftar keluar-masuk pekerja disiapkan', 'Communication and entry/exit log in place'],
  ] },
  listrik: { name: ['Pekerjaan listrik / isolasi energi (LOTO)', 'Electrical / energy isolation (LOTO)'], gas: false, checks: [
    ['Sumber energi diidentifikasi dan diputus', 'Energy sources identified and isolated'],
    ['Gembok dan tag pribadi dipasang di setiap titik isolasi', 'Personal lock and tag on every isolation point'],
    ['Diuji tidak bertegangan (test before touch)', 'Verified dead (test before touch)'],
    ['Pentanahan sementara dipasang bila perlu', 'Temporary earthing applied where needed'],
    ['Pekerja berkompeten / memiliki lisensi K3 listrik', 'Workers competent / hold an electrical licence'],
    ['Alat dan APD berisolasi sesuai tegangan', 'Insulated tools and PPE rated for the voltage'],
  ] },
  galian: { name: ['Penggalian', 'Excavation'], gas: true, checks: [
    ['Utilitas bawah tanah (kabel, pipa) sudah dicek gambar dan dideteksi', 'Underground services checked on drawings and detected'],
    ['Dinding galian > 1,5 m diberi turap atau dilandaikan', 'Walls deeper than 1.5 m shored or sloped'],
    ['Tanah galian ditaruh minimal 1 m dari tepi', 'Spoil kept at least 1 m from the edge'],
    ['Tangga keluar tiap 7,5 m dan pagar pengaman di tepi', 'Exit ladder every 7.5 m and edge barrier'],
    ['Alat berat dengan pengawas (banksman)', 'Plant with a banksman'],
  ] },
  angkat: { name: ['Pengangkatan (crane, hoist)', 'Lifting (crane, hoist)'], gas: false, checks: [
    ['Rencana angkat dan berat beban dihitung, < 75% kapasitas', 'Lift plan made, load below 75% of capacity'],
    ['Crane memiliki SIA/SILO, operator memiliki SIO', 'Crane certified, operator licensed'],
    ['Sling, shackle, hook diperiksa dan bertanda', 'Slings, shackles, hooks inspected and tagged'],
    ['Area angkat dibatasi, tidak ada orang di bawah beban', 'Lift zone barricaded, nobody under the load'],
    ['Rigger dan signalman ditunjuk, tali kendali (tag line) dipakai', 'Rigger and signaller assigned, tag lines used'],
    ['Angin di bawah batas pabrikan crane', 'Wind below the crane maker’s limit'],
  ] },
}
const PPE: [string, string][] = [['Helm', 'Helmet'], ['Kacamata', 'Glasses'], ['Face shield / kedok las', 'Face shield / welding mask'], ['Pelindung telinga', 'Hearing protection'], ['Masker / respirator', 'Mask / respirator'], ['SCBA', 'SCBA'], ['Sarung tangan', 'Gloves'], ['Sepatu safety', 'Safety shoes'], ['Full body harness', 'Full body harness'], ['Rompi', 'Vest'], ['Apron kulit', 'Leather apron'], ['Baju tahan api', 'Flame-resistant clothing']]

interface S { kind: Kind; no: string; company: string; loc: string; desc: string; contractor: string; date: string; from: string; to: string; workers: string; checks: Record<string, boolean>; ppe: Record<string, boolean>; o2: string; lel: string; h2s: string; co: string; extra: string; signers: string }

export default function Permit() {
  const t = useT()
  const en = useLang() === 'en'
  const [s, setS] = useSaved<S>('izin-kerja-permit-to-work', () => ({ kind: 'panas', no: 'PTW-001', company: 'PT Maju Selamat', loc: '', desc: '', contractor: '', date: todayIso(), from: '08:00', to: '17:00', workers: '', checks: {}, ppe: {}, o2: '', lel: '', h2s: '', co: '', extra: '', signers: 'Pemohon / pelaksana\nPengawas area\nPetugas K3\nPenerbit izin' }))
  const set = (k: keyof S) => (v: string) => setS({ ...s, [k]: v })
  const K = KIND[s.kind]
  const gas: [keyof S, string, string, (v: number) => boolean][] = [['o2', 'O₂ (%)', '19,5–23,5', (v) => v >= 19.5 && v <= 23.5], ['lel', 'LEL (%)', '< 10', (v) => v < 10], ['h2s', 'H₂S (ppm)', '< 1', (v) => v < 1], ['co', 'CO (ppm)', '< 25', (v) => v < 25]]
  const num = (x: string) => parseFloat(x.replace(',', '.'))
  const done = K.checks.filter((_, i) => s.checks[`${s.kind}${i}`]).length

  const print = () => {
    const e = escapeHtml
    const box = (on: boolean) => `<span style="display:inline-block;width:12px;height:12px;border:1px solid #000;text-align:center;line-height:11px;font-size:11px;margin-right:6px">${on ? '✓' : ''}</span>`
    const d = new Date(`${s.date}T12:00`).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
    const signers = s.signers.split('\n').map((x) => x.trim()).filter(Boolean)
    printHtml(`Izin Kerja ${s.no}`, `<div style="display:flex;justify-content:space-between;border-bottom:2px solid #000;padding-bottom:6px"><div><b style="font-size:15px">${e(s.company)}</b><br>IZIN KERJA (PERMIT TO WORK)</div><div style="text-align:right"><b>No. ${e(s.no)}</b><br>${e(K.name[0])}</div></div>
      <table><tr><td style="width:28%">Lokasi</td><td>${e(s.loc)}</td></tr><tr><td>Uraian pekerjaan</td><td>${e(s.desc)}</td></tr><tr><td>Pelaksana / kontraktor</td><td>${e(s.contractor)}</td></tr><tr><td>Berlaku</td><td>${d}, pukul ${e(s.from)} s.d. ${e(s.to)}</td></tr><tr><td>Pekerja</td><td>${e(s.workers).replace(/\n/g, ', ')}</td></tr></table>
      <h2>Pemeriksaan sebelum mulai</h2><table>${K.checks.map(([id], i) => `<tr><td>${box(!!s.checks[`${s.kind}${i}`])}${e(id)}</td></tr>`).join('')}${s.extra ? s.extra.split('\n').filter(Boolean).map((x) => `<tr><td>${box(false)}${e(x)}</td></tr>`).join('') : ''}</table>
      ${K.gas ? `<h2>Uji gas</h2><table><tr><th>Parameter</th><th>Batas</th><th>Hasil</th><th>Jam / paraf</th></tr>${gas.map(([k, l, lim]) => `<tr><td>${l}</td><td>${lim}</td><td>${e(String(s[k]))}</td><td></td></tr>`).join('')}</table>` : ''}
      <h2>APD wajib</h2><p style="color:#000">${PPE.map(([id], i) => `${box(!!s.ppe[i])}${e(id)}`).join(' &nbsp; ')}</p>
      <h2>Persetujuan</h2><table style="border:1px solid #999"><tr>${signers.map((x) => `<td style="border:1px solid #999;width:${100 / signers.length}%;vertical-align:top;height:90px">${e(x)}<br><br><br><br>Nama:<br>Jam:</td>`).join('')}</tr></table>
      <h2>Penutupan izin</h2><table style="border:1px solid #999"><tr><td style="border:1px solid #999;height:60px;vertical-align:top">Pekerjaan selesai, area bersih dan aman. Jam: ........ &nbsp; Paraf pelaksana: ............ &nbsp; Paraf penerbit: ............</td></tr></table>`)
  }

  return (
    <div className="space-y-5">
      <label className="block space-y-1 text-sm"><span>{t('Jenis pekerjaan', 'Work type')}</span>
        <select className="h-10 w-full rounded-lg border bg-background px-2 sm:w-96" value={s.kind} onChange={(e) => setS({ ...s, kind: e.target.value as Kind })}>
          {Object.entries(KIND).map(([k, v]) => <option key={k} value={k}>{en ? v.name[1] : v.name[0]}</option>)}
        </select>
      </label>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('Nomor izin', 'Permit no.')} numeric={false} value={s.no} onChange={set('no')} />
        <Field label={t('Perusahaan', 'Company')} numeric={false} value={s.company} onChange={set('company')} />
        <Field label={t('Lokasi', 'Location')} numeric={false} value={s.loc} onChange={set('loc')} />
        <Field label={t('Pelaksana / kontraktor', 'Contractor')} numeric={false} value={s.contractor} onChange={set('contractor')} />
        <Field label={t('Tanggal', 'Date')} type="date" numeric={false} value={s.date} onChange={(v) => setS({ ...s, date: v || todayIso() })} />
        <Field label={t('Mulai', 'From')} type="time" numeric={false} value={s.from} onChange={set('from')} />
        <Field label={t('Sampai', 'To')} type="time" numeric={false} value={s.to} onChange={set('to')} />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block space-y-1 text-sm"><span>{t('Uraian pekerjaan', 'Job description')}</span><textarea className={`${inputCls} min-h-20`} value={s.desc} onChange={(e) => setS({ ...s, desc: e.target.value })} /></label>
        <label className="block space-y-1 text-sm"><span>{t('Nama pekerja (satu per baris)', 'Workers (one per line)')}</span><textarea className={`${inputCls} min-h-20`} value={s.workers} onChange={(e) => setS({ ...s, workers: e.target.value })} /></label>
      </div>
      <div className="space-y-2 rounded-lg border p-3">
        <p className="text-sm font-medium">{t(`Pemeriksaan (${done}/${K.checks.length})`, `Checks (${done}/${K.checks.length})`)}</p>
        {K.checks.map(([id, enT], i) => (
          <label key={i} className="flex items-start gap-2 text-sm"><input type="checkbox" className="mt-1" checked={!!s.checks[`${s.kind}${i}`]} onChange={(e) => setS({ ...s, checks: { ...s.checks, [`${s.kind}${i}`]: e.target.checked } })} />{en ? enT : id}</label>
        ))}
        <label className="block space-y-1 pt-1 text-sm"><span className="text-muted-foreground">{t('Pemeriksaan tambahan (satu per baris)', 'Extra checks (one per line)')}</span><textarea className={`${inputCls} min-h-12`} value={s.extra} onChange={(e) => setS({ ...s, extra: e.target.value })} /></label>
      </div>
      {K.gas && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {gas.map(([k, l, lim, ok]) => { const v = String(s[k]); const bad = v !== '' && !ok(num(v)); return <Field key={k} label={`${l} · ${t('batas', 'limit')} ${lim}`} value={v} onChange={set(k)} hint={v === '' ? undefined : bad ? t('TIDAK AMAN', 'NOT SAFE') : t('aman', 'safe')} /> })}
        </div>
      )}
      <div className="space-y-2">
        <p className="text-sm font-medium">{t('APD wajib', 'Required PPE')}</p>
        <div className="flex flex-wrap gap-2">{PPE.map(([id, enT], i) => <label key={i} className={`flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-sm ${s.ppe[i] ? 'border-brand-2 text-brand-2' : ''}`}><input type="checkbox" className="sr-only" checked={!!s.ppe[i]} onChange={(e) => setS({ ...s, ppe: { ...s.ppe, [i]: e.target.checked } })} />{en ? enT : id}</label>)}</div>
      </div>
      <label className="block space-y-1 text-sm"><span>{t('Kolom tanda tangan (satu per baris)', 'Signature blocks (one per line)')}</span><textarea className={`${inputCls} min-h-20`} value={s.signers} onChange={(e) => setS({ ...s, signers: e.target.value })} /></label>
      <button type="button" onClick={print} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Printer className="size-4" />{t('Cetak / simpan PDF', 'Print / save PDF')}</button>
      <Note>{t('Formulir dicetak dalam bahasa Indonesia. Daftar periksa adalah praktik umum dan bukan pengganti prosedur izin kerja perusahaan Anda; tambahkan butir khusus di kolom tambahan. Batas uji gas yang dipakai: O₂ 19,5–23,5%, LEL < 10%, H₂S < 1 ppm, CO < 25 ppm.', 'The form prints in Indonesian. The checklist is common practice, not a substitute for your company’s permit procedure; add site-specific items in the extra box. Gas limits used: O₂ 19.5–23.5%, LEL < 10%, H₂S < 1 ppm, CO < 25 ppm.')}</Note>
    </div>
  )
}
