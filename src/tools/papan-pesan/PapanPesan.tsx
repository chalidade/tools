import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Plus, Trash2, Volume2, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useWakeLock } from '@/lib/alarm'
import { getLang, useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { fitSize, LANGS, PHRASES, voiceFor } from './phrases'

interface Custom {
  id: string
  text: string
  /** LANGS code the text is written in (decides the voice) */
  lang: string
}
/** What the big board shows. */
interface Shown {
  key: string
  /** built-in phrase id, or custom id */
  custom?: Custom
  phrase?: (typeof PHRASES)[number]
}

const KEY = 'papan-pesan:v1'
const load = (): { customs: Custom[]; contrast: boolean; lang: string } => {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    return {
      customs: Array.isArray(s?.customs) ? s.customs.filter((c: Custom) => c && typeof c.text === 'string') : [],
      contrast: !!s?.contrast,
      lang: LANGS.some((l) => l.code === s?.lang) ? s.lang : getLang(),
    }
  } catch {
    return { customs: [], contrast: false, lang: getLang() }
  }
}

/** Shrinks/grows the text to the biggest size that still fits its box. */
function useFit(text: string, active: boolean) {
  const box = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState(48)
  const fit = useCallback(() => {
    const el = box.current
    if (!el) return
    const prev = el.style.fontSize
    setSize(
      fitSize(
        (s) => {
          el.style.fontSize = `${s}px`
          return el.scrollHeight <= el.clientHeight && el.scrollWidth <= el.clientWidth
        },
        14,
        700,
      ),
    )
    el.style.fontSize = prev
  }, [])
  useLayoutEffect(() => {
    if (active) fit()
  }, [text, active, fit])
  useEffect(() => {
    if (!active || !box.current) return
    const ro = new ResizeObserver(fit)
    ro.observe(box.current)
    return () => ro.disconnect()
  }, [active, fit])
  return { box, size }
}

const chip = (on: boolean) =>
  cn('rounded-full border px-3 py-1.5 text-sm transition-colors', on ? 'border-brand-2 bg-brand-2/10 font-medium' : 'text-muted-foreground hover:text-foreground')

