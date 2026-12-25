import { useMemo, useState } from 'react'
import { Heart, Shuffle, Trash2 } from 'lucide-react'
import { Segmented } from '@/components/tool/Segmented'
import { CopyButton } from '@/components/tool/CopyButton'
import { useSaved } from '@/lib/use-saved'
import { useT, useLang } from '@/lib/i18n'
import { randomInt } from '../undian/draw'
import { NAMES, ORIGINS, type Gender, type Origin } from './names'
import { bizName, combine, filterNames, teamName, username } from './gen'

type Mode = 'baby' | 'team' | 'user' | 'biz'

export default function GeneratorNama() {
  const t = useT()
  const lang = useLang()
  const [mode, setMode] = useState<Mode>('baby')
  const [gender, setGender] = useState<Gender | 'any'>('any')
  const [origin, setOrigin] = useState<Origin | 'any'>('any')
  const [letter, setLetter] = useState('')
  const [syl, setSyl] = useState<0 | 1 | 2 | 3>(0)
  const [words, setWords] = useState<2 | 3>(2)
  const [keyword, setKeyword] = useState('')
  const [combos, setCombos] = useState<string[]>([])
  const [made, setMade] = useState<string[]>([])
  const [favs, setFavs] = useSaved<string[]>('generator-nama:favs', () => [])

  const list = useMemo(() => filterNames({ gender, origin, letter, syl }), [gender, origin, letter, syl])

  function roll() {
    const fn =
      mode === 'team' ? () => teamName(keyword, randomInt)
      : mode === 'user' ? () => username(keyword, randomInt)
      : () => bizName(keyword, randomInt)
    setMade(Array.from({ length: 8 }, fn))
  }
  const toggleFav = (s: string) => setFavs((f) => (f.includes(s) ? f.filter((x) => x !== s) : [s, ...f]))

  const FavBtn = ({ s }: { s: string }) => (
    <button type="button" onClick={() => toggleFav(s)} aria-label={t('Favorit', 'Favourite')} aria-pressed={favs.includes(s)} className="rounded-lg p-1.5 text-muted-foreground hover:text-foreground">
      <Heart className={`size-4 ${favs.includes(s) ? 'fill-current text-brand-2' : ''}`} />
    </button>
  )

  return (
    <div className="space-y-5">
      <Segmented
        label={t('Untuk', 'For')}
        value={mode}
        onChange={setMode}
        options={[
          { value: 'baby', label: t('Nama bayi', 'Baby name') },
          { value: 'team', label: t('Nama tim', 'Team name') },
          { value: 'user', label: 'Username' },
          { value: 'biz', label: t('Nama usaha', 'Business name') },
        ]}
      />

      {mode === 'baby' ? (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-4">
            <Segmented
              label={t('Jenis', 'Gender')}
              value={gender}
              onChange={setGender}
              options={[
                { value: 'any', label: t('Semua', 'All') },
                { value: 'L', label: t('Laki-laki', 'Boy') },
                { value: 'P', label: t('Perempuan', 'Girl') },
              ]}
            />
            <Segmented
              label={t('Suku kata', 'Syllables')}
              value={syl}
              onChange={setSyl}
              options={[
                { value: 0, label: t('Semua', 'Any') },
                { value: 1, label: '1' },
                { value: 2, label: '2' },
                { value: 3, label: '3+' },
              ]}
            />
          </div>
          <div className="flex flex-wrap items-end gap-3">
            <label className="space-y-1 text-xs font-medium text-muted-foreground">
              {t('Asal bahasa', 'Origin')}
              <select value={origin} onChange={(e) => setOrigin(e.target.value as Origin | 'any')} className="block rounded-lg border bg-background px-3 py-2 text-sm text-foreground">
                <option value="any">{t('Semua', 'Any')}</option>
                {ORIGINS.map((o) => (
                  <option key={o} value={o}>{o}</option>
                ))}
              </select>
            </label>
            <label className="space-y-1 text-xs font-medium text-muted-foreground">
              {t('Huruf awal', 'Starts with')}
              <input value={letter} maxLength={3} onChange={(e) => setLetter(e.target.value)} className="block w-24 rounded-lg border bg-background px-3 py-2 text-sm text-foreground" />
            </label>
          </div>

          <p className="text-sm text-muted-foreground">{t(`${list.length} nama cocok dari ${NAMES.length}.`, `${list.length} of ${NAMES.length} names match.`)}</p>
          <ul className="grid gap-2 sm:grid-cols-2">
            {list.map((n) => (
              <li key={n.name} className="flex items-start justify-between gap-2 rounded-xl border p-3">
                <div>
                  <p className="font-medium">{n.name} <span className="font-mono text-xs text-muted-foreground">{n.origin} · {n.gender}</span></p>
                  <p className="text-sm text-muted-foreground">{lang === 'en' ? n.en : n.id}</p>
                </div>
                <FavBtn s={n.name} />
              </li>
            ))}
          </ul>

          <div className="space-y-2 rounded-xl border p-4">
            <div className="flex flex-wrap items-center gap-3">
              <Segmented label={t('Rangkai nama', 'Combine names')} value={words} onChange={setWords} options={[{ value: 2, label: t('2 kata', '2 words') }, { value: 3, label: t('3 kata', '3 words') }]} />
              <button type="button" onClick={() => setCombos(Array.from({ length: 6 }, () => combine(list, words, randomInt)).filter(Boolean))} className="inline-flex items-center gap-2 rounded-xl bg-gradient-brand px-4 py-2 text-sm font-medium text-brand-ink">
                <Shuffle className="size-4" /> {t('Rangkai', 'Combine')}
              </button>
            </div>
            <ul className="space-y-1">
              {combos.map((c, i) => (
                <li key={i} className="flex items-center justify-between rounded-lg bg-muted/50 px-3 py-1.5 text-sm">
                  {c}
                  <span className="flex"><FavBtn s={c} /><CopyButton text={c} /></span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <label className="block space-y-1 text-xs font-medium text-muted-foreground">
            {t('Kata kunci (boleh kosong)', 'Keyword (optional)')}
            <input value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder={mode === 'biz' ? t('mis. Kopi', 'e.g. Coffee') : t('mis. Alfa', 'e.g. Alpha')} className="block w-full max-w-sm rounded-lg border bg-background px-3 py-2 text-sm text-foreground" />
          </label>
          <button type="button" onClick={roll} className="inline-flex items-center gap-2 rounded-xl bg-gradient-brand px-4 py-2 text-sm font-medium text-brand-ink">
            <Shuffle className="size-4" /> {t('Buat nama', 'Generate')}
          </button>
          <ul className="space-y-1">
            {made.map((c, i) => (
              <li key={i} className="flex items-center justify-between rounded-lg border px-3 py-2 text-sm">
                {c}
                <span className="flex"><FavBtn s={c} /><CopyButton text={c} /></span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {favs.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-medium">{t('Favorit', 'Favourites')}</h2>
            <button type="button" onClick={() => setFavs([])} className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
              <Trash2 className="size-3.5" /> {t('Kosongkan', 'Clear')}
            </button>
          </div>
          <ul className="flex flex-wrap gap-2">
            {favs.map((f) => (
              <li key={f} className="rounded-full border px-3 py-1 text-sm">{f}</li>
            ))}
          </ul>
        </div>
      )}
      <p className="text-xs text-muted-foreground">{t('Arti nama disusun sendiri dan bersifat umum; periksa kembali dengan keluarga sebelum memilih. Favorit tersimpan di perangkat ini.', 'Meanings are our own and general; double-check with family before choosing. Favourites stay on this device.')}</p>
    </div>
  )
}
