import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, Bell, ChefHat, Copy, FileText, Image as ImageIcon, Minus, MessageCircle, Pencil, Plus, ShoppingBasket, Trash2, X } from 'lucide-react'
import { BackupBar } from '@/components/tool/BackupBar'
import { Field, inputCls, num } from '@/components/tool/Form'
import { downloadBlob } from '@/lib/download'
import { canvasBlob } from '@/lib/image'
import { escapeHtml, printHtml } from '@/lib/ledger'
import { useT, useLang, locale } from '@/lib/i18n'
import { pageUrl } from '@/lib/route'
import { PACKAGED } from '@/lib/packaged'
import { cn } from '@/lib/utils'
import { clock, detectTimers, mergeShopping, parseIngredients, scaleIngredient, shoppingText, type Timer } from './recipe'
import { deleteRecipe, listRecipes, newId, saveRecipe, type Recipe } from './store'

const TOOL = 'buku-resep'
const decimal = () => (locale().startsWith('id') ? ',' : '.')
const lines = (s: string) => s.split('\n').map((x) => x.trim()).filter(Boolean)
type T = ReturnType<typeof useT>

async function shrinkPhoto(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' })
  const k = Math.min(1, 1200 / Math.max(bmp.width, bmp.height))
  const c = document.createElement('canvas')
  c.width = Math.round(bmp.width * k)
  c.height = Math.round(bmp.height * k)
  c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height)
  bmp.close()
  return canvasBlob(c, 'image/jpeg', 0.78)
}

function useUrl(blob?: Blob) {
  const url = useMemo(() => (blob ? URL.createObjectURL(blob) : ''), [blob])
  useEffect(() => () => void (url && URL.revokeObjectURL(url)), [url])
  return url
}

const waLink = (text: string) => `https://wa.me/?text=${encodeURIComponent(text)}`

function recipeText(r: Recipe, servings: number, t: T) {
  const f = servings / (r.servings || 1)
  const ing = parseIngredients(r.ingredients).map((i) => `• ${scaleIngredient(i, f, decimal())}`)
  const steps = lines(r.steps).map((s, i) => `${i + 1}. ${s}`)
  return `*${r.title}* (${servings} ${t('porsi', 'servings')})\n\n${t('Bahan', 'Ingredients')}:\n${ing.join('\n')}\n\n${t('Langkah', 'Method')}:\n${steps.join('\n')}${r.note ? `\n\n${r.note}` : ''}`
}

async function recipeImage(r: Recipe, servings: number, t: T) {
  const W = 1080
  const pad = 56
  const f = servings / (r.servings || 1)
  const ing = parseIngredients(r.ingredients).map((i) => `• ${scaleIngredient(i, f, decimal())}`)
  const steps = lines(r.steps).map((s, i) => `${i + 1}. ${s}`)
  const c = document.createElement('canvas')
  c.width = W
  const g = c.getContext('2d')!
  const wrap = (text: string, font: string, max: number) => {
    g.font = font
    const out: string[] = []
    let cur = ''
    for (const w of text.split(/\s+/)) {
      const next = cur ? `${cur} ${w}` : w
      if (g.measureText(next).width > max && cur) {
        out.push(cur)
        cur = w
      } else cur = next
    }
    if (cur) out.push(cur)
    return out
  }
  let photo: ImageBitmap | null = null
  if (r.photo) photo = await createImageBitmap(r.photo)
  const ph = photo ? Math.round(W * 0.6) : 0
  const sans = (px: number, w = 400) => `${w} ${px}px system-ui, sans-serif`
  const blocks: { text: string; font: string; lh: number; color: string; gap: number }[] = []
  const add = (text: string, font: string, lh: number, color: string, gap = 0) => wrap(text, font, W - pad * 2).forEach((l, i, a) => blocks.push({ text: l, font, lh, color, gap: i === a.length - 1 ? gap : 0 }))
  add(r.title, sans(56, 700), 68, '#111', 6)
  add(`${servings} ${t('porsi', 'servings')}`, sans(28), 40, '#666', 24)
  add(t('Bahan', 'Ingredients'), sans(34, 700), 48, '#111', 4)
  ing.forEach((l) => add(l, sans(30), 42, '#222'))
  blocks.push({ text: '', font: sans(10), lh: 24, color: '#000', gap: 0 })
  add(t('Langkah', 'Method'), sans(34, 700), 48, '#111', 4)
  steps.forEach((l) => add(l, sans(30), 42, '#222', 6))
  if (r.note) add(r.note, sans(26), 38, '#666', 0)
  const body = blocks.reduce((a, b) => a + b.lh + b.gap, 0)
  c.height = ph + pad + body + 90
  g.fillStyle = '#fff'
  g.fillRect(0, 0, W, c.height)
  if (photo) {
    const k = Math.max(W / photo.width, ph / photo.height)
    g.save()
    g.beginPath()
    g.rect(0, 0, W, ph)
    g.clip()
    g.drawImage(photo, (W - photo.width * k) / 2, (ph - photo.height * k) / 2, photo.width * k, photo.height * k)
    g.restore()
    photo.close()
  }
  let y = ph + pad
  g.textBaseline = 'alphabetic'
  for (const b of blocks) {
    g.font = b.font
    g.fillStyle = b.color
    g.fillText(b.text, pad, y + b.lh * 0.72)
    y += b.lh + b.gap
  }
  if (!PACKAGED) {
    g.font = sans(22)
    g.fillStyle = '#999'
    g.fillText('lab.covatom.com', pad, c.height - 36)
  }
  return canvasBlob(c, 'image/png')
}

