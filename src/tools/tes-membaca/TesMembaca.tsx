import { useMemo, useRef, useState } from 'react'
import { BookOpen, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Segmented } from '@/components/tool/Segmented'
import { useLang, useT } from '@/lib/i18n'
import { PASSAGES, type Level } from './passages'
import { band, countWords, effectiveWpm, tooFast, wpm, type Band } from './reading'

type Step = 'setup' | 'read' | 'quiz' | 'result'

export default function TesMembaca() {
  const t = useT()
  const uiLang = useLang()
  const [lang, setLang] = useState(uiLang)
  const [level, setLevel] = useState<Level>('easy')
  const [step, setStep] = useState<Step>('setup')
  const [ms, setMs] = useState(0)
  const [answers, setAnswers] = useState<(number | null)[]>([])
  const startedAt = useRef(0)

  const passage = PASSAGES[lang][level]
  const words = useMemo(() => countWords(passage.text), [passage])

  const speed = wpm(words, ms)
  const correct = answers.filter((a, i) => a === passage.questions[i].a).length
  const total = passage.questions.length
  const effective = effectiveWpm(speed, correct, total)

  const start = () => {
    setAnswers(passage.questions.map(() => null))
    startedAt.current = performance.now()
    setStep('read')
  }
  const finishReading = () => {
    setMs(performance.now() - startedAt.current)
    setStep('quiz')
  }

  const bandText: Record<Band, string> = {
    slow: t('Pelan: bagus untuk teks sulit, latih dengan bacaan lebih sering.', 'Slow: fine for hard texts; practise reading more often.'),
    average: t('Rata-rata orang dewasa.', 'Average for an adult.'),
    good: t('Cepat dan paham: di atas rata-rata.', 'Fast and understood: above average.'),
    fast: t('Sangat cepat dengan pemahaman baik.', 'Very fast with good understanding.'),
  }

  if (step === 'setup')
    return (
      <div className="max-w-xl space-y-4">
        <p className="text-sm text-muted-foreground">
          {t(
            'Baca satu bacaan dengan kecepatan wajar, tekan "Selesai membaca", lalu jawab tiga soal tanpa melihat teks. Kecepatan efektif = kata per menit × persen jawaban benar.',
            'Read one passage at a natural pace, press "Done reading", then answer three questions without looking at the text. Effective speed = words per minute × share of correct answers.',
          )}
        </p>
        <Segmented
          label={t('Bahasa bacaan', 'Passage language')}
          value={lang}
          onChange={setLang}
          options={[
            { value: 'id', label: 'Indonesia' },
            { value: 'en', label: 'English' },
          ]}
        />
        <Segmented
          label={t('Tingkat', 'Level')}
          value={level}
          onChange={setLevel}
          options={[
            { value: 'easy', label: t('Mudah', 'Easy') },
            { value: 'medium', label: t('Sedang', 'Medium') },
            { value: 'hard', label: t('Sulit', 'Hard') },
          ]}
        />
        <Button onClick={start}>
          <BookOpen /> {t('Mulai membaca', 'Start reading')}
        </Button>
      </div>
    )

  if (step === 'read')
    return (
      <div className="max-w-2xl space-y-4">
        <h2 className="text-lg font-semibold">{passage.title}</h2>
        <p className="text-base leading-relaxed">{passage.text}</p>
        <Button onClick={finishReading}>{t('Selesai membaca', 'Done reading')}</Button>
      </div>
    )

  if (step === 'quiz') {
    const done = answers.every((a) => a !== null)
    return (
      <div className="max-w-xl space-y-5">
        <p className="text-sm text-muted-foreground">{t('Teksnya sudah disembunyikan. Jawab dari ingatan.', 'The text is hidden. Answer from memory.')}</p>
        {passage.questions.map((q, i) => (
          <fieldset key={i} className="space-y-2">
            <legend className="text-sm font-medium">{i + 1}. {q.q}</legend>
            {q.o.map((o, j) => (
              <label key={j} className="flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm has-[:checked]:border-primary">
                <input
                  type="radio"
                  name={`q${i}`}
                  checked={answers[i] === j}
                  onChange={() => setAnswers((a) => a.map((v, k) => (k === i ? j : v)))}
                />
                {o}
              </label>
            ))}
          </fieldset>
        ))}
        <Button disabled={!done} onClick={() => setStep('result')}>{t('Lihat hasil', 'See result')}</Button>
      </div>
    )
  }

  return (
    <div className="max-w-xl space-y-4">
      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="rounded-xl border p-3">
          <div className="text-2xl font-semibold tabular-nums">{speed}</div>
          <div className="text-xs text-muted-foreground">{t('kata/menit', 'words/min')}</div>
        </div>
        <div className="rounded-xl border p-3">
          <div className="text-2xl font-semibold tabular-nums">{correct}/{total}</div>
          <div className="text-xs text-muted-foreground">{t('benar', 'correct')}</div>
        </div>
        <div className="rounded-xl border border-primary p-3">
          <div className="text-2xl font-semibold tabular-nums">{effective}</div>
          <div className="text-xs text-muted-foreground">{t('efektif', 'effective')}</div>
        </div>
      </div>
      <p className="text-sm">{bandText[band(effective)]}</p>
      {tooFast(speed) && (
        <p className="text-sm text-muted-foreground">{t('Waktumu sangat singkat; kemungkinan teks hanya dipindai, bukan dibaca.', 'Your time was very short; the text was probably skimmed, not read.')}</p>
      )}
      <ul className="space-y-1 text-sm">
        {passage.questions.map((q, i) => (
          <li key={i}>
            {answers[i] === q.a ? '✓' : '✗'} {q.q}{' '}
            {answers[i] !== q.a && <span className="text-muted-foreground">→ {q.o[q.a]}</span>}
          </li>
        ))}
      </ul>
      <p className="text-xs text-muted-foreground">
        {t(
          `${words} kata dibaca dalam ${(ms / 1000).toFixed(1)} detik. Angka ini perkiraan kasar; tingkat kesulitan bacaan dan layar memengaruhinya.`,
          `${words} words read in ${(ms / 1000).toFixed(1)} s. This is a rough estimate; passage difficulty and screen size affect it.`,
        )}
      </p>
      <Button onClick={() => setStep('setup')}>
        <RotateCcw /> {t('Coba lagi', 'Try again')}
      </Button>
    </div>
  )
}
