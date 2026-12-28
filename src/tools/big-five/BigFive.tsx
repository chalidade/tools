import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { getLang, locale, useT } from '@/lib/i18n'
import { scrollToToolTop } from '@/lib/scroll-top'
import { cn } from '@/lib/utils'
import { ITEMS, scores, type Factor } from './items'

const KEY = 'tools.big-five'
const PER_PAGE = 10
const SCALE: readonly [string, string][] = [
  ['Sangat tidak tepat', 'Very inaccurate'],
  ['Agak tidak tepat', 'Moderately inaccurate'],
  ['Netral', 'Neither'],
  ['Agak tepat', 'Moderately accurate'],
  ['Sangat tepat', 'Very accurate'],
]

const FACTORS: { f: Factor; name: readonly [string, string]; about: readonly [string, string]; low: readonly [string, string]; high: readonly [string, string] }[] = [
  {
    f: 'O',
    name: ['Keterbukaan (intelek & imajinasi)', 'Openness (intellect & imagination)'],
    about: ['Rasa ingin tahu, imajinasi, dan minat pada gagasan baru.', 'Curiosity, imagination and interest in new ideas.'],
    low: ['Lebih suka hal yang konkret, praktis, dan sudah dikenal.', 'Prefers the concrete, the practical and the familiar.'],
    high: ['Suka gagasan abstrak, kreatif, dan senang mencoba cara baru.', 'Enjoys abstract ideas, is creative and likes trying new ways.'],
  },
  {
    f: 'C',
    name: ['Kehati-hatian (conscientiousness)', 'Conscientiousness'],
    about: ['Keteraturan, ketelitian, dan disiplin menyelesaikan tugas.', 'Order, care and discipline in getting things done.'],
    low: ['Lebih spontan dan fleksibel, kadang kurang rapi atau menunda.', 'More spontaneous and flexible, at times untidy or late.'],
    high: ['Terencana, rapi, dan bisa diandalkan menuntaskan pekerjaan.', 'Planned, tidy and dependable in finishing work.'],
  },
  {
    f: 'E',
    name: ['Ekstraversi', 'Extraversion'],
    about: ['Seberapa banyak energi didapat dari keramaian dan interaksi sosial.', 'How much energy comes from company and social contact.'],
    low: ['Lebih pendiam, nyaman sendiri atau dalam kelompok kecil.', 'Quieter, comfortable alone or in small groups.'],
    high: ['Ramah, banyak bicara, dan bersemangat di tengah orang banyak.', 'Outgoing, talkative and lively among people.'],
  },
  {
    f: 'A',
    name: ['Keramahan (agreeableness)', 'Agreeableness'],
    about: ['Kepedulian, empati, dan kemauan bekerja sama dengan orang lain.', 'Care, empathy and willingness to cooperate.'],
    low: ['Lebih lugas dan kritis, mendahulukan pendapat sendiri.', 'More blunt and critical, puts own view first.'],
    high: ['Hangat, penuh perhatian, dan suka membantu.', 'Warm, considerate and helpful.'],
  },
  {
    f: 'S',
    name: ['Stabilitas emosi', 'Emotional stability'],
    about: ['Seberapa tenang menghadapi tekanan (kebalikan dari neurotisisme).', 'How calm under pressure (the opposite of neuroticism).'],
    low: ['Lebih mudah cemas, tegang, atau berubah suasana hati.', 'More easily anxious, tense or moody.'],
    high: ['Tenang, santai, dan tidak mudah terguncang.', 'Calm, relaxed and not easily shaken.'],
  },
]

interface Stored {
  answers: (number | null)[]
  done?: number
}

function load(): Stored {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? '')
    if (s && Array.isArray(s.answers) && s.answers.length === ITEMS.length) return s
  } catch {
    /* empty or blocked */
  }
  return { answers: ITEMS.map(() => null) }
}

