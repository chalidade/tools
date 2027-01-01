import { useState } from 'react'
import { FileDown, Printer } from 'lucide-react'
import { Field, Note, inputCls, num } from '@/components/tool/Form'
import { downloadBlob } from '@/lib/download'
import { tr, useT } from '@/lib/i18n'
import { docxBlob, printBlocks, type Block } from '@/lib/simple-doc'
import { useSaved } from '@/lib/use-saved'
import { LETTERS, hash, makePackage, parseBank, type Question } from './bank'

const SAMPLE_ID = `1. Ibu kota provinsi Jawa Timur adalah ...
A. Semarang
*B. Surabaya
C. Malang
D. Madiun
2. Hasil dari 12 × 8 adalah ...
A. 86
B. 94
*C. 96
D. 106
3. Planet terdekat dari Matahari adalah ...
*A. Merkurius
B. Venus
C. Mars
D. Bumi
4. Sebutkan tiga contoh hewan herbivora!`
const SAMPLE_EN = `1. The capital of Australia is ...
A. Sydney
*B. Canberra
C. Melbourne
D. Perth
2. 12 × 8 equals ...
A. 86
B. 94
*C. 96
D. 106
3. The planet closest to the Sun is ...
*A. Mercury
B. Venus
C. Mars
D. Earth
4. Name three herbivores.`

interface State {
  bank: string
  school: string
  subject: string
  count: string
  shuffleQ: boolean
  shuffleO: boolean
  seed: number
}

