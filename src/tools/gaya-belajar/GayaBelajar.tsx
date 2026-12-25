import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { RotateCcw } from 'lucide-react'
import { useT } from '@/lib/i18n'
import { scrollToToolTop } from '@/lib/scroll-top'
import { QUESTIONS, STYLES, leading, scores, type Style } from './styles'

export default function GayaBelajar() {
  const t = useT()
  const [picks, setPicks] = useState<(number | null)[]>(() => QUESTIONS.map(() => null))
  const [done, setDone] = useState(false)
  const answered = picks.filter((p) => p !== null).length

  const name: Record<Style, string> = {
    visual: t('Visual', 'Visual'),
    auditory: t('Auditori', 'Auditory'),
    kinesthetic: t('Kinestetik', 'Kinesthetic'),
  }
  const tips: Record<Style, string[]> = {
    visual: [
      t('Ubah catatan jadi peta konsep, bagan alur, atau tabel berwarna.', 'Turn notes into mind maps, flowcharts or colour-coded tables.'),
      t('Cari diagram atau video bergambar sebelum membaca teks panjang.', 'Look for diagrams or illustrated videos before long text.'),
      t('Gunakan kartu kilat bergambar dan tempel ringkasan di dinding.', 'Use picture flashcards and put summaries on the wall.'),
    ],
    auditory: [
      t('Jelaskan materi dengan suara keras, atau ajari teman.', 'Explain the material out loud, or teach a friend.'),
      t('Dengarkan rekaman kelas, podcast, atau rekam ringkasanmu sendiri.', 'Listen to class recordings or podcasts, or record your own summary.'),
      t('Diskusi kelompok membantu; ulangi poin penting dengan nada atau irama.', 'Group discussion helps; repeat key points with a rhythm or tune.'),
    ],
    kinesthetic: [
      t('Belajar sambil praktik: kerjakan soal, buat contoh, atau bangun modelnya.', 'Learn by doing: work problems, build examples or make a model.'),
      t('Bagi sesi jadi blok pendek dengan jeda bergerak.', 'Split sessions into short blocks with movement breaks.'),
      t('Gunakan kartu yang bisa dipindah-pindah atau tulis di papan sambil berdiri.', 'Use cards you can rearrange, or write on a board while standing.'),
    ],
  }

  const pct = scores(picks)
  const lead = leading(pct)

  if (!done)
    return (
      <div className="max-w-xl space-y-5">
        <p className="text-sm text-muted-foreground">
          {t('Pilih jawaban yang paling sering cocok denganmu, bukan yang kamu inginkan. 15 pertanyaan.', 'Pick the answer that fits you most often, not the one you wish were true. 15 questions.')}
        </p>
        {QUESTIONS.map((q, i) => (
          <fieldset key={i} className="space-y-2">
            <legend className="text-sm font-medium">{i + 1}. {t(q.q[0], q.q[1])}</legend>
            {q.o.map((o, j) => (
              <label key={j} className="flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm has-[:checked]:border-primary">
                <input
                  type="radio"
                  name={`g${i}`}
                  checked={picks[i] === j}
                  onChange={() => setPicks((p) => p.map((v, k) => (k === i ? j : v)))}
                />
                {t(o[0], o[1])}
              </label>
            ))}
          </fieldset>
        ))}
        <Button disabled={answered < QUESTIONS.length} onClick={(e) => (setDone(true), scrollToToolTop(e.currentTarget))}>
          {t(`Lihat hasil (${answered}/${QUESTIONS.length})`, `See result (${answered}/${QUESTIONS.length})`)}
        </Button>
      </div>
    )

  return (
    <div className="max-w-xl space-y-5">
      <div className="space-y-3">
        {STYLES.map((s) => (
          <div key={s}>
            <div className="flex justify-between text-sm">
              <span className={lead.includes(s) ? 'font-medium' : ''}>{name[s]}</span>
              <span className="tabular-nums">{pct[s]}%</span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-muted" role="img" aria-label={`${name[s]} ${pct[s]}%`}>
              <div className={`h-full ${lead.includes(s) ? 'bg-primary' : 'bg-muted-foreground/50'}`} style={{ width: `${pct[s]}%` }} />
            </div>
          </div>
        ))}
      </div>
      <p className="text-sm">
        {lead.length === 3
          ? t('Ketiga gaya seimbang: kamu luwes memakai gambar, suara, maupun praktik.', 'All three are balanced: you are flexible with pictures, sound and practice.')
          : t(`Kecenderunganmu: ${lead.map((s) => name[s]).join(' + ')}.`, `Your leaning: ${lead.map((s) => name[s]).join(' + ')}.`)}
      </p>
      {lead.map((s) => (
        <div key={s} className="space-y-1">
          <h3 className="text-sm font-semibold">{t(`Tips untuk gaya ${name[s]}`, `Tips for the ${name[s]} style`)}</h3>
          <ul className="list-disc space-y-1 pl-5 text-sm">
            {tips[s].map((x) => <li key={x}>{x}</li>)}
          </ul>
        </div>
      ))}
      <p className="rounded-xl border p-3 text-xs text-muted-foreground">
        {t(
          'Perlu diingat: gaya belajar bukan ukuran kemampuan atau kecerdasan, dan bukti ilmiah bahwa mengajar sesuai gaya membuat hasil belajar lebih baik masih terbatas. Anggap ini ide untuk mencoba cara baru; materi yang berbeda memang cocok dengan cara yang berbeda. Kuesioner ini disusun sendiri, bukan VARK. Jawabanmu tidak dikirim atau disimpan.',
          'Keep in mind: a learning style is not a measure of ability or intelligence, and the scientific evidence that teaching to a style improves results is limited. Treat this as ideas to try; different material suits different methods. This questionnaire is our own, not VARK. Your answers are neither sent nor stored.',
        )}
      </p>
      <Button
        onClick={() => {
          setPicks(QUESTIONS.map(() => null))
          setDone(false)
        }}
      >
        <RotateCcw /> {t('Ulangi', 'Start over')}
      </Button>
    </div>
  )
}
