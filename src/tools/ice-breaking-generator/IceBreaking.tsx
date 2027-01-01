import { useState } from 'react'
import { Dices, Printer } from 'lucide-react'
import { Note } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { escapeHtml, printHtml } from '@/lib/ledger'
import { useT } from '@/lib/i18n'
import { randomInt } from '@/tools/undian/draw'
import { GAMES, type Game } from './games'

// Ice-breaker picker: time available, group size, room or online and the
// energy wanted → matching activities, a random pick, steps and what to
// prepare; a set of games can be printed as a facilitator's sheet.

export default function IceBreaking() {
  const t = useT()
  const [mins, setMins] = useState('10')
  const [size, setSize] = useState('20')
  const [where, setWhere] = useState<'any' | 'room' | 'online'>('any')
  const [energy, setEnergy] = useState<'any' | '1' | '2' | '3'>('any')
  const [pick, setPick] = useState<string | null>(null)
  const n = Number(size) || 0, m = Number(mins) || 0
  const list = GAMES.filter((g) => (!m || g.min <= m) && (!n || (n >= g.size[0] && n <= g.size[1])) && (where === 'any' || g.where === 'both' || g.where === where) && (energy === 'any' || String(g.energy) === energy))
  const chosen = GAMES.find((g) => g.id === pick)
  const roll = () => { if (!list.length) return; let k = randomInt(list.length); if (list.length > 1 && list[k].id === pick) k = (k + 1) % list.length; setPick(list[k].id) }
  const en = ['', t('tenang', 'calm'), t('sedang', 'medium'), t('heboh', 'lively')]
  const wh = (g: Game) => (g.where === 'both' ? t('tatap muka & online', 'in person & online') : g.where === 'room' ? t('tatap muka', 'in person') : t('online', 'online'))
  const card = (g: Game) => (
    <div className="space-y-2 rounded-xl border p-4">
      <div className="flex flex-wrap items-baseline gap-2"><h3 className="text-lg font-semibold">{t(...g.name)}</h3><span className="text-xs text-muted-foreground">{g.min}–{g.max} {t('menit', 'min')} · {g.size[0]}–{g.size[1]} {t('orang', 'people')} · {en[g.energy]} · {wh(g)}</span></div>
      <p className="text-sm"><b>{t('Tujuan', 'Goal')}:</b> {t(...g.goal)} · <b>{t('Perlu', 'Needs')}:</b> {t(...g.need)}</p>
      <ol className="list-decimal space-y-1 pl-5 text-sm">{g.steps.map((s, i) => <li key={i}>{t(...s)}</li>)}</ol>
    </div>
  )
  const print = () => printHtml(t('Ice breaking', 'Ice-breakers'), `<h1>${escapeHtml(t('Ice Breaking', 'Ice-breakers'))}</h1>${list.map((g) => `<div style="break-inside:avoid;margin-bottom:12px"><h2 style="margin:0">${escapeHtml(t(...g.name))}</h2><p style="margin:2px 0;color:#555">${g.min}–${g.max} ${escapeHtml(t('menit', 'min'))} · ${g.size[0]}–${g.size[1]} ${escapeHtml(t('orang', 'people'))} · ${escapeHtml(en[g.energy])} · ${escapeHtml(wh(g))}</p><p style="margin:2px 0"><b>${escapeHtml(t('Tujuan', 'Goal'))}:</b> ${escapeHtml(t(...g.goal))} · <b>${escapeHtml(t('Perlu', 'Needs'))}:</b> ${escapeHtml(t(...g.need))}</p><ol>${g.steps.map((s) => `<li>${escapeHtml(t(...s))}</li>`).join('')}</ol></div>`).join('')}`)

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end gap-4">
        <label className="space-y-1 text-sm"><span>{t('Waktu tersedia (menit)', 'Time available (min)')}</span><input className="h-10 w-24 rounded-lg border bg-background px-3" inputMode="numeric" value={mins} onChange={(e) => setMins(e.target.value)} /></label>
        <label className="space-y-1 text-sm"><span>{t('Jumlah peserta', 'Group size')}</span><input className="h-10 w-24 rounded-lg border bg-background px-3" inputMode="numeric" value={size} onChange={(e) => setSize(e.target.value)} /></label>
        <Segmented label={t('Tempat', 'Setting')} value={where} options={[{ value: 'any', label: t('semua', 'any') }, { value: 'room', label: t('tatap muka', 'in person') }, { value: 'online', label: 'online' }]} onChange={(v) => setWhere(v as typeof where)} />
        <Segmented label={t('Energi', 'Energy')} value={energy} options={[{ value: 'any', label: t('semua', 'any') }, { value: '1', label: en[1] }, { value: '2', label: en[2] }, { value: '3', label: en[3] }]} onChange={(v) => setEnergy(v as typeof energy)} />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={roll} disabled={!list.length} className="inline-flex h-11 items-center gap-2 rounded-lg bg-brand-fill px-5 font-medium text-brand-ink disabled:opacity-40"><Dices className="size-5" />{t('Pilihkan acak', 'Pick one for me')}</button>
        <span className="text-sm text-muted-foreground">{t(`${list.length} permainan cocok`, `${list.length} activities match`)}</span>
        <button type="button" onClick={print} disabled={!list.length} className="ml-auto inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm disabled:opacity-40"><Printer className="size-4" />{t('Cetak daftar', 'Print list')}</button>
      </div>
      {chosen && <div className="rounded-2xl border-2 border-brand-2 p-1">{card(chosen)}</div>}
      <div className="grid gap-2 sm:grid-cols-2">{list.filter((g) => g.id !== pick).map((g) => <button key={g.id} type="button" onClick={() => setPick(g.id)} className="rounded-xl border p-3 text-left text-sm hover:border-brand-2"><div className="font-medium">{t(...g.name)}</div><div className="text-xs text-muted-foreground">{g.min}–{g.max} {t('mnt', 'min')} · {en[g.energy]} · {t(...g.goal)}</div></button>)}</div>
      {!list.length && <p className="text-sm text-muted-foreground">{t('Tidak ada yang cocok; longgarkan waktu atau jumlah peserta.', 'Nothing matches; allow more time or change the group size.')}</p>}
      <Note>{t(`${GAMES.length} permainan pembuka yang umum dipakai, ditulis ulang dengan kata-kata kami. Waktu = minimal yang dibutuhkan; untuk kelompok besar, pecah dulu menjadi kelompok kecil.`, `${GAMES.length} widely used warm-ups, written up in our own words. Time = the minimum needed; split large groups into smaller ones first.`)}</Note>
    </div>
  )
}
