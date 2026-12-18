import { Printer } from 'lucide-react'
import { Field, Note, inputCls } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { escapeHtml, todayIso } from '@/lib/ledger'
import { useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'

type Kind = 'sehat' | 'sakit'
interface State {
  kind: Kind
  clinic: string
  address: string
  phone: string
  doctor: string
  sip: string
  number: string
  city: string
  date: string
  name: string
  birth: string
  sex: 'L' | 'P'
  job: string
  patientAddress: string
  height: string
  weight: string
  bp: string
  pulse: string
  colour: 'normal' | 'parsial' | 'total' | ''
  blood: string
  purpose: string
  days: string
  from: string
  diagnosis: string
}

const blank = (): State => ({
  kind: 'sehat',
  clinic: 'Klinik Pratama Sehat Sentosa',
  address: 'Jl. Merdeka No. 10, Bandung',
  phone: '(022) 123456',
  doctor: 'dr. Nama Dokter',
  sip: '',
  number: '001/SKS/XII/2026',
  city: 'Bandung',
  date: todayIso(),
  name: '',
  birth: '',
  sex: 'L',
  job: '',
  patientAddress: '',
  height: '',
  weight: '',
  bp: '',
  pulse: '',
  colour: 'normal',
  blood: '',
  purpose: 'melamar pekerjaan',
  days: '2',
  from: todayIso(),
  diagnosis: '',
})

const longDate = (iso: string) => (iso ? new Date(`${iso}T12:00:00`).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : '...................')
const addDays = (iso: string, n: number) => {
  const d = new Date(`${iso}T12:00:00`)
  d.setDate(d.getDate() + n)
  return d.toISOString().slice(0, 10)
}

// The letter itself is in Indonesian: that is what clinics, schools and
// employers here expect, whatever the interface language.
export function letterHtml(s: State) {
  const e = (x: string) => escapeHtml(x || '')
  const row = (k: string, v: string) => `<tr><td style="width:170px;border:0;padding:2px 0">${k}</td><td style="border:0;padding:2px 4px">:</td><td style="border:0;padding:2px 0">${v || '...................................'}</td></tr>`
  const n = Math.max(1, Number(s.days) || 1)
  const body =
    s.kind === 'sehat'
      ? `<p>Yang bertanda tangan di bawah ini, dokter pada ${e(s.clinic)}, menerangkan bahwa:</p>
<table>${row('Nama', e(s.name))}${row('Tempat/tanggal lahir', e(s.birth))}${row('Jenis kelamin', s.sex === 'L' ? 'Laki-laki' : 'Perempuan')}${row('Pekerjaan', e(s.job))}${row('Alamat', e(s.patientAddress))}</table>
<p>telah kami periksa dengan hasil:</p>
<table>${row('Tinggi / berat badan', `${e(s.height) || '....'} cm / ${e(s.weight) || '....'} kg`)}${row('Tekanan darah', `${e(s.bp) || '....'} mmHg`)}${row('Nadi', `${e(s.pulse) || '....'} ×/menit`)}${s.colour ? row('Tes buta warna', s.colour === 'normal' ? 'Normal (tidak buta warna)' : s.colour === 'parsial' ? 'Buta warna parsial' : 'Buta warna total') : ''}${s.blood ? row('Golongan darah', e(s.blood)) : ''}</table>
<p>dan dinyatakan dalam keadaan <b>SEHAT</b>. Surat keterangan ini dibuat untuk keperluan <b>${e(s.purpose)}</b> dan dapat dipergunakan sebagaimana mestinya.</p>`
      : `<p>Yang bertanda tangan di bawah ini, dokter pada ${e(s.clinic)}, menerangkan bahwa:</p>
<table>${row('Nama', e(s.name))}${row('Tempat/tanggal lahir', e(s.birth))}${row('Jenis kelamin', s.sex === 'L' ? 'Laki-laki' : 'Perempuan')}${row('Pekerjaan', e(s.job))}${row('Alamat', e(s.patientAddress))}</table>
<p>berdasarkan hasil pemeriksaan perlu beristirahat karena sakit selama <b>${n} (${terbilang(n)}) hari</b>, terhitung mulai tanggal <b>${longDate(s.from)}</b> sampai dengan <b>${longDate(addDays(s.from, n - 1))}</b>.${s.diagnosis ? ` Diagnosis: ${e(s.diagnosis)}.` : ''}</p>
<p>Demikian surat keterangan ini dibuat dengan sebenarnya untuk dipergunakan sebagaimana mestinya.</p>`
  return `<div style="font:12pt 'Times New Roman',serif;line-height:1.5;color:#000">
<div style="text-align:center;border-bottom:3px double #000;padding-bottom:6px;margin-bottom:14px"><div style="font-size:16pt;font-weight:bold">${e(s.clinic).toUpperCase()}</div><div style="font-size:10pt">${e(s.address)}${s.phone ? ` · Telp. ${e(s.phone)}` : ''}</div></div>
<div style="text-align:center;margin-bottom:12px"><b style="text-decoration:underline;font-size:13pt">SURAT KETERANGAN ${s.kind === 'sehat' ? 'SEHAT' : 'SAKIT'}</b><br>Nomor: ${e(s.number)}</div>
${body}
<div style="margin-top:28px;margin-left:60%">${e(s.city)}, ${longDate(s.date)}<br>Dokter pemeriksa,<br><br><br><br><b><u>${e(s.doctor)}</u></b>${s.sip ? `<br>SIP. ${e(s.sip)}` : ''}</div></div>`
}

function terbilang(n: number): string {
  const w = ['nol', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh', 'sebelas']
  if (n < 12) return w[n]
  if (n < 20) return `${w[n - 10]} belas`
  if (n < 100) return `${w[Math.floor(n / 10)]} puluh${n % 10 ? ` ${w[n % 10]}` : ''}`
  return String(n)
}

function printLetter(html: string, size: 'A4' | 'A5') {
  const frame = document.createElement('iframe')
  frame.style.cssText = 'position:fixed;width:0;height:0;border:0;right:0;bottom:0'
  document.body.appendChild(frame)
  const doc = frame.contentDocument!
  doc.open()
  doc.write(`<!doctype html><html><head><meta charset="utf-8"><title>Surat keterangan</title><style>@page{size:${size};margin:${size === 'A5' ? 12 : 20}mm}body{margin:0}table{border-collapse:collapse}</style></head><body>${html}</body></html>`)
  doc.close()
  window.setTimeout(() => {
    frame.contentWindow!.focus()
    frame.contentWindow!.print()
    window.setTimeout(() => frame.remove(), 60_000)
  }, 200)
}

export default function SuratSehat() {
  const t = useT()
  const [s, setS] = useSaved<State>('surat-keterangan-sehat', blank)
  const set = (p: Partial<State>) => setS({ ...s, ...p })
  const f = (label: string, k: keyof State, numeric = false) => <Field label={label} value={String(s[k])} onChange={(v) => set({ [k]: v } as Partial<State>)} numeric={numeric} />

  return (
    <div className="space-y-5">
      <Segmented label={t('Jenis surat', 'Letter type')} value={s.kind} onChange={(k) => set({ kind: k })} options={[{ value: 'sehat', label: t('Keterangan sehat', 'Health certificate') }, { value: 'sakit', label: t('Keterangan sakit', 'Sick note') }]} />
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="space-y-4">
          <fieldset className="grid gap-3 sm:grid-cols-2">
            <legend className="mb-2 text-sm font-semibold">{t('Klinik & dokter (tersimpan)', 'Clinic & doctor (saved)')}</legend>
            {f(t('Nama klinik', 'Clinic name'), 'clinic')}
            {f(t('Telepon', 'Phone'), 'phone')}
            <div className="sm:col-span-2">{f(t('Alamat klinik', 'Clinic address'), 'address')}</div>
            {f(t('Nama dokter', 'Doctor'), 'doctor')}
            {f('SIP', 'sip')}
            {f(t('Nomor surat', 'Letter number'), 'number')}
            {f(t('Kota', 'City'), 'city')}
          </fieldset>
          <fieldset className="grid gap-3 sm:grid-cols-2">
            <legend className="mb-2 text-sm font-semibold">{t('Pasien', 'Patient')}</legend>
            {f(t('Nama', 'Name'), 'name')}
            {f(t('Tempat, tanggal lahir', 'Place & date of birth'), 'birth')}
            <Segmented label={t('Jenis kelamin', 'Sex')} value={s.sex} onChange={(v) => set({ sex: v })} options={[{ value: 'L', label: t('Laki-laki', 'Male') }, { value: 'P', label: t('Perempuan', 'Female') }]} />
            {f(t('Pekerjaan', 'Occupation'), 'job')}
            <div className="sm:col-span-2">{f(t('Alamat', 'Address'), 'patientAddress')}</div>
          </fieldset>
          {s.kind === 'sehat' ? (
            <fieldset className="grid gap-3 sm:grid-cols-4">
              <legend className="mb-2 text-sm font-semibold">{t('Hasil pemeriksaan', 'Examination')}</legend>
              {f(t('Tinggi (cm)', 'Height (cm)'), 'height', true)}
              {f(t('Berat (kg)', 'Weight (kg)'), 'weight', true)}
              {f(t('Tensi', 'BP'), 'bp')}
              {f(t('Nadi', 'Pulse'), 'pulse', true)}
              <label className="block space-y-1 text-xs font-medium text-muted-foreground sm:col-span-2">
                {t('Buta warna', 'Colour vision')}
                <select className={inputCls} value={s.colour} onChange={(e) => set({ colour: e.target.value as State['colour'] })}>
                  <option value="">{t('(tidak dicantumkan)', '(leave out)')}</option>
                  <option value="normal">{t('Normal', 'Normal')}</option>
                  <option value="parsial">{t('Parsial', 'Partial')}</option>
                  <option value="total">{t('Total', 'Total')}</option>
                </select>
              </label>
              {f(t('Gol. darah', 'Blood type'), 'blood')}
              <div className="sm:col-span-4">{f(t('Keperluan', 'Purpose'), 'purpose')}</div>
            </fieldset>
          ) : (
            <fieldset className="grid gap-3 sm:grid-cols-3">
              <legend className="mb-2 text-sm font-semibold">{t('Istirahat', 'Rest')}</legend>
              {f(t('Lama (hari)', 'Days'), 'days', true)}
              <label className="block space-y-1 text-xs font-medium text-muted-foreground">{t('Mulai', 'From')}<input type="date" className={inputCls} value={s.from} onChange={(e) => set({ from: e.target.value })} /></label>
              {f(t('Diagnosis (opsional)', 'Diagnosis (optional)'), 'diagnosis')}
            </fieldset>
          )}
          <label className="block space-y-1 text-xs font-medium text-muted-foreground">{t('Tanggal surat', 'Letter date')}<input type="date" className={`${inputCls} max-w-48`} value={s.date} onChange={(e) => set({ date: e.target.value })} /></label>
          <div className="flex gap-2">
            <button type="button" onClick={() => printLetter(letterHtml(s), 'A4')} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Printer className="size-4" /> {t('Cetak A4', 'Print A4')}</button>
            <button type="button" onClick={() => printLetter(letterHtml(s), 'A5')} className="inline-flex h-10 items-center gap-2 rounded-lg border px-4 text-sm hover:bg-muted"><Printer className="size-4" /> A5</button>
          </div>
        </div>
        <div className="rounded-xl border bg-white p-6 shadow-sm" dangerouslySetInnerHTML={{ __html: letterHtml(s) }} />
      </div>
      <Note>{t('Surat ditulis dalam bahasa Indonesia. Hanya untuk dokter/klinik yang benar-benar memeriksa pasien; surat keterangan palsu adalah tindak pidana (KUHP Pasal 267–268). Data tidak dikirim ke mana pun.', 'The letter is written in Indonesian. For doctors/clinics that actually examined the patient; a false medical certificate is a criminal offence. Nothing is sent anywhere.')}</Note>
    </div>
  )
}
