import { useState } from 'react'
import { Dices, Eraser, Plus, Printer, Trash2 } from 'lucide-react'
import { Field, Note, fmt, inputCls, num } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { CopyButton } from '@/components/tool/CopyButton'
import { escapeHtml, printHtml } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { useLang, useT } from '@/lib/i18n'
import { BASE_SERVINGS, DISHES, type Dish, type Ing } from './dishes'

// Weekly family menu: pick a dish for breakfast, lunch and dinner each day
// (or fill the week at random), set how many eat, and get the shopping list
// with every ingredient added up and scaled. Own dishes can be added with
// their ingredients. Print the menu for the fridge or copy the list.

const DAYS: [string, string][] = [['Senin', 'Mon'], ['Selasa', 'Tue'], ['Rabu', 'Wed'], ['Kamis', 'Thu'], ['Jumat', 'Fri'], ['Sabtu', 'Sat'], ['Minggu', 'Sun']]
const MEALS: { id: 'pagi' | 'siang' | 'malam'; label: [string, string] }[] = [
  { id: 'pagi', label: ['Sarapan', 'Breakfast'] },
  { id: 'siang', label: ['Makan siang', 'Lunch'] },
  { id: 'malam', label: ['Makan malam', 'Dinner'] },
]
const UNIT_EN: Record<string, string> = { butir: 'pcs', siung: 'cloves', sdm: 'tbsp', sdt: 'tsp', lembar: 'leaves/slices', buah: 'pcs', ikat: 'bunches', papan: 'blocks', potong: 'pieces', batang: 'stalks', ruas: 'knobs', ekor: 'fish' }

interface State {
  servings: string
  rice: boolean
  plan: Record<string, string>
  custom: (Dish & { text: string })[]
  checked: string[]
}
function parseIngs(text: string): Ing[] {
  return text
    .split('\n')
    .map((l) => l.split(/[,;\t]/).map((x) => x.trim()))
    .filter((p) => p[0])
    .map((p) => [p[0], p[0], num(p[1] ?? '') || 1, p[2] || 'buah'])
}

