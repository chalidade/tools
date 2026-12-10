import { useState } from 'react'
import { RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useT } from '@/lib/i18n'
import { CHOICES, ITEMS, LIFE_ITEM, SCALES, scaleScore, severity, type Scale } from './dass'

export default function Dass21() {
  const t = useT()
  const [answers, setAnswers] = useState<(number | null)[]>(() => ITEMS.map(() => null))
  const [done, setDone] = useState(false)
  const answered = answers.filter((a) => a !== null).length

  const sevName = [
    t('Normal', 'Normal'),
    t('Ringan', 'Mild'),
    t('Sedang', 'Moderate'),
    t('Berat', 'Severe'),
    t('Sangat berat', 'Extremely severe'),
  ]
  const scaleName: Record<Scale, string> = {
    depression: t('Depresi', 'Depression'),
    anxiety: t('Kecemasan', 'Anxiety'),
    stress: t('Stres', 'Stress'),
  }

  const help = (
    <div className="space-y-1 rounded-xl border p-3 text-sm">
      <p className="font-medium">{t('Butuh teman bicara?', 'Need someone to talk to?')}</p>
      <ul className="list-disc space-y-1 pl-5">
        <li>{t('Layanan kesehatan jiwa Kemenkes: telepon 119 lalu tekan ext. 8 (di Indonesia).', 'Indonesian Ministry of Health mental health line: call 119 then press ext. 8 (in Indonesia).')}</li>
        <li>{t('Darurat atau ada pikiran menyakiti diri: telepon 112 atau datang ke IGD/puskesmas terdekat.', 'In an emergency or if you think of hurting yourself: call 112 or go to the nearest emergency room or clinic.')}</li>
        <li>{t('Di luar Indonesia, hubungi nomor layanan darurat dan krisis setempat.', 'Outside Indonesia, call your local emergency and crisis line.')}</li>
      </ul>
    </div>
  )

  if (!done)
    return (
      <div className="max-w-xl space-y-5">
        <p className="text-sm text-muted-foreground">
          {t(
            'Pilih seberapa sering tiap pernyataan berlaku padamu selama SEMINGGU TERAKHIR. Tidak ada jawaban benar atau salah. Jawabanmu diproses di perangkat ini dan tidak disimpan.',
            'Choose how much each statement applied to you over the PAST WEEK. There are no right or wrong answers. Your answers are processed on this device and are not stored.',
          )}
        </p>
        {ITEMS.map((it, i) => (
          <fieldset key={i} className="space-y-2">
            <legend className="text-sm font-medium">{i + 1}. {t(it.text[0], it.text[1])}</legend>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {CHOICES.map((c, v) => (
                <label key={v} className="flex cursor-pointer items-center gap-2 rounded-lg border px-2 py-2 text-xs has-[:checked]:border-primary">
                  <input
                    type="radio"
                    name={`d${i}`}
                    checked={answers[i] === v}
                    onChange={() => setAnswers((a) => a.map((x, k) => (k === i ? v : x)))}
                  />
                  {t(c[0], c[1])}
                </label>
              ))}
            </div>
          </fieldset>
        ))}
        <Button disabled={answered < ITEMS.length} onClick={() => setDone(true)}>
          {t(`Lihat hasil (${answered}/${ITEMS.length})`, `See result (${answered}/${ITEMS.length})`)}
        </Button>
        {help}
      </div>
    )

  const rows = SCALES.map((s) => {
    const score = scaleScore(s, answers)
    return { s, score, sev: severity(s, score) }
  })
  const high = rows.some((r) => r.sev >= 3)
  const concern = rows.some((r) => r.sev >= 2) || (answers[LIFE_ITEM] ?? 0) >= 2

  return (
    <div className="max-w-xl space-y-4">
      <div className="space-y-2">
        {rows.map((r) => (
          <div key={r.s} className="flex items-center justify-between rounded-xl border p-3">
            <div>
              <div className="text-sm font-medium">{scaleName[r.s]}</div>
              <div className="text-xs text-muted-foreground">{t('Skor', 'Score')} {r.score}</div>
            </div>
            <div className={`rounded-full px-3 py-1 text-sm ${r.sev >= 2 ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>{sevName[r.sev]}</div>
          </div>
        ))}
      </div>
      {concern && (
        <p className="text-sm">
          {high || (answers[LIFE_ITEM] ?? 0) >= 2
            ? t('Skormu menunjukkan beban yang cukup besar. Sebaiknya bicarakan dengan psikolog, psikiater, atau dokter, dan jangan menunggu sendirian. Kamu tidak harus melewatinya sendiri.', 'Your scores point to a heavy load. Please talk with a psychologist, psychiatrist or doctor rather than waiting alone. You do not have to go through this by yourself.')
            : t('Beberapa skormu di atas normal. Bila keadaan ini mengganggu kegiatan sehari-hari atau berlangsung lama, pertimbangkan bicara dengan psikolog atau dokter.', 'Some of your scores are above normal. If this gets in the way of daily life or lasts a long time, consider talking to a psychologist or doctor.')}
        </p>
      )}
      {help}
      <p className="text-xs text-muted-foreground">
        {t(
          'Ini alat skrining, bukan diagnosis; hanya tenaga profesional yang bisa menilai kondisimu. DASS-21 oleh Lovibond & Lovibond (1995), bebas dipakai untuk tujuan nonkomersial dan klinis (Psychology Foundation of Australia). Terjemahan Indonesia pada halaman ini disusun sendiri; versi Indonesia yang tervalidasi adalah Damanik (2006). Skor dikali dua; batas: depresi 10/14/21/28, kecemasan 8/10/15/20, stres 15/19/26/34.',
          'This is a screening tool, not a diagnosis; only a professional can assess you. DASS-21 by Lovibond & Lovibond (1995), free to use for non-commercial and clinical purposes (Psychology Foundation of Australia). The Indonesian wording here is our own; the validated Indonesian version is Damanik (2006). Scores are doubled; cut-offs: depression 10/14/21/28, anxiety 8/10/15/20, stress 15/19/26/34.',
        )}
      </p>
      <Button
        onClick={() => {
          setAnswers(ITEMS.map(() => null))
          setDone(false)
        }}
      >
        <RotateCcw /> {t('Ulangi', 'Start over')}
      </Button>
    </div>
  )
}
