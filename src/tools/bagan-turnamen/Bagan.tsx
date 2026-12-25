import { useState } from 'react'
import { Printer, Shuffle, Trophy } from 'lucide-react'
import { Field, Note, inputCls } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { escapeHtml, printHtml } from '@/lib/ledger'
import { useSaved } from '@/lib/use-saved'
import { cn } from '@/lib/utils'
import { useT } from '@/lib/i18n'
import { knockout, roundRobin, standings, type KoMatch } from './bracket'

// Tournament draws for a club day, school cup or e-sport night: single
// elimination (seeded, byes for the top seeds, tap a name to advance it) or
// a round-robin league (every pairing per matchday, scores → standings with
// points for a win/draw). Shuffle for a random draw; print the bracket or
// the schedule and table.

interface State {
  name: string
  mode: 'ko' | 'rr'
  names: string
  picks: Record<string, number>
  scores: Record<string, [string, string]>
  win: string
  draw: string
  twice: boolean
}

export default function Bagan() {
  const t = useT()
  const [s, setS] = useSaved<State>('bagan-turnamen', () => ({ name: '', mode: 'ko', names: 'Garuda FC\nElang Muda\nPersada\nBintang Timur\nTunas Jaya\nSatria\nRajawali', picks: {}, scores: {}, win: '3', draw: '1', twice: false }))
  const [tab, setTab] = useState<'matches' | 'table'>('matches')
  const players = s.names.split('\n').map((x) => x.trim()).filter(Boolean)
  const n = players.length
  const pn = (i: number | null | undefined) => (i === null ? t('(bye)', '(bye)') : i === undefined ? '…' : players[i] ?? '?')
  const setNames = (v: string) => setS({ ...s, names: v, picks: {}, scores: {} })
  const shuffle = () => {
    const a = players.slice()
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[a[i], a[j]] = [a[j], a[i]]
    }
    setNames(a.join('\n'))
  }

  const ko = s.mode === 'ko' ? knockout(n, s.picks) : []
  const champion = ko.length ? ko[ko.length - 1][0].winner : null
  const roundName = (r: number) => {
    const left = ko.length - r
    if (left === 1) return t('Final', 'Final')
    if (left === 2) return t('Semifinal', 'Semi-finals')
    if (left === 3) return t('Perempat final', 'Quarter-finals')
    return t(`Babak ${r + 1}`, `Round ${r + 1}`)
  }
  const pick = (m: KoMatch, i: number | null | undefined) => {
    if (i === null || i === undefined || m.a === undefined || m.b === undefined || m.a === null || m.b === null) return
    // A later pick for a player who no longer reaches that match is ignored by knockout().
    setS({ ...s, picks: { ...s.picks, [m.key]: i } })
  }

  const rrRounds = s.mode === 'rr' ? roundRobin(n) : []
  const legs = s.twice ? [...rrRounds, ...rrRounds.map((r) => r.map(([a, b]) => [b, a] as [number, number]))] : rrRounds
  const mkey = (r: number, a: number, b: number) => `${r}:${a}:${b}`
  const results = legs.flatMap((r, ri) =>
    r.flatMap(([a, b]) => {
      const sc = s.scores[mkey(ri, a, b)]
      return sc && sc[0] !== '' && sc[1] !== '' ? [{ a, b, sa: Number(sc[0]) || 0, sb: Number(sc[1]) || 0 }] : []
    }),
  )
  const table = s.mode === 'rr' ? standings(n, results, Number(s.win) || 0, Number(s.draw) || 0) : []
  const title = s.name || t('Turnamen', 'Tournament')

  const print = () => {
    if (s.mode === 'ko') {
      const cols = ko.map((r, ri) => `<div class="col"><h3>${roundName(ri)}</h3>${r.map((m) => `<div class="m"><div class="${m.winner !== null && m.winner === m.a ? 'w' : ''}">${escapeHtml(pn(m.a))}</div><div class="${m.winner !== null && m.winner === m.b ? 'w' : ''}">${escapeHtml(pn(m.b))}</div></div>`).join('')}</div>`).join('')
      printHtml(title, `<style>@page{size:landscape}.br{display:flex;gap:18px}.col{flex:1;display:flex;flex-direction:column;justify-content:space-around}.col h3{font-size:12px;text-align:center;margin:0 0 6px}.m{border:1px solid #888;margin:6px 0;font-size:12px}.m div{padding:4px 6px}.m div+div{border-top:1px solid #ccc}.w{font-weight:700;background:#eee}</style><h1>${escapeHtml(title)}</h1><div class="br">${cols}<div class="col"><h3>${t('Juara', 'Champion')}</h3><div class="m"><div class="w">${champion !== null ? escapeHtml(pn(champion)) : '…'}</div></div></div></div>`)
    } else {
      const sched = legs.map((r, ri) => `<h3>${t('Pekan', 'Matchday')} ${ri + 1}</h3><table><tbody>${r.map(([a, b]) => { const sc = s.scores[mkey(ri, a, b)]; return `<tr><td>${escapeHtml(pn(a))}</td><td class="n">${sc?.[0] ?? ''} – ${sc?.[1] ?? ''}</td><td>${escapeHtml(pn(b))}</td></tr>` }).join('')}</tbody></table>`).join('')
      const tbl = `<table><thead><tr><th>#</th><th>${t('Tim', 'Team')}</th><th class="n">M</th><th class="n">${t('M', 'W')}</th><th class="n">S</th><th class="n">K</th><th class="n">${t('SG', 'GD')}</th><th class="n">${t('Poin', 'Pts')}</th></tr></thead><tbody>${table.map((r, i) => `<tr><td>${i + 1}</td><td>${escapeHtml(pn(r.i))}</td><td class="n">${r.p}</td><td class="n">${r.w}</td><td class="n">${r.d}</td><td class="n">${r.l}</td><td class="n">${r.gf - r.ga}</td><td class="n"><b>${r.pts}</b></td></tr>`).join('')}</tbody></table>`
      printHtml(title, `<h1>${escapeHtml(title)}</h1><h2>${t('Klasemen', 'Standings')}</h2>${tbl}<h2>${t('Jadwal & hasil', 'Fixtures & results')}</h2>${sched}`)
    }
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-4 lg:grid-cols-[18rem_1fr]">
        <div className="space-y-3">
          <Field label={t('Nama turnamen', 'Tournament name')} numeric={false} value={s.name} onChange={(v) => setS({ ...s, name: v })} />
          <Segmented label={t('Sistem', 'Format')} value={s.mode} onChange={(v) => setS({ ...s, mode: v })} options={[{ value: 'ko', label: t('Gugur', 'Knockout') }, { value: 'rr', label: t('Setengah kompetisi', 'Round robin') }]} />
          <label className="block space-y-1 text-xs font-medium text-muted-foreground">{t(`Peserta (${n}) — satu per baris, urutan = unggulan`, `Entrants (${n}) — one per line, order = seeding`)}<textarea rows={10} className={inputCls} value={s.names} onChange={(e) => setNames(e.target.value)} /></label>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={shuffle} className="inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-sm"><Shuffle className="size-4" />{t('Acak undian', 'Random draw')}</button>
            <button type="button" onClick={print} disabled={n < 2} className="inline-flex h-9 items-center gap-2 rounded-lg bg-brand-fill px-3 text-sm font-medium text-brand-ink disabled:opacity-50"><Printer className="size-4" />{t('Cetak', 'Print')}</button>
          </div>
          {s.mode === 'rr' && (
            <div className="grid grid-cols-2 gap-2">
              <Field label={t('Poin menang', 'Win points')} value={s.win} onChange={(v) => setS({ ...s, win: v })} />
              <Field label={t('Poin seri', 'Draw points')} value={s.draw} onChange={(v) => setS({ ...s, draw: v })} />
              <label className="col-span-2 flex items-center gap-2 text-sm"><input type="checkbox" checked={s.twice} onChange={(e) => setS({ ...s, twice: e.target.checked, scores: {} })} />{t('Kandang & tandang (kompetisi penuh)', 'Home and away (double round robin)')}</label>
            </div>
          )}
        </div>

        <div className="min-w-0">
          {n < 2 && <p className="text-sm text-muted-foreground">{t('Isi minimal dua peserta.', 'Enter at least two entrants.')}</p>}
          {s.mode === 'ko' && n >= 2 && (
            <div className="space-y-3">
              {champion !== null && <p className="inline-flex items-center gap-2 rounded-lg bg-brand-fill px-3 py-1.5 font-semibold text-brand-ink"><Trophy className="size-4" />{t('Juara', 'Champion')}: {pn(champion)}</p>}
              <div className="flex gap-3 overflow-x-auto pb-2">
                {ko.map((r, ri) => (
                  <div key={ri} className="flex min-w-44 flex-1 flex-col justify-around gap-2">
                    <p className="text-center text-xs font-medium text-muted-foreground">{roundName(ri)}</p>
                    {r.map((m) => (
                      <div key={m.key} className="overflow-hidden rounded-lg border text-sm">
                        {[m.a, m.b].map((p, side) => (
                          <button key={side} type="button" onClick={() => pick(m, p)} disabled={p === null || p === undefined || m.a === null || m.b === null || m.a === undefined || m.b === undefined} className={cn('block w-full truncate px-2 py-1.5 text-left', side && 'border-t', m.winner !== null && m.winner === p ? 'bg-brand-fill font-semibold text-brand-ink' : 'hover:bg-muted', (p === null || p === undefined) && 'text-muted-foreground')}>
                            {pn(p)}
                          </button>
                        ))}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
              <p className="text-xs text-muted-foreground">{t('Ketuk nama pemenang tiap pertandingan untuk memajukannya. Peserta teratas mendapat bye bila jumlah peserta bukan 2, 4, 8, 16….', 'Tap the winner of each match to move them on. Top seeds get byes when the count is not 2, 4, 8, 16….')}</p>
            </div>
          )}
          {s.mode === 'rr' && n >= 2 && (
            <div className="space-y-3">
              <Segmented label={t('Lihat', 'View')} value={tab} onChange={setTab} options={[{ value: 'matches', label: t('Jadwal & skor', 'Fixtures & scores') }, { value: 'table', label: t('Klasemen', 'Standings') }]} />
              {tab === 'matches' ? (
                <div className="grid gap-3 sm:grid-cols-2">
                  {legs.map((r, ri) => (
                    <div key={ri} className="rounded-xl border p-3">
                      <p className="mb-2 text-xs font-medium text-muted-foreground">{t('Pekan', 'Matchday')} {ri + 1}</p>
                      {r.map(([a, b]) => {
                        const k = mkey(ri, a, b)
                        const sc = s.scores[k] ?? ['', '']
                        const set = (side: 0 | 1, v: string) => setS({ ...s, scores: { ...s.scores, [k]: side ? [sc[0], v.replace(/\D/g, '')] : [v.replace(/\D/g, ''), sc[1]] } })
                        return (
                          <div key={k} className="grid grid-cols-[1fr_2.5rem_2.5rem_1fr] items-center gap-1.5 py-1 text-sm">
                            <span className="truncate text-right">{pn(a)}</span>
                            <input className={`${inputCls} h-8 px-1 text-center`} inputMode="numeric" value={sc[0]} onChange={(e) => set(0, e.target.value)} aria-label={t(`Skor ${pn(a)}`, `${pn(a)} score`)} />
                            <input className={`${inputCls} h-8 px-1 text-center`} inputMode="numeric" value={sc[1]} onChange={(e) => set(1, e.target.value)} aria-label={t(`Skor ${pn(b)}`, `${pn(b)} score`)} />
                            <span className="truncate">{pn(b)}</span>
                          </div>
                        )
                      })}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[480px] text-sm">
                    <thead className="text-left text-xs text-muted-foreground"><tr><th className="py-1">#</th><th>{t('Tim', 'Team')}</th><th className="text-right">{t('Main', 'P')}</th><th className="text-right">{t('M', 'W')}</th><th className="text-right">{t('S', 'D')}</th><th className="text-right">{t('K', 'L')}</th><th className="text-right">{t('Gol', 'GF:GA')}</th><th className="text-right">{t('SG', 'GD')}</th><th className="text-right">{t('Poin', 'Pts')}</th></tr></thead>
                    <tbody className="divide-y tabular-nums">
                      {table.map((r, i) => <tr key={r.i} className={i === 0 && r.p ? 'font-semibold' : ''}><td className="py-1">{i + 1}</td><td>{pn(r.i)}</td><td className="text-right">{r.p}</td><td className="text-right">{r.w}</td><td className="text-right">{r.d}</td><td className="text-right">{r.l}</td><td className="text-right">{r.gf}:{r.ga}</td><td className="text-right">{r.gf - r.ga > 0 ? '+' : ''}{r.gf - r.ga}</td><td className="text-right">{r.pts}</td></tr>)}
                    </tbody>
                  </table>
                  <p className="mt-2 text-xs text-muted-foreground">{t('Urutan: poin, selisih gol, gol memasukkan. Aturan tiebreak lain (head to head) sesuaikan dengan peraturan turnamenmu.', 'Order: points, goal difference, goals scored. Apply other tiebreaks (head to head) by your tournament’s rules.')}</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      <Note>{t('Bagan dan skor tersimpan di perangkat ini. Mengubah daftar peserta mengulang bagan dari awal.', 'The draw and scores stay on this device. Editing the entrants starts the draw again.')}</Note>
    </div>
  )
}