export default function BukuResep() {
  const t = useT()
  const [recipes, setRecipes] = useState<Recipe[]>([])
  const [view, setView] = useState<{ kind: 'list' } | { kind: 'new' } | { kind: 'edit' | 'show'; id: string } | { kind: 'shop' }>({ kind: 'list' })
  const [q, setQ] = useState('')
  const reload = () => listRecipes().then(setRecipes)
  useEffect(() => {
    void reload()
  }, [])
  const current = 'id' in view ? recipes.find((r) => r.id === view.id) : undefined

  async function save(r: Recipe) {
    await saveRecipe(r)
    await reload()
    setView({ kind: 'show', id: r.id })
  }

  if (view.kind === 'new' || (view.kind === 'edit' && current))
    return <Editor recipe={view.kind === 'edit' ? current : undefined} onCancel={() => setView(current ? { kind: 'show', id: current.id } : { kind: 'list' })} onSave={save} />
  if (view.kind === 'show' && current)
    return (
      <Detail
        recipe={current}
        onBack={() => setView({ kind: 'list' })}
        onEdit={() => setView({ kind: 'edit', id: current.id })}
        onDelete={async () => {
          if (!window.confirm(t(`Hapus resep "${current.title}"?`, `Delete "${current.title}"?`))) return
          await deleteRecipe(current.id)
          await reload()
          setView({ kind: 'list' })
        }}
      />
    )
  if (view.kind === 'shop') return <Shopping recipes={recipes} onBack={() => setView({ kind: 'list' })} />

  const list = recipes.filter((r) => !q.trim() || `${r.title} ${r.ingredients}`.toLowerCase().includes(q.trim().toLowerCase()))
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('Cari resep atau bahan…', 'Search recipes or ingredients…')} className={cn(inputCls, 'max-w-xs')} />
        <div className="ml-auto flex gap-2">
          <button type="button" onClick={() => setView({ kind: 'shop' })} disabled={!recipes.length} className="inline-flex items-center gap-1 rounded-xl border px-4 py-2 text-sm hover:bg-muted disabled:opacity-50">
            <ShoppingBasket className="size-4" /> {t('Daftar belanja', 'Shopping list')}
          </button>
          <button type="button" onClick={() => setView({ kind: 'new' })} className="inline-flex items-center gap-1 rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">
            <Plus className="size-4" /> {t('Resep baru', 'New recipe')}
          </button>
        </div>
      </div>
      <ul className="grid gap-3 sm:grid-cols-2">
        {list.map((r) => (
          <li key={r.id}>
            <Card recipe={r} onOpen={() => setView({ kind: 'show', id: r.id })} />
          </li>
        ))}
      </ul>
      {list.length === 0 && <p className="text-sm text-muted-foreground">{recipes.length ? t('Tidak ada yang cocok.', 'No match.') : t('Belum ada resep. Tambah satu, tempel bahan dari WhatsApp atau situs, lalu atur porsinya.', 'No recipes yet. Add one, paste ingredients from a chat or a site, and scale the portions.')}</p>}
      <BackupBar
        tool={TOOL}
        hasData={recipes.length > 0}
        getData={() => recipes}
        onRestore={async (d: Recipe[]) => {
          for (const r of recipes) await deleteRecipe(r.id)
          for (const r of d) await saveRecipe(r)
          await reload()
        }}
      />
      <p className="text-xs text-muted-foreground">{t('Resep dan foto hanya tersimpan di browser ini.', 'Recipes and photos stay in this browser only.')}</p>
    </div>
  )
}

