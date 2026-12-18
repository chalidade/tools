import { useState } from 'react'
import { Printer } from 'lucide-react'
import { MedDisclaimer } from '@/components/tool/MedDisclaimer'
import { Segmented } from '@/components/tool/Segmented'
import { escapeHtml, printHtml } from '@/lib/ledger'
import { useT } from '@/lib/i18n'
import { ACTIONS, HUMPTY, MORSE, humptyRisk, morseRisk, type Item } from './scales'

export default function SkalaJatuh() {
  const t = useT()
  const [scale, setScale] = useState<'morse' | 'humpty'>('morse')
  const [ans, setAns] = useState<Record<string, number>>({})
  const [name, setName] = useState('')
  const items: Item[] = scale === 'morse' ? MORSE : HUMPTY
  const key = (id: string) => `${scale}:${id}`
  const answered = items.filter((it) => ans[key(it.id)] !== undefined).length
  const score = items.reduce((a, it) => a + (it.opts[ans[key(it.id)]]?.pts ?? 0), 0)
  const risk = scale === 'morse' ? morseRisk(score) : humptyRisk(score)
  const complete = answered === items.length
  const tone = risk.level === 'high' ? 'border-red-500/50 bg-red-500/10' : risk.level === 'low' ? 'border-amber-500/50 bg-amber-500/10' : 'border-emerald-500/50 bg-emerald-500/10'

  const print = () =>
    printHtml(
      t('Penilaian risiko jatuh', 'Fall risk assessment'),
      `<h1>${scale === 'morse' ? 'Morse Fall Scale' : 'Humpty Dumpty Falls Scale'}</h1><p>${escapeHtml(name)} · ${new Date().toLocaleString()}</p><table>${items
        .map((it) => {
          const o = it.opts[ans[key(it.id)]]
          return `<tr><td>${escapeHtml(t(...it.q))}</td><td>${o ? escapeHtml(t(...o.label)) : '—'}</td><td class="n">${o?.pts ?? ''}</td></tr>`
        })
        .join('')}<tfoot><tr><td colspan="2">${t('Total', 'Total')} · ${t(...risk.label)}</td><td class="n">${score}</td></tr></tfoot></table><h2>${t('Tindakan', 'Actions')}</h2><ul>${ACTIONS[risk.level].map((a) => `<li>${escapeHtml(t(...a))}</li>`).join('')}</ul><p>${t('Perawat', 'Nurse')}: ____________________</p>`,
    )

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end gap-4">
        <Segmented
          label={t('Skala', 'Scale')}
          value={scale}
          onChange={setScale}
          options={[
            { value: 'morse', label: t('Morse (dewasa)', 'Morse (adult)') },
            { value: 'humpty', label: t('Humpty Dumpty (anak)', 'Humpty Dumpty (child)') },
          ]}
        />
        <input className="w-56 rounded-xl border bg-background px-3 py-2 text-sm" value={name} onChange={(e) => setName(e.target.value)} placeholder={t('Nama / No. RM (opsional)', 'Name / MRN (optional)')} />
      </div>
      <ol className="space-y-3">
        {items.map((it, i) => (
          <li key={it.id} className="rounded-xl border p-3">
            <p className="mb-2 text-sm font-medium">{i + 1}. {t(...it.q)}</p>
            <div className="flex flex-wrap gap-1.5">
              {it.opts.map((o, j) => (
                <button key={j} type="button" onClick={() => setAns({ ...ans, [key(it.id)]: j })} className={`rounded-lg border px-3 py-1.5 text-left text-xs ${ans[key(it.id)] === j ? 'bg-brand-fill text-brand-ink border-transparent' : 'hover:bg-muted'}`}>
                  {t(...o.label)} <b className="ml-1">{o.pts}</b>
                </button>
              ))}
            </div>
          </li>
        ))}
      </ol>
      <div className={`rounded-xl border p-4 ${complete ? tone : ''}`}>
        <p className="text-xs text-muted-foreground">{t('Skor', 'Score')} {complete ? '' : `(${answered}/${items.length})`}</p>
        <p className="text-3xl font-bold">{score} <span className="text-lg font-semibold">{complete ? t(...risk.label) : ''}</span></p>
        <p className="text-xs text-muted-foreground">{scale === 'morse' ? t('0–24 tidak berisiko · 25–44 rendah · ≥ 45 tinggi', '0–24 no risk · 25–44 low · ≥ 45 high') : t('7–11 risiko rendah · ≥ 12 risiko tinggi', '7–11 low risk · ≥ 12 high risk')}</p>
        {complete && (
          <ul className="mt-3 list-disc space-y-1 pl-5 text-sm">
            {ACTIONS[risk.level].map((a, i) => <li key={i}>{t(...a)}</li>)}
          </ul>
        )}
      </div>
      <button type="button" disabled={!complete} onClick={print} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink disabled:opacity-40"><Printer className="size-4" /> {t('Cetak lembar', 'Print form')}</button>
      <MedDisclaimer source="Morse JM (1989) Morse Fall Scale; Hill-Rodriguez D et al. (2009) The Humpty Dumpty Falls Scale, J Pediatr Nurs 24(4). Batas kategori mengikuti yang umum dipakai rumah sakit di Indonesia; ikuti SPO fasilitas." />
    </div>
  )
}
