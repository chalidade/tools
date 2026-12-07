import { useState } from 'react'
import { ArrowLeft, ArrowRight, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useLang, useT } from '@/lib/i18n'
import { ITEMS, type Domain } from './items'
import { band, DOMAINS, scoreAll, type Band } from './score'

const KEY = 'tools:big-five'
const PAGE = 10

interface Saved {
  at: number
  scores: Record<Domain, number>
}

const load = (): Saved | null => {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? '')
    if (s && s.scores) return s
  } catch {
    /* storage blocked or empty */
  }
  return null
}

const INFO: Record<Domain, { id: string; en: string; low: [string, string]; mid: [string, string]; high: [string, string] }> = {
  O: {
    id: 'Keterbukaan',
    en: 'Openness',
    low: ['Lebih nyaman dengan hal yang sudah dikenal dan praktis; cenderung memilih cara yang terbukti.', 'More at ease with the familiar and practical; tends to prefer proven ways.'],
    mid: ['Seimbang antara menyukai hal baru dan tetap di cara yang sudah dikenal.', 'A balance between liking new things and sticking to the familiar.'],
    high: ['Penasaran, suka gagasan baru, imajinatif, dan senang merenung.', 'Curious, likes new ideas, imaginative and reflective.'],
  },
  C: {
    id: 'Kehati-hatian',
    en: 'Conscientiousness',
    low: ['Spontan dan fleksibel; keteraturan dan jadwal kaku kurang menarik.', 'Spontaneous and flexible; strict order and schedules appeal less.'],
    mid: ['Cukup teratur bila perlu, tetapi tidak terlalu terikat rencana.', 'Organised when needed, but not tied to plans.'],
    high: ['Teratur, teliti, terencana, dan bertanggung jawab menyelesaikan tugas.', 'Organised, careful, planful and dependable about finishing tasks.'],
  },
  E: {
    id: 'Ekstraversi',
    en: 'Extraversion',
    low: ['Lebih tenang dan tertutup; mengisi tenaga dengan waktu sendiri.', 'Quieter and more reserved; recharges with time alone.'],
    mid: ['Nyaman dalam keramaian maupun sendirian, tergantung suasana.', 'Comfortable in a crowd or alone, depending on the mood.'],
    high: ['Mudah bergaul, bersemangat, dan mendapat tenaga dari bertemu orang.', 'Sociable, energetic and gains energy from being with people.'],
  },
  A: {
    id: 'Keramahan',
    en: 'Agreeableness',
    low: ['Lugas dan kritis; lebih mengutamakan pendapat sendiri daripada menyenangkan orang.', 'Direct and critical; puts own view before pleasing others.'],
    mid: ['Bisa bekerja sama, tetapi tahu kapan harus tegas.', 'Cooperative, yet knows when to be firm.'],
    high: ['Peduli, hangat, mudah berempati, dan suka membantu.', 'Caring, warm, empathic and ready to help.'],
  },
  S: {
    id: 'Stabilitas emosi',
    en: 'Emotional stability',
    low: ['Perasaan lebih mudah naik turun dan cemas ketika tertekan; peka terhadap stres.', 'Feelings rise and fall more easily and worry grows under pressure; sensitive to stress.'],
    mid: ['Biasanya tenang, kadang terpengaruh tekanan.', 'Usually calm, sometimes affected by pressure.'],
    high: ['Tenang, tahan tekanan, dan jarang larut dalam kekhawatiran.', 'Calm, resilient under pressure and seldom stuck in worry.'],
  },
}

