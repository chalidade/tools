import { FileSpreadsheet } from 'lucide-react'
import { CopyButton } from '@/components/tool/CopyButton'
import { Field, Note, fmt, inputCls, num } from '@/components/tool/Form'
import { tr, useLang, useT } from '@/lib/i18n'
import { saveXlsx } from '@/lib/ledger'
import { useSaved } from '@/lib/use-saved'
import { describe } from './desc'

interface State {
  tps: string
  scores: string
  kktp: string
  high: string
  prefix: boolean
}

const blank = (): State => ({
  tps: tr('Menentukan ide pokok paragraf\nMenulis teks deskripsi dengan ejaan yang tepat\nMenyampaikan pendapat secara lisan\nMembaca nyaring dengan lafal yang jelas', 'Finding the main idea of a paragraph\nWriting descriptions with correct spelling\nSharing opinions aloud\nReading aloud with clear pronunciation'),
  scores: 'Ahmad\t88\t72\t80\t91\nBunga\t95\t90\t86\t88\nCandra\t70\t65\t78\t74',
  kktp: '75',
  high: '90',
  prefix: true,
})

export default function DeskripsiRapor() {
  const t = useT()
  const lang = useLang()
  const [s, setS] = useSaved<State>('deskripsi-rapor-otomatis', blank)
  const tps = s.tps.split('\n').map((x) => x.trim()).filter(Boolean)
  const students = s.scores
    .split(/\r?\n/)
    .map((l) => l.split(/\t|;/).map((c) => c.trim()))
    .filter((r) => r[0] && r.length > 1 && !/^(nama|name)$/i.test(r[0]))
    .map((r) => ({ name: r[0], scores: r.slice(1).map((c) => (c === '' ? NaN : num(c))) }))
  const o = { kktp: num(s.kktp), high: num(s.high), prefix: s.prefix, lang }
  const rows = students.map((st) => {
    const valid = st.scores.filter((v) => Number.isFinite(v))
    return { ...st, avg: valid.length ? valid.reduce((a, b) => a + b, 0) / valid.length : 0, text: describe(st.name, tps, st.scores, o) }
  })
  const all = rows.map((r) => `${r.name}\t${r.text}`).join('\n')

  return (
    <div className="space-y-5">
      <div className="grid gap-4 lg:grid-cols-2">
        <label className="block space-y-1 text-xs font-medium text-muted-foreground">
          {t('Tujuan pembelajaran (TP), satu per baris, urut sesuai kolom nilai', 'Learning objectives, one per line, in score-column order')}
          <textarea value={s.tps} onChange={(e) => setS({ ...s, tps: e.target.value })} rows={7} className={inputCls + ' text-sm'} />
        </label>
        <label className="block space-y-1 text-xs font-medium text-muted-foreground">
          {t('Nilai: tempel dari Excel (nama, nilai TP1, TP2, …)', 'Scores: paste from Excel (name, objective 1, 2, …)')}
          <textarea value={s.scores} onChange={(e) => setS({ ...s, scores: e.target.value })} rows={7} className={inputCls + ' font-mono text-sm'} />
        </label>
      </div>
      <div className="flex flex-wrap items-end gap-3">
        <Field className="w-28" label={t('KKTP', 'Pass mark')} value={s.kktp} onChange={(v) => setS({ ...s, kktp: v })} />
        <Field className="w-40" label={t('"Sangat baik" mulai', '"Very good" from')} value={s.high} onChange={(v) => setS({ ...s, high: v })} />
        <label className="flex items-center gap-2 pb-2 text-sm">
          <input type="checkbox" checked={s.prefix} onChange={(e) => setS({ ...s, prefix: e.target.checked })} className="size-4" />
          {t('Awali dengan "Ananda [nama]"', 'Start with the student’s name')}
        </label>
      </div>
      {tps.length === 0 && <p className="text-sm text-muted-foreground">{t('Isi daftar TP dulu.', 'Add the objectives first.')}</p>}
      <ul className="space-y-2">
        {rows.map((r, i) => (
          <li key={i} className="space-y-1 rounded-xl border p-3">
            <div className="flex items-center justify-between gap-2">
              <b>{r.name}</b>
              <span className="flex items-center gap-2 text-xs text-muted-foreground tabular-nums">
                {t('rata-rata', 'average')} {fmt(r.avg, 1)}
                <CopyButton text={r.text} />
              </span>
            </div>
            <p className="text-sm">{r.text}</p>
          </li>
        ))}
      </ul>
      {rows.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <CopyButton text={all} />
          <button
            type="button"
            onClick={() => void saveXlsx(`${t('deskripsi-rapor', 'report-comments')}.xlsx`, [{ name: t('Deskripsi', 'Descriptions'), rows: [[t('Nama', 'Name'), t('Rata-rata', 'Average'), t('Deskripsi', 'Description')], ...rows.map((r) => [r.name, +r.avg.toFixed(1), r.text])] }])}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
          >
            <FileSpreadsheet className="size-4" /> Excel
          </button>
        </div>
      )}
      <Note>
        {t(
          'Pola dua kalimat sesuai panduan rapor Kurikulum Merdeka: TP dengan nilai tertinggi disebut dikuasai, TP terendah disebut perlu bimbingan (di bawah KKTP) atau perlu ditingkatkan (sudah tuntas). Tulis TP sebagai frasa kerja ("menentukan ide pokok") supaya kalimatnya alami; periksa dan sesuaikan sebelum dimasukkan ke e-Rapor.',
          'Two-sentence pattern from the Indonesian Kurikulum Merdeka report guidance: the highest objective is named as mastered, the lowest as needing support (below the criterion) or room to improve. Write objectives as "-ing" phrases ("finding the main idea"); review before pasting into the report system.',
        )}
      </Note>
    </div>
  )
}
