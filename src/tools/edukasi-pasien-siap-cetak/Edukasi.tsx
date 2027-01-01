import { useState } from 'react'
import { Printer } from 'lucide-react'
import { Field, Note, inputCls } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { escapeHtml, printHtml } from '@/lib/ledger'
import { useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'
import { TOPICS, type Topic } from './topics'

// One-page patient leaflets: pick a topic, add the clinic's name, the
// patient's name and the doctor's own advice (diet, medicine times, next
// visit), choose normal or large print, then print. Leaflet text is our
// own plain-language summary of standard advice.

interface S { clinic: string; sub: string; big: boolean }

export default function Edukasi() {
  const t = useT()
  const [s, setS] = useSaved<S>('edukasi-pasien-siap-cetak', () => ({ clinic: 'Klinik Pratama Sehat Sentosa', sub: 'Jl. Merdeka No. 10 · Telp. 0274-123456', big: false }))
  const [id, setId] = useState('diabetes')
  const [patient, setPatient] = useState('')
  const [extra, setExtra] = useState('')
  const [next, setNext] = useState('')
  const topic = TOPICS.find((x) => x.id === id)!
  const list = (xs: [string, string][]) => xs.map((x) => t(...x))

  const html = (tp: Topic) => {
    const e = escapeHtml
    const fs = s.big ? 15 : 12
    const ul = (xs: string[], mark: string, color: string) => `<ul style="list-style:none;padding:0;margin:4px 0 10px">${xs.map((x) => `<li style="margin:3px 0;padding-left:1.4em;text-indent:-1.4em"><b style="color:${color}">${mark}</b> ${e(x)}</li>`).join('')}</ul>`
    const h2 = (bg: string, txt: string) => `<h2 style="font-size:${fs + 2}px;margin:10px 0 2px;padding:3px 8px;border-radius:4px;background:${bg}">${e(txt)}</h2>`
    return `<div style="font-size:${fs}px;line-height:1.45;color:#111"><div style="display:flex;justify-content:space-between;align-items:flex-end;border-bottom:3px solid #0f766e;padding-bottom:6px"><div><div style="font-size:${fs + 4}px;font-weight:700">${e(s.clinic)}</div><div style="color:#555;font-size:${fs - 2}px">${e(s.sub)}</div></div><div style="color:#0f766e;font-weight:700;font-size:${fs - 1}px">${e(t('EDUKASI PASIEN', 'PATIENT INFORMATION'))}</div></div><h1 style="font-size:${fs + 10}px;margin:10px 0 4px">${e(t(...tp.title))}</h1>${patient ? `<p style="margin:0 0 6px">${e(t('Untuk', 'For'))}: <b>${e(patient)}</b></p>` : ''}<p>${e(t(...tp.what))}</p>${h2('#dcfce7', t('Yang perlu dilakukan', 'What to do'))}${ul(list(tp.do), '✓', '#15803d')}${h2('#fef3c7', t('Yang perlu dihindari', 'What to avoid'))}${ul(list(tp.avoid), '✗', '#b45309')}${h2('#fee2e2', t('Segera ke dokter / IGD bila', 'See a doctor / go to the ER at once if'))}${ul(list(tp.danger), '!', '#b91c1c')}${h2('#e0f2fe', t('Kontrol', 'Follow-up'))}<p>${e(t(...tp.control))}</p>${extra.trim() ? `<div style="border:1.5px solid #0f766e;border-radius:6px;padding:8px 10px;margin-top:10px"><b>${e(t('Pesan dokter untuk Anda', 'Your doctor’s advice'))}:</b><br>${e(extra).replace(/\n/g, '<br>')}</div>` : ''}${next ? `<p style="margin-top:10px"><b>${e(t('Jadwal kontrol berikutnya', 'Next visit'))}:</b> ${e(next)}</p>` : ''}<p style="margin-top:14px;font-size:${fs - 3}px;color:#666">${e(t('Lembar ini informasi umum dan tidak menggantikan nasihat dokter yang merawat Anda.', 'This leaflet is general information and does not replace advice from your own doctor.'))}</p></div>`
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-1.5">{TOPICS.map((x) => <button key={x.id} type="button" onClick={() => setId(x.id)} className={`rounded-lg border px-3 py-1.5 text-sm ${id === x.id ? 'border-transparent bg-brand-fill text-brand-ink' : ''}`}>{t(...x.title).split(' (')[0].split(':')[0]}</button>)}</div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label={t('Nama klinik / faskes', 'Clinic name')} numeric={false} value={s.clinic} onChange={(v) => setS({ ...s, clinic: v })} />
        <Field label={t('Alamat & telepon', 'Address & phone')} numeric={false} value={s.sub} onChange={(v) => setS({ ...s, sub: v })} />
        <Field label={t('Nama pasien (opsional)', 'Patient name (optional)')} numeric={false} value={patient} onChange={setPatient} />
        <Field label={t('Jadwal kontrol berikutnya (opsional)', 'Next visit (optional)')} numeric={false} value={next} onChange={setNext} placeholder={t('mis. Senin, 12 Januari 2027', 'e.g. Monday, 12 January 2027')} />
      </div>
      <label className="block space-y-1 text-sm"><span>{t('Pesan dokter (diet, jam minum obat, target, dll.)', 'Doctor’s advice (diet, medicine times, targets…)')}</span><textarea rows={3} className={`${inputCls} h-auto py-2`} value={extra} onChange={(e) => setExtra(e.target.value)} /></label>
      <div className="flex flex-wrap items-end gap-3">
        <Segmented label={t('Ukuran huruf', 'Text size')} value={s.big ? 'big' : 'normal'} options={[{ value: 'normal', label: t('normal', 'normal') }, { value: 'big', label: t('besar (lansia)', 'large (older readers)') }]} onChange={(v) => setS({ ...s, big: v === 'big' })} />
        <button type="button" onClick={() => printHtml(t(...topic.title), `<style>@page{margin:12mm}.foot{display:none}</style>${html(topic)}`)} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Printer className="size-4" />{t('Cetak lembar', 'Print leaflet')}</button>
      </div>
      <div className="overflow-hidden rounded-xl border bg-white p-6 text-black shadow-sm" dangerouslySetInnerHTML={{ __html: html(topic) }} />
      <Note>{t(`${TOPICS.length} topik, ditulis ulang dengan bahasa sederhana dari anjuran umum Kemenkes dan WHO. Periksa isinya sesuai kebijakan fasilitasmu; tambahan pesan dokter dicetak di kotak tersendiri. Nama pasien dan pesan tidak disimpan.`, `${TOPICS.length} topics, in plain language from standard Ministry of Health and WHO advice. Check the content against your facility's policy; the doctor's advice prints in its own box. Patient name and advice are not saved.`)}</Note>
    </div>
  )
}