export default function PaketSoal() {
  const t = useT()
  const [s, setS] = useSaved<State>('pembuat-soal-dan-paket-acak', () => ({ bank: tr(SAMPLE_ID, SAMPLE_EN), school: '', subject: tr('Penilaian Harian', 'Weekly test'), count: '3', shuffleQ: true, shuffleO: true, seed: 1 }))
  const [busy, setBusy] = useState(false)
  const bank = parseBank(s.bank)
  const n = Math.min(10, Math.max(1, Math.floor(num(s.count)) || 1))
  const packs = Array.from({ length: n }, (_, i) => makePackage(bank, hash(s.bank) + s.seed * 7919 + i * 104729, s.shuffleQ, s.shuffleO))
  const name = (i: number) => String.fromCharCode(65 + i)
  const mc = bank.filter((q) => q.options.length)
  const noKey = mc.filter((q) => q.answer < 0).length

  const blocks = (): Block[] => {
    const out: Block[] = []
    packs.forEach((p, i) => {
      if (i) out.push({ kind: 'break' })
      out.push({ kind: 'title', text: `${s.subject || t('Soal', 'Test')} — ${t('Paket', 'Version')} ${name(i)}` })
      if (s.school) out.push({ kind: 'p', text: s.school })
      out.push({ kind: 'p', text: `${t('Nama', 'Name')}: ______________________   ${t('Kelas', 'Class')}: ________   ${t('No.', 'No.')}: _____` })
      p.forEach((q, j) => {
        out.push({ kind: 'p', text: `${j + 1}. ${q.text}` })
        if (q.options.length) out.push({ kind: 'p', text: q.options.map((o, k) => `   ${LETTERS[k]}. ${o}`).join('\n') })
        else out.push({ kind: 'p', text: '\n\n' })
      })
    })
    out.push({ kind: 'break' }, { kind: 'title', text: t('Kunci jawaban', 'Answer key') })
    const max = Math.max(...packs.map((p) => p.length))
    out.push({
      kind: 'table',
      header: true,
      rows: [[t('No', 'No'), ...packs.map((_, i) => `${t('Paket', 'Ver.')} ${name(i)}`)], ...Array.from({ length: max }, (_, j) => [String(j + 1), ...packs.map((p) => key(p[j]))])],
    })
    return out
  }
  const key = (q?: Question) => (!q ? '' : q.options.length ? (q.answer >= 0 ? LETTERS[q.answer] : '?') : t('esai', 'essay'))

  return (
    <div className="space-y-5">
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-3">
          <label className="block space-y-1 text-xs font-medium text-muted-foreground">
            {t('Bank soal', 'Question bank')}
            <textarea value={s.bank} onChange={(e) => setS({ ...s, bank: e.target.value })} rows={16} className={inputCls + ' font-mono text-sm'} />
            <span className="block text-[11px] font-normal">{t('Format: "1. soal", lalu "A. pilihan"; tandai jawaban benar dengan * di depan atau belakang. Soal tanpa pilihan = esai.', 'Format: "1. question", then "A. option"; mark the right answer with * before or after. No options = essay.')}</span>
          </label>
          <div className="grid grid-cols-2 gap-3">
            <Field numeric={false} label={t('Judul ujian', 'Test title')} value={s.subject} onChange={(v) => setS({ ...s, subject: v })} />
            <Field numeric={false} label={t('Sekolah / kelas', 'School / class')} value={s.school} onChange={(v) => setS({ ...s, school: v })} />
            <Field label={t('Jumlah paket', 'Versions')} value={s.count} onChange={(v) => setS({ ...s, count: v })} />
            <button type="button" onClick={() => setS({ ...s, seed: s.seed + 1 })} className="self-end rounded-xl border px-3 py-2 text-sm hover:bg-muted">
              {t('Acak ulang', 'Reshuffle')}
            </button>
          </div>
          <div className="flex flex-wrap gap-4 text-sm">
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={s.shuffleQ} onChange={(e) => setS({ ...s, shuffleQ: e.target.checked })} className="size-4" />
              {t('Acak urutan soal', 'Shuffle questions')}
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={s.shuffleO} onChange={(e) => setS({ ...s, shuffleO: e.target.checked })} className="size-4" />
              {t('Acak pilihan jawaban', 'Shuffle options')}
            </label>
          </div>
          <p className="text-sm">
            {bank.length} {t('soal', 'questions')} ({mc.length} {t('pilihan ganda', 'multiple choice')}, {bank.length - mc.length} {t('esai', 'essay')})
            {noKey > 0 && <span className="text-red-600 dark:text-red-400"> · {t(`${noKey} soal belum ada kunci (*)`, `${noKey} without a key (*)`)}</span>}
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={busy || !bank.length}
              onClick={async () => {
                setBusy(true)
                try {
                  downloadBlob(await docxBlob(blocks()), `${t('paket-soal', 'test-versions')}-${n}.docx`)
                } finally {
                  setBusy(false)
                }
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50"
            >
              <FileDown className="size-4" /> Word (DOCX)
            </button>
            <button type="button" disabled={!bank.length} onClick={() => printBlocks(s.subject, blocks())} className="inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-medium hover:bg-muted disabled:opacity-50">
              <Printer className="size-4" /> {t('Cetak / PDF', 'Print / PDF')}
            </button>
          </div>
        </div>
        <div className="space-y-3">
          <h3 className="font-semibold">{t('Kunci jawaban', 'Answer key')}</h3>
          <div className="overflow-x-auto">
            <table className="text-sm tabular-nums">
              <thead className="text-xs text-muted-foreground">
                <tr>
                  <th className="px-2 py-1 text-left font-medium">No</th>
                  {packs.map((_, i) => (
                    <th key={i} className="px-2 py-1 font-medium">
                      {name(i)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {packs[0]?.map((_, j) => (
                  <tr key={j} className="border-t">
                    <td className="px-2 py-1">{j + 1}</td>
                    {packs.map((p, i) => (
                      <td key={i} className="px-2 py-1 text-center font-semibold">
                        {key(p[j])}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {packs[0] && (
            <details className="rounded-xl border p-3 text-sm">
              <summary className="cursor-pointer text-muted-foreground">{t('Pratinjau paket A', 'Preview version A')}</summary>
              <ol className="mt-2 list-decimal space-y-2 pl-5">
                {packs[0].map((q, j) => (
                  <li key={j}>
                    <p className="whitespace-pre-line">{q.text}</p>
                    {q.options.map((o, k) => (
                      <p key={k} className={k === q.answer ? 'font-semibold' : ''}>
                        {LETTERS[k]}. {o}
                      </p>
                    ))}
                  </li>
                ))}
              </ol>
            </details>
          )}
        </div>
      </div>
      <Note>{t('Pilihan seperti "Semua benar" tetap di posisi terakhir, dan soal dengan pilihan "A dan B benar" tidak diacak pilihannya. Pengacakan memakai benih tetap, jadi paket yang sama bisa dibuat ulang selama bank soal tidak berubah; tekan "Acak ulang" untuk susunan lain. Tersimpan di perangkat ini.', 'Options such as "All of the above" stay last, and a question with "A and B are correct" keeps its option order. Shuffling is seeded, so the same versions come back while the bank is unchanged; press Reshuffle for a new set. Saved on this device.')}</Note>
    </div>
  )
}