export default function BigFive() {
  const t = useT()
  const [state, setState] = useState<Stored>(load)
  const [page, setPage] = useState(0)
  const lang = getLang()

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state))
    } catch {
      /* storage blocked */
    }
  }, [state])

  const answered = state.answers.filter((a) => a !== null).length
  const pages = Math.ceil(ITEMS.length / PER_PAGE)
  const slice = ITEMS.slice(page * PER_PAGE, (page + 1) * PER_PAGE)
  const pageDone = slice.every((_, i) => state.answers[page * PER_PAGE + i] !== null)

  const set = (i: number, v: number) => setState((s) => ({ ...s, answers: s.answers.map((a, j) => (j === i ? v : a)) }))

  if (state.done) return <Result state={state} onRestart={() => (setState({ answers: ITEMS.map(() => null) }), setPage(0))} onEdit={() => setState((s) => ({ ...s, done: undefined }))} />

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>
            {t('Halaman', 'Page')} {page + 1}/{pages}
          </span>
          <span>
            {answered}/{ITEMS.length} {t('terjawab', 'answered')}
          </span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-muted">
          <div className="h-full bg-brand-fill transition-[width]" style={{ width: `${(answered / ITEMS.length) * 100}%` }} />
        </div>
        {page === 0 && (
          <p className="text-sm text-muted-foreground">
            {t(
              'Seberapa tepat setiap pernyataan menggambarkan dirimu yang biasanya, bukan yang kamu inginkan? Jawab jujur; tidak ada jawaban benar atau salah.',
              'How accurately does each statement describe you as you generally are, not as you wish to be? Answer honestly; there are no right or wrong answers.',
            )}
          </p>
        )}
      </div>

      <ol className="space-y-3" start={page * PER_PAGE + 1}>
        {slice.map((it, k) => {
          const i = page * PER_PAGE + k
          return (
            <li key={i} className="space-y-2 rounded-2xl border bg-card p-4">
              <p className="font-medium">
                <span className="mr-2 font-mono text-xs text-muted-foreground">{i + 1}</span>
                {lang === 'en' ? it.en : it.id}
              </p>
              <div role="radiogroup" className="grid grid-cols-5 gap-1.5">
                {SCALE.map((label, v) => (
                  <button
                    key={v}
                    type="button"
                    role="radio"
                    aria-checked={state.answers[i] === v + 1}
                    onClick={() => set(i, v + 1)}
                    className={cn(
                      'rounded-lg border px-1 py-2 text-[11px] leading-tight transition-colors sm:text-xs',
                      state.answers[i] === v + 1 ? 'border-transparent bg-brand-fill font-medium text-brand-ink' : 'text-muted-foreground hover:text-foreground',
                    )}
                  >
                    {t(label[0], label[1])}
                  </button>
                ))}
              </div>
            </li>
          )
        })}
      </ol>

      <div className="flex justify-between">
        <Button variant="outline" disabled={page === 0} onClick={(e) => (setPage(page - 1), scrollToToolTop(e.currentTarget))}>
          <ChevronLeft />
          {t('Sebelumnya', 'Back')}
        </Button>
        {page + 1 < pages ? (
          <Button disabled={!pageDone} onClick={(e) => (setPage(page + 1), scrollToToolTop(e.currentTarget))}>
            {t('Berikutnya', 'Next')}
            <ChevronRight />
          </Button>
        ) : (
          <Button disabled={answered < ITEMS.length} onClick={(e) => (setState((s) => ({ ...s, done: Date.now() })), scrollToToolTop(e.currentTarget))}>
            {t('Lihat hasil', 'See results')}
          </Button>
        )}
      </div>
      <Note />
    </div>
  )
}

function Result({ state, onRestart, onEdit }: { state: Stored; onRestart: () => void; onEdit: () => void }) {
  const t = useT()
  const s = scores(state.answers)
  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <p className="font-medium">{t('Profil kepribadianmu', 'Your personality profile')}</p>
        {state.done && <p className="text-xs text-muted-foreground">{new Date(state.done).toLocaleString(locale(), { dateStyle: 'long', timeStyle: 'short' })}</p>}
      </div>
      <ul className="space-y-4">
        {FACTORS.map((f) => {
          const raw = s[f.f]
          const pct = ((raw - 10) / 40) * 100
          const band = pct < 40 ? 'low' : pct > 60 ? 'high' : 'mid'
          return (
            <li key={f.f} className="space-y-2 rounded-2xl border bg-card p-4">
              <div className="flex items-baseline justify-between gap-3">
                <p className="font-medium">{t(f.name[0], f.name[1])}</p>
                <p className="font-mono text-sm">
                  {raw}/50
                </p>
              </div>
              <div className="relative h-2.5 overflow-hidden rounded-full bg-muted">
                <div className="h-full rounded-full bg-brand-fill" style={{ width: `${pct}%` }} />
              </div>
              <div className="flex justify-between text-[11px] text-muted-foreground">
                <span>{t('rendah', 'low')}</span>
                <span>{t('sedang', 'middle')}</span>
                <span>{t('tinggi', 'high')}</span>
              </div>
              <p className="text-sm text-muted-foreground">{t(f.about[0], f.about[1])}</p>
              <p className="text-sm">
                {band === 'low' ? t(f.low[0], f.low[1]) : band === 'high' ? t(f.high[0], f.high[1]) : t('Di tengah-tengah: kedua sisi muncul tergantung situasi.', 'In the middle: both sides show, depending on the situation.')}
              </p>
            </li>
          )
        })}
      </ul>
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" onClick={onEdit}>
          {t('Ubah jawaban', 'Change answers')}
        </Button>
        <Button variant="ghost" onClick={onRestart}>
          <RotateCcw />
          {t('Ulangi dari awal', 'Start over')}
        </Button>
      </div>
      <Note />
    </div>
  )
}

function Note() {
  const t = useT()
  return (
    <div className="space-y-1 text-xs text-muted-foreground">
      <p>
        {t(
          'Untuk mengenal diri, bukan diagnosis dan bukan alat seleksi kerja. Skor 10–50 per dimensi dibandingkan dengan rentang skala, bukan dengan norma populasi; "rendah" atau "tinggi" bukan berarti baik atau buruk.',
          'For self-understanding only; not a diagnosis and not a hiring tool. Each 10–50 score is placed on the scale’s own range, not against population norms; "low" or "high" is not good or bad.',
        )}
      </p>
      <p>
        {t('Butir: 50 butir IPIP Big-Five Factor Markers (Goldberg, 1992), domain publik, ', 'Items: the 50-item IPIP Big-Five Factor Markers (Goldberg, 1992), public domain, ')}
        <a href="https://ipip.ori.org/" target="_blank" rel="noopener noreferrer" className="underline">
          ipip.ori.org
        </a>
        {t('. Terjemahan Indonesia buatan kami. Jawaban tersimpan hanya di perangkat ini.', '. Indonesian translation is our own. Answers stay on this device only.')}
      </p>
    </div>
  )
}
