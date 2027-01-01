import { useMemo, useState } from 'react'
import { Plus, Star, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Segmented } from '@/components/tool/Segmented'
import { locale, useT } from '@/lib/i18n'
import { rowId, useSaved } from '@/lib/use-saved'
import { ACTIVITY, MEALS, dayTotal, favourites, logNutrients, target, week, type Goal, type Log, type Nutrients } from './calc'
import { FOODS, GROUPS, foodById, type Food } from './foods'

interface Profile {
  male: boolean
  age: number
  kg: number
  cm: number
  activity: number
  goal: Goal
  /** Manual target; 0 = use the computed one. */
  manual: number
}
interface Store {
  profile: Profile
  logs: Log[]
}

const field = 'block w-full rounded-lg border bg-background px-3 py-2 text-sm'
const pad = (n: number) => String(n).padStart(2, '0')
const dayKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const r1 = (n: number) => Math.round(n * 10) / 10
const num = (s: string) => {
  const n = parseFloat(s.replace(',', '.'))
  return Number.isFinite(n) && n >= 0 ? n : 0
}

export default function Kalori() {
  const t = useT()
  const [store, setStore] = useSaved<Store>(
    'tools:kalori',
    () => ({ profile: { male: true, age: 30, kg: 65, cm: 168, activity: 1.375, goal: 'keep' as Goal, manual: 0 }, logs: [] }),
    (s, blank) => {
      const x = s as Partial<Store> | null
      return { profile: { ...blank.profile, ...x?.profile }, logs: Array.isArray(x?.logs) ? x.logs : [] }
    },
  )
  const [tab, setTab] = useState<'log' | 'week' | 'goal'>('log')
  const [day, setDay] = useState(() => dayKey(new Date()))
  const [meal, setMeal] = useState<Log['meal']>('breakfast')
  const [q, setQ] = useState('')
  const [pick, setPick] = useState<string>('')
  const [qty, setQty] = useState('1')
  const [unitIdx, setUnitIdx] = useState(0)
  const [custom, setCustom] = useState({ name: '', kcal: '', protein: '', carb: '', fat: '' })

  const { profile: p, logs } = store
  const computed = target(p.kg, p.cm, p.age, p.male, p.activity, p.goal)
  const goal = p.manual > 0 ? p.manual : computed
  const total = dayTotal(logs, day, FOODS)
  const dayLogs = logs.filter((l) => l.day === day)
  const wk = useMemo(() => week(logs, day, FOODS), [logs, day])
  const favs = useMemo(() => favourites(logs), [logs])
  const food = pick ? foodById(pick) : undefined
  const unit = food ? (unitIdx === 0 ? ([t('gram', 'gram'), 'gram', 1] as const) : food.units[unitIdx - 1]) : undefined
  const grams = unit ? num(qty) * unit[2] : 0

  const results = useMemo(() => {
    const w = q.trim().toLowerCase()
    return FOODS.filter((f) => !w || f.name[0].toLowerCase().includes(w) || f.name[1].toLowerCase().includes(w)).slice(0, 40)
  }, [q])

  const update = (patch: Partial<Profile>) => setStore((s) => ({ ...s, profile: { ...s.profile, ...patch } }))
  const addLog = (l: Omit<Log, 'id' | 'day' | 'meal'>) => setStore((s) => ({ ...s, logs: [...s.logs, { ...l, id: rowId(), day, meal }].slice(-3000) }))
  const removeLog = (id: string) => setStore((s) => ({ ...s, logs: s.logs.filter((l) => l.id !== id) }))
  const choose = (f: Food) => {
    setPick(f.id)
    setUnitIdx(f.units.length ? 1 : 0)
    setQty('1')
  }
  const addPicked = () => {
    if (!food || grams <= 0) return
    addLog({ foodId: food.id, grams })
    setPick('')
  }
  const addCustom = () => {
    const kcal = num(custom.kcal)
    if (!custom.name.trim() || kcal <= 0) return
    addLog({ foodId: `custom:${custom.name.trim()}`, name: custom.name.trim(), grams: 100, per100: { kcal, protein: num(custom.protein), carb: num(custom.carb), fat: num(custom.fat) } })
    setCustom({ name: '', kcal: '', protein: '', carb: '', fat: '' })
  }
  const label = (l: { foodId: string; name?: string }) => {
    if (l.name) return l.name
    const f = foodById(l.foodId)
    return f ? t(f.name[0], f.name[1]) : l.foodId
  }

  const pct = goal > 0 ? total.kcal / goal : 0
  const maxWeek = Math.max(goal, ...wk.map((d) => d.kcal), 1)
  const avg = wk.filter((d) => d.kcal > 0)
  const avgKcal = avg.length ? avg.reduce((s, d) => s + d.kcal, 0) / avg.length : 0
  const dayName = (k: string) => new Date(+k.slice(0, 4), +k.slice(5, 7) - 1, +k.slice(8)).toLocaleDateString(locale(), { weekday: 'short' })
  const macro = (n: Nutrients) => `${t('P', 'P')} ${r1(n.protein)} g · ${t('K', 'C')} ${r1(n.carb)} g · ${t('L', 'F')} ${r1(n.fat)} g`

  return (
    <div className="space-y-5">
      <p className="rounded-xl border bg-muted/40 p-3 text-xs text-muted-foreground">
        {t(
          'Angka kalori di sini adalah perkiraan bulat yang disusun sendiri untuk makanan sehari-hari (bandingkan dengan Tabel Komposisi Pangan Indonesia, Kemenkes). Masakan nyata beda-beda menurut resep, minyak, dan porsi. Bukan nasihat medis atau diet; untuk kondisi tertentu tanyakan dokter atau ahli gizi.',
          'Calorie figures here are rounded estimates compiled by hand for everyday foods (compare with the Indonesian Food Composition Table from the Ministry of Health). Real dishes vary with recipe, oil and portion. This is not medical or diet advice; for any condition ask a doctor or dietitian.',
        )}
      </p>
      <Segmented
        label={t('Bagian', 'Section')}
        value={tab}
        onChange={setTab}
        options={[
          { value: 'log', label: t('Catat', 'Log') },
          { value: 'week', label: t('Minggu ini', 'Week') },
          { value: 'goal', label: t('Target', 'Goal') },
        ]}
      />

      {tab === 'goal' && (
        <div className="space-y-4 rounded-2xl border bg-card p-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <Segmented label={t('Jenis kelamin', 'Sex')} value={p.male ? 'm' : 'f'} onChange={(v) => update({ male: v === 'm' })} options={[{ value: 'm', label: t('Laki-laki', 'Male') }, { value: 'f', label: t('Perempuan', 'Female') }]} />
            <Segmented label={t('Tujuan', 'Goal')} value={p.goal} onChange={(v) => update({ goal: v })} options={[{ value: 'lose', label: t('Turun', 'Lose') }, { value: 'keep', label: t('Jaga', 'Maintain') }, { value: 'gain', label: t('Naik', 'Gain') }]} />
            {(
              [
                ['age', t('Usia (tahun)', 'Age (years)')],
                ['kg', t('Berat (kg)', 'Weight (kg)')],
                ['cm', t('Tinggi (cm)', 'Height (cm)')],
              ] as const
            ).map(([k, l]) => (
              <label key={k} className="block space-y-1 text-xs font-medium text-muted-foreground">
                {l}
                <input className={field} inputMode="decimal" value={p[k]} onChange={(e) => update({ [k]: num(e.target.value) })} />
              </label>
            ))}
            <label className="block space-y-1 text-xs font-medium text-muted-foreground">
              {t('Aktivitas', 'Activity')}
              <select className={field} value={p.activity} onChange={(e) => update({ activity: +e.target.value })}>
                {ACTIVITY.map((a) => (
                  <option key={a.id} value={a.id}>{t(a.name[0], a.name[1])}</option>
                ))}
              </select>
            </label>
          </div>
          <p className="text-sm">
            {t('Target dari rumus Mifflin-St Jeor', 'Target from the Mifflin-St Jeor formula')}: <b>{computed} kkal/{t('hari', 'day')}</b>
          </p>
          <label className="block space-y-1 text-xs font-medium text-muted-foreground">
            {t('Atau isi target sendiri (kkal, kosong = pakai hitungan)', 'Or set your own target (kcal, empty = use the calculation)')}
            <input className={field} inputMode="numeric" value={p.manual || ''} onChange={(e) => update({ manual: Math.round(num(e.target.value)) })} />
          </label>
          <p className="text-xs text-muted-foreground">{t('Menurunkan berat memakai −500 kkal dan menaikkan +300 kkal, tidak pernah di bawah 1.500 (pria) / 1.200 (wanita).', 'Losing uses −500 kcal and gaining +300 kcal, never below 1,500 (men) / 1,200 (women).')}</p>
        </div>
      )}

      {tab === 'week' && (
        <div className="space-y-3 rounded-2xl border bg-card p-4">
          <p className="text-sm">
            {t('Rata-rata hari yang dicatat', 'Average of logged days')}: <b>{Math.round(avgKcal)} kkal</b> · {t('target', 'target')} {goal}
          </p>
          <div className="flex h-40 items-end gap-2" role="img" aria-label={t('Kalori 7 hari terakhir', 'Calories, last 7 days')}>
            {wk.map((d) => (
              <button key={d.day} type="button" onClick={() => { setDay(d.day); setTab('log') }} className="flex h-full flex-1 flex-col justify-end gap-1 text-center text-[10px]">
                <span className="tabular-nums text-muted-foreground">{Math.round(d.kcal) || ''}</span>
                <span className={`w-full rounded-t ${d.kcal > goal ? 'bg-destructive/70' : 'bg-brand-2'}`} style={{ height: `${(d.kcal / maxWeek) * 100}%` }} />
                <span className={d.day === day ? 'font-bold' : ''}>{dayName(d.day)}</span>
              </button>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">{t('Ketuk batang untuk membuka harinya.', 'Tap a bar to open that day.')}</p>
        </div>
      )}

      {tab === 'log' && (
        <>
          <div className="flex flex-wrap items-end gap-3">
            <label className="block space-y-1 text-xs font-medium text-muted-foreground">
              {t('Tanggal', 'Date')}
              <input type="date" className={field} value={day} onChange={(e) => e.target.value && setDay(e.target.value)} />
            </label>
            <div className="min-w-48 flex-1 space-y-1">
              <div className="flex justify-between text-sm">
                <span><b className="tabular-nums">{Math.round(total.kcal)}</b> / {goal} kkal</span>
                <span className="text-muted-foreground">{goal - total.kcal >= 0 ? t(`sisa ${Math.round(goal - total.kcal)}`, `${Math.round(goal - total.kcal)} left`) : t(`lebih ${Math.round(total.kcal - goal)}`, `${Math.round(total.kcal - goal)} over`)}</span>
              </div>
              <div className="h-2.5 overflow-hidden rounded-full bg-muted"><div className={`h-full ${pct > 1 ? 'bg-destructive' : 'bg-brand-2'}`} style={{ width: `${Math.min(100, pct * 100)}%` }} /></div>
              <p className="text-xs text-muted-foreground">{macro(total)}</p>
            </div>
          </div>

          <div className="space-y-3 rounded-2xl border bg-card p-4">
            <Segmented label={t('Waktu makan', 'Meal')} value={meal} onChange={setMeal} options={MEALS.map((m) => ({ value: m.id, label: t(m.name[0], m.name[1]) }))} />
            {favs.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                <Star className="size-4 text-muted-foreground" aria-label={t('Favorit', 'Favourites')} />
                {favs.map((f) => (
                  <button key={f.foodId + (f.name ?? '')} type="button" className="rounded-full border px-2.5 py-0.5 text-xs hover:bg-muted" onClick={() => addLog({ foodId: f.foodId, name: f.name, per100: f.per100, grams: f.grams })}>
                    + {label(f)} ({Math.round(f.grams)} g)
                  </button>
                ))}
              </div>
            )}
            <input className={field} value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('Cari makanan (nasi, tempe, bakso…)', 'Search food (rice, tempeh, meatball…)')} aria-label={t('Cari makanan', 'Search food')} />
            {food ? (
              <div className="space-y-3 rounded-xl border p-3">
                <p className="text-sm font-medium">{t(food.name[0], food.name[1])} <span className="font-normal text-muted-foreground">· {food.kcal} kkal/100 g</span></p>
                <div className="flex flex-wrap gap-2">
                  <input className={`${field} w-24`} inputMode="decimal" value={qty} onChange={(e) => setQty(e.target.value)} aria-label={t('Jumlah', 'Amount')} />
                  <select className={`${field} w-auto`} value={unitIdx} onChange={(e) => setUnitIdx(+e.target.value)} aria-label={t('Ukuran', 'Unit')}>
                    <option value={0}>gram</option>
                    {food.units.map((u, i) => (
                      <option key={u[0]} value={i + 1}>{t(u[0], u[1])} (±{u[2]} g)</option>
                    ))}
                  </select>
                </div>
                <p className="text-xs text-muted-foreground">{Math.round(grams)} g → <b>{Math.round((food.kcal * grams) / 100)} kkal</b></p>
                <div className="flex gap-2">
                  <Button size="sm" disabled={grams <= 0} onClick={addPicked}><Plus />{t('Tambah', 'Add')}</Button>
                  <Button size="sm" variant="ghost" onClick={() => setPick('')}>{t('Batal', 'Cancel')}</Button>
                </div>
              </div>
            ) : (
              <ul className="max-h-64 space-y-0.5 overflow-auto text-sm">
                {results.length === 0 && <li className="text-muted-foreground">{t('Tidak ketemu. Tambahkan sendiri di bawah.', 'Not found. Add it yourself below.')}</li>}
                {results.map((f) => (
                  <li key={f.id}>
                    <button type="button" className="flex w-full justify-between gap-2 rounded-lg px-2 py-1.5 text-left hover:bg-muted" onClick={() => choose(f)}>
                      <span>{t(f.name[0], f.name[1])} <span className="text-xs text-muted-foreground">{t(GROUPS[f.group][0], GROUPS[f.group][1])}</span></span>
                      <span className="shrink-0 tabular-nums text-muted-foreground">{f.kcal}/100 g</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <details className="text-sm">
              <summary className="cursor-pointer text-muted-foreground">{t('Makanan sendiri (dari label kemasan, per 100 g)', 'Your own food (from a package label, per 100 g)')}</summary>
              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-5">
                {(
                  [
                    ['name', t('Nama', 'Name')],
                    ['kcal', 'kkal'],
                    ['protein', t('Protein g', 'Protein g')],
                    ['carb', t('Karbo g', 'Carbs g')],
                    ['fat', t('Lemak g', 'Fat g')],
                  ] as const
                ).map(([k, l]) => (
                  <input key={k} className={field} placeholder={l} aria-label={l} inputMode={k === 'name' ? 'text' : 'decimal'} value={custom[k]} onChange={(e) => setCustom({ ...custom, [k]: e.target.value })} />
                ))}
              </div>
              <Button size="sm" className="mt-2" onClick={addCustom}><Plus />{t('Catat 100 g', 'Log 100 g')}</Button>
            </details>
          </div>

          {MEALS.map((m) => {
            const rows = dayLogs.filter((l) => l.meal === m.id)
            if (!rows.length) return null
            const sub = rows.reduce((s, l) => s + logNutrients(l, FOODS).kcal, 0)
            return (
              <div key={m.id} className="rounded-2xl border bg-card p-3">
                <p className="mb-1 flex justify-between text-sm font-semibold"><span>{t(m.name[0], m.name[1])}</span><span className="tabular-nums">{Math.round(sub)} kkal</span></p>
                <ul className="divide-y text-sm">
                  {rows.map((l) => (
                    <li key={l.id} className="flex items-center justify-between gap-2 py-1.5">
                      <span>{label(l)} <span className="text-xs text-muted-foreground">{Math.round(l.grams)} g</span></span>
                      <span className="flex items-center gap-2">
                        <span className="tabular-nums">{Math.round(logNutrients(l, FOODS).kcal)}</span>
                        <button type="button" aria-label={t('Hapus', 'Delete')} className="rounded p-1 text-muted-foreground hover:bg-muted" onClick={() => removeLog(l.id)}><Trash2 className="size-3.5" /></button>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )
          })}
        </>
      )}
    </div>
  )
}