function Card({ recipe, onOpen }: { recipe: Recipe; onOpen: () => void }) {
  const t = useT()
  const url = useUrl(recipe.photo)
  return (
    <button type="button" onClick={onOpen} className="flex w-full items-center gap-3 rounded-xl border p-2 text-left hover:bg-muted/50">
      <span className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-muted text-muted-foreground">{url ? <img src={url} alt="" className="size-full object-cover" /> : <ChefHat className="size-6" />}</span>
      <span className="min-w-0">
        <span className="block truncate font-medium">{recipe.title}</span>
        <span className="block text-xs text-muted-foreground">
          {recipe.servings} {t('porsi', 'servings')} · {parseIngredients(recipe.ingredients).length} {t('bahan', 'ingredients')}
        </span>
      </span>
    </button>
  )
}

function Editor({ recipe, onCancel, onSave }: { recipe?: Recipe; onCancel: () => void; onSave: (r: Recipe) => void }) {
  const t = useT()
  const [title, setTitle] = useState(recipe?.title ?? '')
  const [servings, setServings] = useState(String(recipe?.servings ?? 4))
  const [ingredients, setIngredients] = useState(recipe?.ingredients ?? '')
  const [steps, setSteps] = useState(recipe?.steps ?? '')
  const [note, setNote] = useState(recipe?.note ?? '')
  const [photo, setPhoto] = useState<Blob | undefined>(recipe?.photo)
  const url = useUrl(photo)
  const parsed = parseIngredients(ingredients)
  const ok = title.trim() && parsed.length > 0
  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault()
        if (!ok) return
        onSave({ id: recipe?.id ?? newId(), createdAt: recipe?.createdAt ?? Date.now(), title: title.trim(), servings: Math.max(1, Math.round(num(servings)) || 1), ingredients: ingredients.trim(), steps: steps.trim(), note: note.trim(), photo })
      }}
    >
      <div className="grid gap-4 sm:grid-cols-[1fr_8rem]">
        <Field label={t('Nama resep', 'Recipe name')} value={title} onChange={setTitle} numeric={false} />
        <Field label={t('Untuk berapa porsi', 'Servings')} value={servings} onChange={setServings} />
      </div>
      <div className="flex items-center gap-3">
        {url && <img src={url} alt="" className="size-16 rounded-lg object-cover" />}
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border px-3 py-1.5 text-sm hover:bg-muted">
          <ImageIcon className="size-4" /> {photo ? t('Ganti foto', 'Change photo') : t('Tambah foto', 'Add photo')}
          <input type="file" accept="image/*" hidden onChange={(e) => e.target.files?.[0] && void shrinkPhoto(e.target.files[0]).then(setPhoto)} />
        </label>
        {photo && (
          <button type="button" onClick={() => setPhoto(undefined)} className="text-xs text-muted-foreground underline">
            {t('Hapus foto', 'Remove photo')}
          </button>
        )}
      </div>
      <label className="block space-y-1 text-sm">
        <span className="font-medium">{t('Bahan (satu per baris, tempel saja)', 'Ingredients (one per line, paste freely)')}</span>
        <textarea rows={8} value={ingredients} onChange={(e) => setIngredients(e.target.value)} placeholder={t('250 gr tepung terigu\n2 butir telur\n1½ sdt garam\n1/2 liter susu', '250 g flour\n2 eggs\n1½ tsp salt\n1/2 liter milk')} className={cn(inputCls, 'font-mono text-sm')} />
      </label>
      {parsed.length > 0 && (
        <p className="text-xs text-muted-foreground">
          {t('Terbaca', 'Read')}: {parsed.filter((i) => i.qty !== null).length}/{parsed.length} {t('baris punya jumlah, yang lain tidak ikut diskalakan.', 'lines have an amount; the rest are not scaled.')}
        </p>
      )}
      <label className="block space-y-1 text-sm">
        <span className="font-medium">{t('Langkah (satu per baris)', 'Steps (one per line)')}</span>
        <textarea rows={8} value={steps} onChange={(e) => setSteps(e.target.value)} placeholder={t('Rebus air 10 menit\nMasukkan telur, aduk 2 menit', 'Boil water for 10 minutes\nAdd the eggs, stir for 2 minutes')} className={inputCls} />
      </label>
      <Field label={t('Catatan', 'Note')} value={note} onChange={setNote} numeric={false} />
      <div className="flex gap-2">
        <button type="submit" disabled={!ok} className="rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50">
          {t('Simpan', 'Save')}
        </button>
        <button type="button" onClick={onCancel} className="rounded-xl border px-4 py-2 text-sm hover:bg-muted">
          {t('Batal', 'Cancel')}
        </button>
      </div>
    </form>
  )
}