/** Huge full-screen phrases to show to someone, with an optional spoken version. */
export default function PapanPesan() {
  const t = useT()
  const [init] = useState(load)
  const [customs, setCustoms] = useState<Custom[]>(init.customs)
  const [contrast, setContrast] = useState(init.contrast)
  const [lang, setLang] = useState(init.lang)
  const [shown, setShown] = useState<Shown | null>(null)
  const [draft, setDraft] = useState('')
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([])

  useEffect(() => localStorage.setItem(KEY, JSON.stringify({ customs, contrast, lang })), [customs, contrast, lang])
  useWakeLock(shown !== null)

  useEffect(() => {
    if (!('speechSynthesis' in window)) return
    const read = () => setVoices(window.speechSynthesis.getVoices())
    read()
    window.speechSynthesis.addEventListener('voiceschanged', read)
    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', read)
      window.speechSynthesis.cancel()
    }
  }, [])

  const textOf = (s: Shown) => (s.custom ? s.custom.text : s.phrase!.text[lang])
  const langOf = (s: Shown) => (s.custom ? s.custom.lang : lang)
  const speechTag = (code: string) => LANGS.find((l) => l.code === code)?.speech ?? 'en-US'
  const canSpeak = (code: string) => voiceFor(voices, speechTag(code)) !== null

  const speak = (s: Shown) => {
    const synth = window.speechSynthesis
    const tag = speechTag(langOf(s))
    const u = new SpeechSynthesisUtterance(textOf(s))
    u.lang = tag
    const v = voiceFor(voices, tag)
    if (v) u.voice = v
    synth.cancel()
    synth.speak(u)
  }

  const close = () => {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel()
    setShown(null)
  }
  useEffect(() => {
    if (!shown) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [shown])

  const add = () => {
    const text = draft.trim()
    if (!text) return
    setCustoms((c) => [...c, { id: Math.random().toString(36).slice(2, 9), text: text.slice(0, 200), lang }])
    setDraft('')
  }

  const text = shown ? textOf(shown) : ''
  const rtl = shown ? !!LANGS.find((l) => l.code === langOf(shown))?.rtl : false
  const { box, size } = useFit(text, shown !== null)
  const hasSynth = typeof window !== 'undefined' && 'speechSynthesis' in window

  return (
    <div className="space-y-6">
      <section className="space-y-2">
        <p className="text-sm font-medium">{t('Bahasa yang ditampilkan', 'Language to show')}</p>
        <div className="flex flex-wrap gap-2">
          {LANGS.map((l) => (
            <button key={l.code} type="button" className={chip(lang === l.code)} aria-pressed={lang === l.code} onClick={() => setLang(l.code)} lang={l.code}>
              {l.name}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-2 pt-1 text-sm">
          <input type="checkbox" checked={contrast} onChange={(e) => setContrast(e.target.checked)} className="size-4" />
          {t('Kontras tinggi (kuning di atas hitam)', 'High contrast (yellow on black)')}
        </label>
      </section>

      <section className="space-y-2">
        <p className="text-sm font-medium">{t('Ketuk frasa untuk menampilkannya penuh satu layar', 'Tap a phrase to show it full screen')}</p>
        <ul className="grid gap-2 sm:grid-cols-2">
          {PHRASES.map((p) => (
            <li key={p.id}>
              <button
                type="button"
                onClick={() => setShown({ key: p.id, phrase: p })}
                lang={lang}
                dir={LANGS.find((l) => l.code === lang)?.rtl ? 'rtl' : 'ltr'}
                className="w-full rounded-xl border bg-muted/40 px-4 py-3 text-left text-base font-medium hover:border-brand-2"
              >
                {p.text[lang]}
              </button>
            </li>
          ))}
          {customs.map((c) => (
            <li key={c.id} className="flex items-stretch gap-1">
              <button
                type="button"
                onClick={() => setShown({ key: c.id, custom: c })}
                lang={c.lang}
                className="min-w-0 flex-1 rounded-xl border border-dashed bg-muted/40 px-4 py-3 text-left text-base font-medium hover:border-brand-2"
              >
                {c.text}
              </button>
              <button type="button" onClick={() => setCustoms((cs) => cs.filter((x) => x.id !== c.id))} className="rounded-xl border px-3 text-muted-foreground hover:text-destructive" aria-label={t('Hapus frasa', 'Delete phrase')}>
                <Trash2 className="size-4" />
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-2 rounded-xl border bg-muted/40 p-4">
        <p className="text-sm font-medium">{t('Tambah frasa sendiri', 'Add your own phrase')}</p>
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            value={draft}
            maxLength={200}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && add()}
            placeholder={t('mis. Saya alergi kacang dan udang', 'e.g. I am allergic to peanuts and shrimp')}
            aria-label={t('Frasa baru', 'New phrase')}
            className="w-full rounded-lg border bg-background px-3 py-2 text-base text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
          <Button onClick={add} disabled={!draft.trim()} className="shrink-0">
            <Plus /> {t('Tambah', 'Add')}
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">
          {t('Frasa dianggap ditulis dalam bahasa yang sedang dipilih di atas (menentukan suaranya). Disimpan di perangkat ini saja.', 'The phrase is taken to be written in the language selected above (this decides the voice). Kept on this device only.')}
        </p>
      </section>

      <p className="text-xs text-muted-foreground">
        {t(
          'Terjemahan singkat dan sederhana; kalau kamu menguasai bahasanya, cek dulu sebelum mengandalkannya. Suara bacaan memakai suara bawaan perangkat (Web Speech): bahasa yang suaranya tidak terpasang tetap tampil sebagai teks. Layar dijaga menyala selama frasa ditampilkan. Ini bukan pengganti nomor darurat: telepon 112.',
          'Translations are short and plain; if you know the language, check before relying on it. Speech uses the device’s own voices (Web Speech): a language with no voice installed is still shown as text. The screen stays on while a phrase is shown. This does not replace the emergency number: call 112.',
        )}
      </p>

      {shown && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t('Pesan layar penuh', 'Full-screen message')}
          className={cn('fixed inset-0 z-[100] flex flex-col gap-2 p-3 pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))]', contrast ? 'bg-black text-yellow-300' : 'bg-background text-foreground')}
        >
          <div className="flex shrink-0 flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {!shown.custom &&
                LANGS.map((l) => (
                  <button key={l.code} type="button" onClick={() => setLang(l.code)} aria-pressed={lang === l.code} className={cn('rounded-full border border-current px-2.5 py-1 text-xs', lang === l.code ? 'font-bold underline' : 'opacity-60')}>
                    {l.name}
                  </button>
                ))}
            </div>
            <div className="flex items-center gap-2">
              {hasSynth && (
                <Button size="sm" variant="outline" className={contrast ? 'border-yellow-300 bg-transparent text-yellow-300' : ''} disabled={!canSpeak(langOf(shown))} onClick={() => speak(shown)} title={canSpeak(langOf(shown)) ? undefined : t('Suara bahasa ini tidak ada di perangkat', 'No voice for this language on the device')}>
                  <Volume2 /> {t('Bacakan', 'Read aloud')}
                </Button>
              )}
              <Button size="sm" variant="outline" className={contrast ? 'border-yellow-300 bg-transparent text-yellow-300' : ''} onClick={close}>
                <X /> {t('Tutup', 'Close')}
              </Button>
            </div>
          </div>
          <div ref={box} lang={langOf(shown)} dir={rtl ? 'rtl' : 'ltr'} style={{ fontSize: size }} className="flex min-h-0 flex-1 items-center justify-center overflow-hidden text-center font-bold leading-tight [overflow-wrap:anywhere]">
            <span>{text}</span>
          </div>
          {hasSynth && !canSpeak(langOf(shown)) && <p className="shrink-0 text-center text-xs opacity-70">{t('Tidak ada suara untuk bahasa ini di perangkat; teks tetap bisa ditunjukkan.', 'No voice for this language on this device; the text can still be shown.')}</p>}
        </div>
      )}
    </div>
  )
}