export default function MenuMingguan() {
  const t = useT()
  const lang = useLang()
  const [s, setS] = useSaved<State>('menu-mingguan-keluarga', () => ({ servings: '4', rice: true, plan: {}, custom: [], checked: [] }))
  const [view, setView] = useState<'menu' | 'list'>('menu')
  const [nd, setNd] = useState({ name: '', text: '' })
  const all: Dish[] = [...DISHES, ...s.custom]
  const dish = (id: string) => all.find((d) => d.id === id)
  const scale = Math.max(0.25, num(s.servings)) / BASE_SERVINGS
  const unit = (u: string) => (lang === 'en' ? UNIT_EN[u] ?? u : u)

  const fill = () => {
    const plan: Record<string, string> = { ...s.plan }
    const used = new Set(Object.values(plan))
    for (let d = 0; d < 7; d++)
      for (const m of MEALS) {
        const k = `${d}:${m.id}`
        if (plan[k]) continue
        const opts = all.filter((x) => x.meal.includes(m.id))
        const fresh = opts.filter((x) => !used.has(x.id))
        const pool = fresh.length ? fresh : opts
        const pickD = pool[Math.floor(Math.random() * pool.length)]
        if (pickD) {
          plan[k] = pickD.id
          used.add(pickD.id)
          if (used.size >= all.length) used.clear()
        }
      }
    setS({ ...s, plan, checked: [] })
  }

  // Shopping list: each planned dish's ingredients × servings, summed by name and unit.
  const list = new Map<string, { id: string; en: string; qty: number; unit: string }>()
  let riceMeals = 0
  for (const [k, id] of Object.entries(s.plan)) {
    const d = dish(id)
    if (!d) continue
    if (s.rice && !k.endsWith(':pagi') && !d.ings.some((x) => x[0] === 'beras' || x[0] === 'mi telur' || x[0] === 'roti tawar')) riceMeals++
    for (const [idn, en, q, u] of d.ings) {
      const key = `${idn}|${u}`
      const cur = list.get(key) ?? { id: idn, en, qty: 0, unit: u }
      cur.qty += q * scale
      list.set(key, cur)
    }
  }
  if (riceMeals) {
    const key = 'beras|g'
    const cur = list.get(key) ?? { id: 'beras', en: 'rice', qty: 0, unit: 'g' }
    cur.qty += riceMeals * 75 * Math.max(0.25, num(s.servings))
    list.set(key, cur)
  }
  const items = [...list.entries()].sort((a, b) => a[1].id.localeCompare(b[1].id))
  const qtyText = (q: number, u: string) => {
    if (u === 'g' && q >= 1000) return `${fmt(q / 1000, 2)} kg`
    if (u === 'ml' && q >= 1000) return `${fmt(q / 1000, 2)} l`
    const r = ['butir', 'siung', 'buah', 'ekor', 'potong', 'lembar', 'batang', 'ikat'].includes(u) ? Math.ceil(q * 2) / 2 : Math.round(q * 10) / 10
    return `${fmt(r, 1)} ${unit(u)}`
  }
  const name = (it: { id: string; en: string }) => (lang === 'en' ? it.en : it.id)
  const menuText = DAYS.map((d, di) => `*${t(d[0], d[1])}*\n${MEALS.map((m) => `${t(m.label[0], m.label[1])}: ${dish(s.plan[`${di}:${m.id}`] ?? '')?.name ?? '-'}`).join('\n')}`).join('\n\n')
  const listText = `${t('Daftar belanja', 'Shopping list')} (${s.servings} ${t('orang', 'people')})\n${items.map(([, it]) => `☐ ${name(it)} — ${qtyText(it.qty, it.unit)}`).join('\n')}`
  const print = () =>
    printHtml(
      t('Menu Mingguan', 'Weekly Menu'),
      `<style>@page{size:landscape}</style><h1>${t('Menu Mingguan', 'Weekly Menu')}</h1><table><thead><tr><th></th>${DAYS.map((d) => `<th>${t(d[0], d[1])}</th>`).join('')}</tr></thead><tbody>${MEALS.map((m) => `<tr><th>${t(m.label[0], m.label[1])}</th>${DAYS.map((_, di) => `<td>${escapeHtml(dish(s.plan[`${di}:${m.id}`] ?? '')?.name ?? '')}</td>`).join('')}</tr>`).join('')}</tbody></table><h2>${t('Daftar belanja', 'Shopping list')} (${escapeHtml(s.servings)} ${t('orang', 'people')})</h2><ul style="columns:3">${items.map(([, it]) => `<li>☐ ${escapeHtml(name(it))} — ${escapeHtml(qtyText(it.qty, it.unit))}</li>`).join('')}</ul>`,
    )

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end gap-3">
        <div className="w-36"><Field label={t('Jumlah orang', 'People')} value={s.servings} onChange={(v) => setS({ ...s, servings: v })} /></div>
        <label className="flex items-center gap-2 pb-2 text-sm"><input type="checkbox" checked={s.rice} onChange={(e) => setS({ ...s, rice: e.target.checked })} />{t('Hitung beras untuk nasi putih (siang & malam)', 'Add rice for steamed rice (lunch & dinner)')}</label>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={fill} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Dices className="size-4" />{t('Isi acak yang kosong', 'Fill empty slots at random')}</button>
        <button type="button" onClick={() => setS({ ...s, plan: {}, checked: [] })} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><Eraser className="size-4" />{t('Kosongkan', 'Clear')}</button>
        <button type="button" onClick={print} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><Printer className="size-4" />{t('Cetak menu & belanja', 'Print menu & list')}</button>
      </div>
      <Segmented label={t('Lihat', 'View')} value={view} onChange={setView} options={[{ value: 'menu', label: t('Menu', 'Menu') }, { value: 'list', label: t(`Daftar belanja (${items.length})`, `Shopping list (${items.length})`) }]} />

      {view === 'menu' ? (
        <div className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {DAYS.map((d, di) => (
              <div key={di} className="space-y-1.5 rounded-xl border p-3">
                <p className="text-sm font-semibold">{t(d[0], d[1])}</p>
                {MEALS.map((m) => (
                  <label key={m.id} className="block text-xs text-muted-foreground">{t(m.label[0], m.label[1])}
                    <select className={`${inputCls} h-9 py-1 text-sm`} value={s.plan[`${di}:${m.id}`] ?? ''} onChange={(e) => setS({ ...s, plan: { ...s.plan, [`${di}:${m.id}`]: e.target.value } })}>
                      <option value="">—</option>
                      {all.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
                    </select>
                  </label>
                ))}
              </div>
            ))}
          </div>
          <CopyButton text={menuText} label={t('Salin menu', 'Copy menu')} variant="outline" />
          <details className="rounded-xl border p-3 text-sm">
            <summary className="cursor-pointer">{t(`Masakan sendiri (${s.custom.length})`, `Your own dishes (${s.custom.length})`)}</summary>
            <div className="mt-3 space-y-3">
              {s.custom.map((c) => (
                <div key={c.id} className="flex items-start justify-between gap-2 rounded-lg bg-muted/30 p-2">
                  <div><p className="font-medium">{c.name}</p><p className="text-xs whitespace-pre-line text-muted-foreground">{c.text}</p></div>
                  <button type="button" onClick={() => setS({ ...s, custom: s.custom.filter((x) => x.id !== c.id) })} aria-label={t('Hapus', 'Delete')} className="text-muted-foreground hover:text-red-500"><Trash2 className="size-4" /></button>
                </div>
              ))}
              <Field label={t('Nama masakan', 'Dish name')} numeric={false} value={nd.name} onChange={(v) => setNd({ ...nd, name: v })} />
              <label className="block space-y-1 text-xs font-medium text-muted-foreground">{t(`Bahan untuk ${BASE_SERVINGS} porsi, satu per baris: nama, jumlah, satuan`, `Ingredients for ${BASE_SERVINGS} servings, one per line: name, amount, unit`)}<textarea rows={4} className={inputCls} value={nd.text} onChange={(e) => setNd({ ...nd, text: e.target.value })} placeholder={'ayam, 500, g\nbawang putih, 4, siung\nkecap manis, 3, sdm'} /></label>
              <button type="button" disabled={!nd.name.trim() || !nd.text.trim()} onClick={() => { setS({ ...s, custom: [...s.custom, { id: `c-${rowId()}`, name: nd.name.trim(), meal: ['pagi', 'siang', 'malam'], ings: parseIngs(nd.text), text: nd.text.trim() }] }); setNd({ name: '', text: '' }) }} className="inline-flex h-9 items-center gap-1 rounded-lg border px-3 text-sm disabled:opacity-50"><Plus className="size-4" />{t('Tambah masakan', 'Add dish')}</button>
            </div>
          </details>
        </div>
      ) : (
        <div className="space-y-3">
          {items.length ? (
            <ul className="grid gap-x-6 sm:grid-cols-2">
              {items.map(([k, it]) => (
                <li key={k} className="border-b py-1.5">
                  <label className={`flex items-center gap-2 text-sm ${s.checked.includes(k) ? 'text-muted-foreground line-through' : ''}`}>
                    <input type="checkbox" checked={s.checked.includes(k)} onChange={() => setS({ ...s, checked: s.checked.includes(k) ? s.checked.filter((x) => x !== k) : [...s.checked, k] })} />
                    <span className="flex-1">{name(it)}</span>
                    <span className="tabular-nums">{qtyText(it.qty, it.unit)}</span>
                  </label>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">{t('Pilih menu dulu; daftar belanja terisi otomatis.', 'Plan the menu first; the list fills itself.')}</p>
          )}
          <CopyButton text={listText} label={t('Salin daftar belanja', 'Copy shopping list')} variant="outline" disabled={!items.length} />
        </div>
      )}
      <Note>{t('Takaran bahan adalah perkiraan rumahan untuk 4 porsi, lalu disesuaikan dengan jumlah orang. Bumbu dapur kecil (garam, gula, merica) tidak dimasukkan ke daftar.', 'Amounts are home-cooking estimates for 4 servings, scaled to your headcount. Small pantry items (salt, sugar, pepper) are left off the list.')}</Note>
    </div>
  )
}