function Detail({ recipe, onBack, onEdit, onDelete }: { recipe: Recipe; onBack: () => void; onEdit: () => void; onDelete: () => void }) {
  const t = useT()
  const [servings, setServings] = useState(recipe.servings)
  const [cooking, setCooking] = useState(false)
  const [msg, setMsg] = useState('')
  const url = useUrl(recipe.photo)
  const f = servings / recipe.servings
  const ings = parseIngredients(recipe.ingredients)
  const steps = lines(recipe.steps)
  const text = recipeText(recipe, servings, t)

  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setMsg(t('Resep disalin.', 'Recipe copied.'))
    } catch {
      setMsg(t('Tidak bisa menyalin di browser ini.', 'Copy is not available in this browser.'))
    }
  }
  async function image() {
    downloadBlob(await recipeImage(recipe, servings, t), `${recipe.title.replace(/[\\/:*?"<>|]+/g, '-')}.png`)
  }
  function pdf() {
    const e = escapeHtml
    printHtml(
      recipe.title,
      `<h1>${e(recipe.title)}</h1><p>${servings} ${e(t('porsi', 'servings'))}</p><h2>${e(t('Bahan', 'Ingredients'))}</h2><ul>${ings.map((i) => `<li>${e(scaleIngredient(i, f, decimal()))}</li>`).join('')}</ul><h2>${e(t('Langkah', 'Method'))}</h2><ol>${steps.map((s) => `<li>${e(s)}</li>`).join('')}</ol>${recipe.note ? `<p>${e(recipe.note)}</p>` : ''}`,
    )
  }

  return (
    <div className="space-y-6">
      <button type="button" onClick={onBack} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> {t('Semua resep', 'All recipes')}
      </button>
      {url && <img src={url} alt={recipe.title} className="max-h-72 w-full rounded-xl object-cover" />}
      <div className="flex flex-wrap items-center gap-3">
        <h3 className="flex-1 text-xl font-semibold">{recipe.title}</h3>
        <div className="flex items-center gap-1 rounded-xl border p-1" role="group" aria-label={t('Porsi', 'Servings')}>
          <button type="button" aria-label={t('Kurangi porsi', 'Fewer servings')} onClick={() => setServings((s) => Math.max(1, s - 1))} className="rounded-lg p-2 hover:bg-muted">
            <Minus className="size-4" />
          </button>
          <span className="min-w-20 text-center text-sm tabular-nums">
            {servings} {t('porsi', 'servings')}
          </span>
          <button type="button" aria-label={t('Tambah porsi', 'More servings')} onClick={() => setServings((s) => s + 1)} className="rounded-lg p-2 hover:bg-muted">
            <Plus className="size-4" />
          </button>
        </div>
      </div>
      {servings !== recipe.servings && (
        <p className="text-xs text-muted-foreground">
          {t(`Resep asli untuk ${recipe.servings} porsi; jumlah diskalakan ×${Math.round(f * 100) / 100}.`, `Original is for ${recipe.servings} servings; amounts scaled ×${Math.round(f * 100) / 100}.`)}
        </p>
      )}
      <section>
        <h4 className="mb-2 text-sm font-semibold">{t('Bahan', 'Ingredients')}</h4>
        <ul className="divide-y rounded-xl border">
          {ings.map((i, k) => (
            <li key={k} className="px-3 py-2 text-sm">
              {scaleIngredient(i, f, decimal())}
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h4 className="mb-2 text-sm font-semibold">{t('Langkah', 'Method')}</h4>
        <ol className="space-y-2">
          {steps.map((s, k) => (
            <li key={k} className="flex gap-3 text-sm">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full border text-xs">{k + 1}</span>
              <span>{s}</span>
            </li>
          ))}
        </ol>
        {recipe.note && <p className="mt-3 text-sm text-muted-foreground">{recipe.note}</p>}
      </section>
      <div className="flex flex-wrap gap-2">
        {steps.length > 0 && (
          <button type="button" onClick={() => setCooking(true)} className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">
            <ChefHat className="size-4" /> {t('Mode masak', 'Cook mode')}
          </button>
        )}
        <a href={waLink(text)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-sm hover:bg-muted">
          <MessageCircle className="size-4" /> WhatsApp
        </a>
        <button type="button" onClick={() => void copy()} className="inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-sm hover:bg-muted">
          <Copy className="size-4" /> {t('Salin', 'Copy')}
        </button>
        <button type="button" onClick={() => void image()} className="inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-sm hover:bg-muted">
          <ImageIcon className="size-4" /> {t('Gambar', 'Image')}
        </button>
        <button type="button" onClick={pdf} className="inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-sm hover:bg-muted">
          <FileText className="size-4" /> PDF
        </button>
        <button type="button" onClick={onEdit} className="inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-sm hover:bg-muted">
          <Pencil className="size-4" /> {t('Ubah', 'Edit')}
        </button>
        <button type="button" onClick={onDelete} className="inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-sm text-red-600 hover:bg-muted">
          <Trash2 className="size-4" /> {t('Hapus', 'Delete')}
        </button>
      </div>
      {msg && <p className="text-xs text-muted-foreground">{msg}</p>}
      {cooking && <CookMode title={recipe.title} ings={ings.map((i) => scaleIngredient(i, f, decimal()))} steps={steps} onClose={() => setCooking(false)} />}
    </div>
  )
}

function beep() {
  try {
    const ctx = new AudioContext()
    for (let i = 0; i < 3; i++) {
      const o = ctx.createOscillator()
      const g = ctx.createGain()
      o.frequency.value = 880
      g.gain.value = 0.2
      o.connect(g).connect(ctx.destination)
      o.start(ctx.currentTime + i * 0.35)
      o.stop(ctx.currentTime + i * 0.35 + 0.2)
    }
    window.setTimeout(() => void ctx.close(), 1500)
  } catch {
    /* no audio */
  }
}

interface Running {
  label: string
  end: number
  done: boolean
}

function CookMode({ title, ings, steps, onClose }: { title: string; ings: string[]; steps: string[]; onClose: () => void }) {
  const t = useT()
  const [i, setI] = useState(0)
  const [timers, setTimers] = useState<Record<string, Running>>({})
  const [now, setNow] = useState(Date.now())
  const [showIng, setShowIng] = useState(false)
  const wake = useRef<WakeLockSentinel | null>(null)

  useEffect(() => {
    let gone = false
    const ask = async () => {
      try {
        const w = await navigator.wakeLock?.request('screen')
        if (gone) void w?.release()
        else wake.current = w ?? null
      } catch {
        /* the screen may dim */
      }
    }
    void ask()
    const onVis = () => document.visibilityState === 'visible' && void ask()
    document.addEventListener('visibilitychange', onVis)
    return () => {
      gone = true
      document.removeEventListener('visibilitychange', onVis)
      void wake.current?.release()
    }
  }, [])

  const active = Object.values(timers).some((x) => !x.done)
  useEffect(() => {
    if (!active) return
    const id = window.setInterval(() => setNow(Date.now()), 250)
    return () => window.clearInterval(id)
  }, [active])
  useEffect(() => {
    const fired = Object.entries(timers).filter(([, x]) => !x.done && x.end <= now)
    if (!fired.length) return
    beep()
    navigator.vibrate?.([300, 150, 300])
    setTimers((cur) => {
      const next = { ...cur }
      for (const [k] of fired) next[k] = { ...next[k], done: true }
      return next
    })
  }, [now, timers])

  const found: Timer[] = detectTimers(steps[i] ?? '')
  const start = (k: string, tm: Timer) => {
    setNow(Date.now())
    setTimers((c) => ({ ...c, [k]: { label: tm.label, end: Date.now() + tm.seconds * 1000, done: false } }))
  }
  const shown = Object.entries(timers)

  return (
    <div role="dialog" aria-modal="true" aria-label={title} className="fixed inset-0 z-50 flex flex-col bg-background p-4">
      <div className="flex items-center gap-2">
        <p className="min-w-0 flex-1 truncate text-sm text-muted-foreground">
          {title} · {t('langkah', 'step')} {i + 1}/{steps.length}
        </p>
        <button type="button" onClick={() => setShowIng((s) => !s)} className="rounded-lg border px-3 py-1.5 text-sm">
          {t('Bahan', 'Ingredients')}
        </button>
        <button type="button" aria-label={t('Tutup', 'Close')} onClick={onClose} className="rounded-lg border p-2">
          <X className="size-4" />
        </button>
      </div>
      <div className="flex flex-1 flex-col justify-center gap-6 overflow-auto py-6">
        {showIng ? (
          <ul className="mx-auto w-full max-w-xl divide-y rounded-xl border text-lg">
            {ings.map((x, k) => (
              <li key={k} className="px-4 py-2">
                {x}
              </li>
            ))}
          </ul>
        ) : (
          <>
            <p className="mx-auto max-w-2xl text-center text-2xl font-medium leading-snug sm:text-3xl">{steps[i]}</p>
            {found.length > 0 && (
              <div className="flex flex-wrap justify-center gap-2">
                {found.map((tm, k) => (
                  <button key={`${i}-${k}`} type="button" onClick={() => start(`${i}-${k}`, tm)} className="inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm hover:bg-muted">
                    <Bell className="size-4" /> {t('Timer', 'Timer')} {tm.label}
                  </button>
                ))}
              </div>
            )}
          </>
        )}
        {shown.length > 0 && (
          <ul className="mx-auto flex flex-wrap justify-center gap-2">
            {shown.map(([k, x]) => (
              <li key={k} className={cn('flex items-center gap-2 rounded-xl border px-3 py-2 text-sm', x.done && 'border-red-500 text-red-600')}>
                <span className="font-semibold tabular-nums">{x.done ? t('Selesai!', 'Done!') : clock((x.end - now) / 1000)}</span>
                <span className="text-xs text-muted-foreground">{x.label}</span>
                <button type="button" aria-label={t('Hentikan timer', 'Stop timer')} onClick={() => setTimers((c) => Object.fromEntries(Object.entries(c).filter(([id]) => id !== k)))}>
                  <X className="size-3" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="flex gap-3">
        <button type="button" disabled={i === 0} onClick={() => setI(i - 1)} className="flex-1 rounded-xl border py-4 text-lg disabled:opacity-40">
          {t('Sebelumnya', 'Back')}
        </button>
        {i < steps.length - 1 ? (
          <button type="button" onClick={() => setI(i + 1)} className="flex-1 rounded-xl bg-primary py-4 text-lg font-medium text-primary-foreground">
            {t('Lanjut', 'Next')}
          </button>
        ) : (
          <button type="button" onClick={onClose} className="flex-1 rounded-xl bg-primary py-4 text-lg font-medium text-primary-foreground">
            {t('Selesai', 'Finish')}
          </button>
        )}
      </div>
    </div>
  )
}

function Shopping({ recipes, onBack }: { recipes: Recipe[]; onBack: () => void }) {
  const t = useT()
  const lang = useLang()
  const [picked, setPicked] = useState<Record<string, number>>({})
  const [checked, setChecked] = useState<Record<string, boolean>>({})
  const [msg, setMsg] = useState('')
  const merged = useMemo(
    () => mergeShopping(recipes.filter((r) => picked[r.id]).flatMap((r) => parseIngredients(r.ingredients).map((ing) => ({ ing, factor: picked[r.id] / r.servings })))),
    [recipes, picked],
  )
  const text = shoppingText(merged, t('Daftar belanja', 'Shopping list'), decimal())
  // On an http page there is no navigator.clipboard at all, so the call itself can throw.
  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setMsg(t('Daftar disalin.', 'List copied.'))
    } catch {
      setMsg(t('Tidak bisa menyalin di browser ini.', 'Copy is not available in this browser.'))
    }
  }
  return (
    <div className="space-y-6">
      <button type="button" onClick={onBack} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> {t('Semua resep', 'All recipes')}
      </button>
      <section className="space-y-2">
        <h3 className="text-sm font-semibold">{t('Pilih resep dan porsinya', 'Pick recipes and servings')}</h3>
        <ul className="divide-y rounded-xl border">
          {recipes.map((r) => (
            <li key={r.id} className="flex items-center gap-3 px-3 py-2 text-sm">
              <input type="checkbox" id={`r-${r.id}`} checked={!!picked[r.id]} onChange={(e) => setPicked((p) => ({ ...p, [r.id]: e.target.checked ? r.servings : 0 }))} className="size-4" />
              <label htmlFor={`r-${r.id}`} className="flex-1 truncate">
                {r.title}
              </label>
              {!!picked[r.id] && (
                <span className="flex items-center gap-1">
                  <button type="button" aria-label={t('Kurangi porsi', 'Fewer servings')} onClick={() => setPicked((p) => ({ ...p, [r.id]: Math.max(1, p[r.id] - 1) }))} className="rounded border p-1">
                    <Minus className="size-3" />
                  </button>
                  <span className="w-16 text-center text-xs tabular-nums">
                    {picked[r.id]} {t('porsi', 'servings')}
                  </span>
                  <button type="button" aria-label={t('Tambah porsi', 'More servings')} onClick={() => setPicked((p) => ({ ...p, [r.id]: p[r.id] + 1 }))} className="rounded border p-1">
                    <Plus className="size-3" />
                  </button>
                </span>
              )}
            </li>
          ))}
        </ul>
      </section>
      {merged.length > 0 && (
        <section className="space-y-3">
          <h3 className="text-sm font-semibold">{t('Daftar belanja', 'Shopping list')}</h3>
          <ul className="divide-y rounded-xl border">
            {merged.map((l) => {
              const line = shoppingText([l], '', decimal()).trim().slice(2)
              return (
                <li key={l.key}>
                  <label className={cn('flex cursor-pointer items-center gap-3 px-3 py-2 text-sm', checked[l.key] && 'text-muted-foreground line-through')}>
                    <input type="checkbox" checked={!!checked[l.key]} onChange={(e) => setChecked((c) => ({ ...c, [l.key]: e.target.checked }))} className="size-4" />
                    {line}
                  </label>
                </li>
              )
            })}
          </ul>
          <div className="flex flex-wrap gap-2">
            <a href={waLink(text)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-xl bg-[#25D366] px-4 py-2 text-sm font-medium text-white">
              <MessageCircle className="size-4" /> {t('Kirim ke WhatsApp', 'Send on WhatsApp')}
            </a>
            {!PACKAGED && (
              <a
                href={pageUrl('daftar-belanja', lang)}
                onClick={() => {
                  try {
                    localStorage.setItem('tools:daftar-belanja:incoming', JSON.stringify(merged.map((l) => ({ name: l.name, qty: l.qty ?? 1, unit: l.unit }))))
                  } catch {
                    /* storage blocked: the shopping list opens empty */
                  }
                }}
                className="inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-medium hover:bg-muted"
              >
                <ShoppingBasket className="size-4" /> {t('Kirim ke Daftar Belanja', 'Send to Shopping List')}
              </a>
            )}
            <button
              type="button"
              onClick={() => void copy()}
              className="inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm hover:bg-muted"
            >
              <Copy className="size-4" /> {t('Salin', 'Copy')}
            </button>
          </div>
          {msg && <p className="text-xs text-muted-foreground">{msg}</p>}
          <p className="text-xs text-muted-foreground">{t('Bahan yang sama dijumlahkan (g dengan kg, ml dengan liter); satuan berbeda tetap terpisah.', 'The same ingredient is added up (g with kg, ml with litres); different units stay separate.')}</p>
        </section>
      )}
    </div>
  )
}