export default function BigFive() {
  const t = useT()
  const en = useLang() === 'en'
  const [answers, setAnswers] = useState<(number | null)[]>(() => ITEMS.map(() => null))
  const [page, setPage] = useState(0)
  const [result, setResult] = useState<Saved | null>(null)
  const [previous] = useState(load)
  const [started, setStarted] = useState(false)

  const pages = Math.ceil(ITEMS.length / PAGE)
  const answered = answers.filter((a) => a !== null).length
  const pageDone = answers.slice(page * PAGE, page * PAGE + PAGE).every((a) => a !== null)

  const finish = () => {
    const s = scoreAll(answers) as Record<Domain, number>
    const saved: Saved = { at: Date.now(), scores: s }
    setResult(saved)
    try {
      localStorage.setItem(KEY, JSON.stringify(saved))
    } catch {
      /* storage blocked */
    }
  }

  const restart = () => {
    setAnswers(ITEMS.map(() => null))
    setPage(0)
    setResult(null)
    setStarted(true)
  }

  const bandLabel = (b: Band) => ({ low: t('rendah', 'low'), mid: t('sedang', 'medium'), high: t('tinggi', 'high') })[b]

  if (result) {
    return (
      <div className="space-y-5">
        <div className="space-y-4 rounded-xl border bg-card p-5">
          {DOMAINS.map((d) => {
            const pct = result.scores[d]
            const b = band(pct)
            const info = INFO[d]
            const text = info[b][en ? 1 : 0]
            return (
              <div key={d} className="space-y-1.5">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="font-medium">{en ? info.en : info.id}</p>
                  <p className="font-mono text-sm tabular-nums">
                    {Math.round(pct)}% · {bandLabel(b)}
                  </p>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-muted" role="img" aria-label={`${en ? info.en : info.id} ${Math.round(pct)}%`}>
                  <div className="h-full rounded-full bg-brand-fill" style={{ width: `${pct}%` }} />
                </div>
                <p className="text-sm text-muted-foreground">{text}</p>
              </div>
            )
          })}
        </div>
        <p className="rounded-xl border bg-card p-4 text-sm text-muted-foreground">
          {t(
            'Persentase menunjukkan letak skormu di skala tes (0% = jawaban paling rendah, 100% = paling tinggi), bukan peringkat dibanding orang lain: tes ini tidak punya norma populasi. Gunakan untuk mengenal diri. Ini bukan diagnosis dan bukan alat seleksi atau penilaian kerja.',
            'The percentage is where you sit on the test scale (0% = lowest possible answers, 100% = highest), not a rank against other people: this test has no population norms. Use it to get to know yourself. It is not a diagnosis and not a selection or hiring tool.',
          )}
        </p>
        <Button onClick={restart}>
          <RotateCcw /> {t('Ulangi tes', 'Take the test again')}
        </Button>
      </div>
    )
  }

  if (!started) {
    return (
      <div className="space-y-5">
        <p className="rounded-xl border bg-card p-4 text-sm text-muted-foreground">
          {t(
            '50 pernyataan, sekitar 5–8 menit. Pilih seberapa cocok tiap pernyataan dengan dirimu yang biasa, bukan yang kamu inginkan. Tidak ada jawaban benar atau salah, dan jawabanmu tidak dikirim ke mana pun. Ini untuk mengenal diri, bukan diagnosis atau alat seleksi.',
            '50 statements, about 5–8 minutes. Rate how well each fits you as you usually are, not as you would like to be. There are no right or wrong answers, and nothing is sent anywhere. It is for getting to know yourself, not a diagnosis or a selection tool.',
          )}
        </p>
        <Button onClick={() => setStarted(true)}>{t('Mulai', 'Start')}</Button>
        {previous && (
          <p className="text-xs text-muted-foreground">
            {t('Hasil terakhir di perangkat ini', 'Last result on this device')}: {new Date(previous.at).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' })} ·{' '}
            {DOMAINS.map((d) => `${(en ? INFO[d].en : INFO[d].id).slice(0, 12)} ${Math.round(previous.scores[d])}%`).join(' · ')}
          </p>
        )}
        <p className="text-xs text-muted-foreground">
          {t('Sumber butir: IPIP Big-Five Factor Markers (Goldberg, 1992), International Personality Item Pool, domain publik (ipip.ori.org). Terjemahan bahasa Indonesia buatan kami sendiri.', 'Items: IPIP Big-Five Factor Markers (Goldberg, 1992), International Personality Item Pool, public domain (ipip.ori.org). The Indonesian translation is our own.')}
        </p>
      </div>
    )
  }

  const scale = [
    t('Sangat tidak sesuai', 'Very inaccurate'),
    t('Tidak sesuai', 'Inaccurate'),
    t('Netral', 'Neutral'),
    t('Sesuai', 'Accurate'),
    t('Sangat sesuai', 'Very accurate'),
  ]

  return (
    <div className="space-y-5">
      <div className="space-y-1.5">
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>
            {t('Halaman', 'Page')} {page + 1}/{pages}
          </span>
          <span>
            {answered}/{ITEMS.length}
          </span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-muted">
          <div className="h-full bg-brand-fill transition-[width]" style={{ width: `${(answered / ITEMS.length) * 100}%` }} />
        </div>
      </div>
      <ol className="space-y-4" start={page * PAGE + 1}>
        {ITEMS.slice(page * PAGE, page * PAGE + PAGE).map((it, j) => {
          const i = page * PAGE + j
          return (
            <li key={i} className="space-y-2 rounded-xl border bg-card p-4">
              <p className="text-sm font-medium">
                {i + 1}. {en ? it.textEn : it.textId}
              </p>
              <div role="radiogroup" aria-label={en ? it.textEn : it.textId} className="grid grid-cols-5 gap-1.5">
                {scale.map((label, v) => (
                  <button
                    key={v}
                    type="button"
                    role="radio"
                    aria-checked={answers[i] === v + 1}
                    onClick={() => setAnswers((a) => a.map((x, k) => (k === i ? v + 1 : x)))}
                    className={`flex flex-col items-center gap-0.5 rounded-lg border px-1 py-2 text-center text-[11px] leading-tight transition-colors ${answers[i] === v + 1 ? 'border-brand-2 bg-brand-2/15 text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
                  >
                    <span className="font-mono text-base">{v + 1}</span>
                    <span className="hidden sm:block">{label}</span>
                  </button>
                ))}
              </div>
              <p className="flex justify-between text-[11px] text-muted-foreground sm:hidden">
                <span>1 = {scale[0]}</span>
                <span>5 = {scale[4]}</span>
              </p>
            </li>
          )
        })}
      </ol>
      <div className="flex justify-between">
        <Button variant="outline" disabled={page === 0} onClick={() => setPage((p) => p - 1)}>
          <ArrowLeft /> {t('Sebelumnya', 'Back')}
        </Button>
        {page < pages - 1 ? (
          <Button disabled={!pageDone} onClick={() => setPage((p) => p + 1)}>
            {t('Berikutnya', 'Next')} <ArrowRight />
          </Button>
        ) : (
          <Button disabled={answered < ITEMS.length} onClick={finish}>
            {t('Lihat hasil', 'See results')}
          </Button>
        )}
      </div>
    </div>
  )
}
