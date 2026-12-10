import { useEffect, useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { CopyButton } from '@/components/tool/CopyButton'
import { useLang, useT } from '@/lib/i18n'
import { pageUrl } from '@/lib/route'
import { countChars, hashtagsIn, keepBlankLines, LIMITS, LIMITS_CHECKED, mentionsIn, wordsIn } from './limits'

const KEY = 'caption:hashtags'
const DRAFT = 'caption:draft'

interface TagSet {
  name: string
  tags: string
}

const load = <T,>(k: string, fallback: T): T => {
  try {
    const v = localStorage.getItem(k)
    return v ? (JSON.parse(v) as T) : fallback
  } catch {
    return fallback
  }
}

export default function Caption() {
  const t = useT()
  const lang = useLang()
  const [text, setText] = useState(() => load(DRAFT, ''))
  const [sets, setSets] = useState<TagSet[]>(() => load(KEY, []))
  const [newName, setNewName] = useState('')
  const [newTags, setNewTags] = useState('')
  const [fixBlank, setFixBlank] = useState(true)

  useEffect(() => localStorage.setItem(DRAFT, JSON.stringify(text)), [text])
  useEffect(() => localStorage.setItem(KEY, JSON.stringify(sets)), [sets])

  const n = countChars(text)
  const tags = hashtagsIn(text)
  const out = fixBlank ? keepBlankLines(text) : text

  function addSet() {
    const tagsClean = newTags
      .split(/[\s,]+/)
      .filter(Boolean)
      .map((x) => (x.startsWith('#') ? x : `#${x}`))
      .join(' ')
    if (!tagsClean) return
    setSets((s) => [...s, { name: newName.trim() || t(`Set ${s.length + 1}`, `Set ${s.length + 1}`), tags: tagsClean }])
    setNewName('')
    setNewTags('')
  }

  const field = 'w-full rounded-lg border bg-background px-3 py-2 text-sm'
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="space-y-4">
        <textarea
          rows={12}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={t('Tulis atau tempel caption di sini…', 'Write or paste your caption here…')}
          className="w-full rounded-xl border bg-background p-3 text-base"
          aria-label="Caption"
        />
        <div className="flex flex-wrap gap-x-6 gap-y-1 font-mono text-sm">
          <span>
            {n} {t('karakter', 'characters')}
          </span>
          <span>
            {wordsIn(text)} {t('kata', 'words')}
          </span>
          <span>
            {tags} hashtag
          </span>
          <span>
            {mentionsIn(text)} mention
          </span>
        </div>
        <ul className="space-y-2">
          {LIMITS.map((l) => {
            const pct = Math.min(1, n / l.max)
            const over = n > l.max
            const tooManyTags = l.hashtags !== undefined && tags > l.hashtags
            return (
              <li key={l.id} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-medium">{l.name}</span>
                  <span className={`font-mono ${over ? 'text-destructive' : 'text-muted-foreground'}`}>
                    {n.toLocaleString()} / {l.max.toLocaleString()}
                    {l.fold && n > l.fold ? ` · ${t(`terpotong "lainnya" setelah ±${l.fold}`, `cut at "more" after ~${l.fold}`)}` : ''}
                  </span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                  <div className={`h-full ${over ? 'bg-destructive' : 'bg-brand-fill'}`} style={{ width: `${pct * 100}%` }} />
                </div>
                {tooManyTags && (
                  <p className="text-xs text-destructive">
                    {t(`${l.name} hanya menerima ${l.hashtags} hashtag per postingan.`, `${l.name} accepts only ${l.hashtags} hashtags per post.`)}
                  </p>
                )}
              </li>
            )
          })}
        </ul>
        <p className="text-xs text-muted-foreground">
          {t(`Batas dari halaman bantuan tiap platform, dicek ${LIMITS_CHECKED}.`, `Limits from each network's help pages, checked ${LIMITS_CHECKED}.`)}
        </p>
      </div>

      <div className="h-fit space-y-4 rounded-2xl border bg-card p-4">
        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" className="mt-1" checked={fixBlank} onChange={(e) => setFixBlank(e.target.checked)} />
          <span>
            {t('Pertahankan baris kosong di Instagram', 'Keep blank lines on Instagram')}
            <span className="block text-xs text-muted-foreground">
              {t('Baris kosong diisi karakter tak terlihat (U+2800) supaya tidak dihapus Instagram.', 'Blank lines get an invisible character (U+2800) so Instagram keeps them.')}
            </span>
          </span>
        </label>
        <CopyButton text={out} variant="outline" label={t('Salin caption', 'Copy caption')} disabled={!text} />

        <div className="space-y-2 border-t pt-4">
          <p className="text-sm font-medium">{t('Set hashtag tersimpan', 'Saved hashtag sets')}</p>
          {sets.length === 0 && <p className="text-xs text-muted-foreground">{t('Belum ada. Simpan set yang sering dipakai di bawah.', 'None yet. Save the sets you use often below.')}</p>}
          <ul className="space-y-2">
            {sets.map((s, i) => (
              <li key={i} className="rounded-lg border p-2">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-sm font-medium">{s.name}</p>
                  <div className="flex shrink-0 gap-1">
                    <Button size="sm" variant="outline" onClick={() => setText((x) => `${x.replace(/\s+$/, '')}\n\n${s.tags}`)}>
                      <Plus />
                      {t('Tambah', 'Add')}
                    </Button>
                    <Button size="icon" variant="ghost" aria-label={t('Hapus set', 'Delete set')} onClick={() => setSets((all) => all.filter((_, j) => j !== i))}>
                      <Trash2 />
                    </Button>
                  </div>
                </div>
                <p className="mt-1 break-words font-mono text-xs text-muted-foreground">{s.tags}</p>
              </li>
            ))}
          </ul>
          <input className={field} placeholder={t('Nama set (mis. Kuliner)', 'Set name (e.g. Food)')} value={newName} onChange={(e) => setNewName(e.target.value)} />
          <input className={field} placeholder="#kuliner #makanan #resep" value={newTags} onChange={(e) => setNewTags(e.target.value)} />
          <Button size="sm" className="w-full" onClick={addSet} disabled={!newTags.trim()}>
            {t('Simpan set', 'Save set')}
          </Button>
          <p className="text-xs text-muted-foreground">{t('Tersimpan di perangkat ini saja.', 'Kept on this device only.')}</p>
        </div>
        <a className="block text-sm text-brand-2 hover:underline" href={pageUrl('tulisan-keren', lang)}>
          {t('Buat tulisan keren untuk bio →', 'Make fancy text for your bio →')}
        </a>
      </div>
    </div>
  )
}
