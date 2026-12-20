import { useState } from 'react'
import { Search } from 'lucide-react'
import { CopyButton } from '@/components/tool/CopyButton'
import { Note, inputCls } from '@/components/tool/Form'
import { MedDisclaimer } from '@/components/tool/MedDisclaimer'
import { useLang, useT } from '@/lib/i18n'
import { CODES, search } from './codes'

export default function Icd10() {
  const t = useT()
  const lang = useLang()
  const [q, setQ] = useState('')
  const [picked, setPicked] = useState<string[]>([])
  const hits = search(q)
  const toggle = (code: string) => setPicked((p) => (p.includes(code) ? p.filter((x) => x !== code) : [...p, code]))
  const pickedText = picked.map((c) => {
    const row = CODES.find((x) => x[0] === c)!
    return `${row[0]} ${lang === 'en' ? row[2] : row[1]}`
  }).join('\n')

  return (
    <div className="space-y-4">
      <label className="relative block">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <input autoFocus className={`${inputCls} pl-9`} value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('Ketik diagnosa atau kode: ispa, darah tinggi, J06…', 'Type a diagnosis or code: cold, hypertension, J06…')} aria-label={t('Cari', 'Search')} />
      </label>
      {picked.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border bg-muted/40 p-3">
          <span className="text-xs text-muted-foreground">{t('Dipilih', 'Picked')}:</span>
          {picked.map((c) => <button key={c} type="button" onClick={() => toggle(c)} className="rounded-md bg-brand-fill px-2 py-0.5 font-mono text-xs text-brand-ink">{c} ×</button>)}
          <span className="ml-auto"><CopyButton text={pickedText} label={t('Salin semua', 'Copy all')} /></span>
        </div>
      )}
      <ul className="divide-y rounded-xl border">
        {hits.map((c) => (
          <li key={c[0]} className="flex items-center gap-3 p-3">
            <button type="button" onClick={() => toggle(c[0])} className={`w-20 shrink-0 rounded-md border px-2 py-1 text-center font-mono text-sm font-semibold ${picked.includes(c[0]) ? 'bg-brand-fill text-brand-ink' : ''}`}>{c[0]}</button>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium">{lang === 'en' ? c[2] : c[1]}</p>
              <p className="text-xs text-muted-foreground">{lang === 'en' ? c[1] : c[2]}</p>
            </div>
            <CopyButton text={`${c[0]} ${lang === 'en' ? c[2] : c[1]}`} label={t('Salin', 'Copy')} />
          </li>
        ))}
        {!hits.length && <li className="p-4 text-center text-sm text-muted-foreground">{t('Tidak ada di daftar ini. Cari di klasifikasi ICD-10 lengkap.', 'Not in this list. Look it up in the full ICD-10 classification.')}</li>}
      </ul>
      <Note>{t(`${CODES.length} kode yang paling sering dipakai di puskesmas dan klinik, dengan uraian singkat. Ketuk kode untuk memilih beberapa sekaligus lalu salin.`, `${CODES.length} codes used most in primary care and clinics, with short descriptions. Tap codes to pick several, then copy.`)}</Note>
      <MedDisclaimer source={t('Kategori ICD-10 WHO (versi 2019). Uraian ditulis ringkas, bukan teks resmi; untuk klaim dan pelaporan, pastikan dengan buku ICD-10 dan aturan koding yang berlaku.', 'WHO ICD-10 categories (2019 version). Descriptions are short paraphrases, not the official text; for claims and reporting, check the full ICD-10 and coding rules.')} />
    </div>
  )
}
