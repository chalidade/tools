import { useState } from 'react'
import { CopyButton } from '@/components/tool/CopyButton'
import { Field, fmt, num } from '@/components/tool/Form'
import { MedDisclaimer } from '@/components/tool/MedDisclaimer'
import { useT } from '@/lib/i18n'
import { SCORES, news2 } from './scores'

const TONE = ['border-emerald-500/50 bg-emerald-500/10', 'border-amber-500/50 bg-amber-500/10', 'border-red-500/50 bg-red-500/10']

export default function SkorKlinis() {
  const t = useT()
  const [tab, setTab] = useState('gcs')
  const [ans, setAns] = useState<Record<string, number>>({})
  const [v, setV] = useState({ rr: '18', spo2: '96', sbp: '120', hr: '80', temp: '37' })
  const [scale2, setScale2] = useState(false)
  const [oxygen, setOxygen] = useState(false)
  const [cvpu, setCvpu] = useState(false)

  const score = SCORES.find((s) => s.id === tab)
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-1.5">
        {[...SCORES.map((s) => s.id), 'news2'].map((id) => (
          <button key={id} type="button" onClick={() => setTab(id)} className={`rounded-lg border px-3 py-1.5 text-sm font-medium ${tab === id ? 'bg-brand-fill text-brand-ink border-transparent' : 'hover:bg-muted'}`}>
            {SCORES.find((s) => s.id === id)?.name ?? 'NEWS2'}
          </button>
        ))}
      </div>
      {score ? (
        (() => {
          const k = (id: string) => `${score.id}:${id}`
          const done = score.items.every((it) => ans[k(it.id)] !== undefined)
          const total = score.items.reduce((a, it) => a + (it.opts[ans[k(it.id)] ?? (score.id === 'gcs' ? -1 : 0)]?.pts ?? 0), 0)
          const band = score.band(total)
          const shown = score.id === 'gcs' ? done : true
          const gcsText = score.id === 'gcs' && done ? ` (E${score.items[0].opts[ans[k('e')]].pts}V${score.items[1].opts[ans[k('v')]].pts}M${score.items[2].opts[ans[k('m')]].pts})` : ''
          const summary = `${score.name} = ${fmt(total, 1)}${gcsText}: ${t(...band.label)}`
          return (
            <>
              <p className="text-sm text-muted-foreground">{t(...score.what)}</p>
              <div className="space-y-2">
                {score.items.map((it) => (
                  <div key={it.id} className="flex flex-wrap items-center gap-2 rounded-xl border p-3">
                    <span className="min-w-0 flex-1 text-sm">{t(...it.q)}</span>
                    <div className="flex flex-wrap gap-1">
                      {it.opts.map((o, j) => {
                        const on = (ans[k(it.id)] ?? (score.id === 'gcs' ? -1 : 0)) === j
                        return (
                          <button key={j} type="button" onClick={() => setAns({ ...ans, [k(it.id)]: j })} className={`rounded-lg border px-2.5 py-1.5 text-xs ${on ? 'bg-brand-fill text-brand-ink border-transparent' : 'hover:bg-muted'}`}>
                            {t(...o.label)} <b>{o.pts > 0 && it.opts.length === 2 ? `+${o.pts}` : o.pts}</b>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                ))}
              </div>
              {shown ? (
                <div className={`flex items-start gap-3 rounded-xl border p-4 ${TONE[band.level]}`}>
                  <div className="flex-1">
                    <p className="text-3xl font-bold">{fmt(total, 1)}<span className="text-base font-medium">{gcsText}</span></p>
                    <p className="text-sm">{t(...band.label)}</p>
                  </div>
                  <CopyButton text={summary} />
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">{t('Pilih ketiga komponen.', 'Pick all three components.')}</p>
              )}
              <MedDisclaimer source={score.source} />
            </>
          )
        })()
      ) : (
        (() => {
          const r = news2({ rr: num(v.rr), spo2: num(v.spo2), scale2, oxygen, sbp: num(v.sbp), hr: num(v.hr), cvpu, temp: num(v.temp) })
          const LBL: Record<string, string> = { rr: t('Napas', 'Resp. rate'), spo2: 'SpO₂', o2: 'O₂', sbp: t('Sistolik', 'Systolic'), hr: t('Nadi', 'Pulse'), cvpu: 'ACVPU', temp: t('Suhu', 'Temp') }
          return (
            <>
              <p className="text-sm text-muted-foreground">{t('National Early Warning Score 2: deteksi dini perburukan pasien dewasa.', 'National Early Warning Score 2: early detection of deterioration in adults.')}</p>
              <div className="grid gap-3 sm:grid-cols-5">
                <Field label={t('Napas (×/menit)', 'Resp. rate (/min)')} value={v.rr} onChange={(x) => setV({ ...v, rr: x })} />
                <Field label="SpO₂ (%)" value={v.spo2} onChange={(x) => setV({ ...v, spo2: x })} />
                <Field label={t('TD sistolik', 'Systolic BP')} value={v.sbp} onChange={(x) => setV({ ...v, sbp: x })} />
                <Field label={t('Nadi (×/menit)', 'Pulse (/min)')} value={v.hr} onChange={(x) => setV({ ...v, hr: x })} />
                <Field label={t('Suhu (°C)', 'Temp (°C)')} value={v.temp} onChange={(x) => setV({ ...v, temp: x })} />
              </div>
              <div className="flex flex-wrap gap-4 text-sm">
                <label className="flex items-center gap-2"><input type="checkbox" checked={oxygen} onChange={(e) => setOxygen(e.target.checked)} />{t('Memakai oksigen', 'On supplemental oxygen')}</label>
                <label className="flex items-center gap-2"><input type="checkbox" checked={cvpu} onChange={(e) => setCvpu(e.target.checked)} />{t('Bingung baru / respons suara / nyeri / tidak respons (CVPU)', 'New confusion / voice / pain / unresponsive (CVPU)')}</label>
                <label className="flex items-center gap-2"><input type="checkbox" checked={scale2} onChange={(e) => setScale2(e.target.checked)} />{t('Skala SpO₂ 2 (gagal napas hiperkapnia, target 88–92%)', 'SpO₂ scale 2 (hypercapnic failure, target 88–92%)')}</label>
              </div>
              <div className="grid grid-cols-7 gap-1 text-center text-xs">
                {Object.entries(r.parts).map(([k, p]) => (
                  <div key={k} className={`rounded-lg border p-2 ${p === 3 ? 'border-red-500/60 bg-red-500/10' : p ? 'border-amber-500/50 bg-amber-500/10' : ''}`}>
                    <div className="text-muted-foreground">{LBL[k]}</div>
                    <div className="text-lg font-semibold">{p}</div>
                  </div>
                ))}
              </div>
              <div className={`flex items-start gap-3 rounded-xl border p-4 ${TONE[r.risk.level]}`}>
                <div className="flex-1">
                  <p className="text-3xl font-bold">NEWS2 {r.total}</p>
                  <p className="text-sm">{t(...r.risk.label)}</p>
                </div>
                <CopyButton text={`NEWS2 = ${r.total}: ${t(...r.risk.label)}`} />
              </div>
              <MedDisclaimer source="Royal College of Physicians. National Early Warning Score (NEWS) 2, 2017." />
            </>
          )
        })()
      )}
    </div>
  )
}
