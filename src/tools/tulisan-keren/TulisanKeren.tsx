import { useState } from 'react'
import { CopyButton } from '@/components/tool/CopyButton'
import { useLang, useT } from '@/lib/i18n'
import { pageUrl } from '@/lib/route'
import { STYLES } from './styles'

export default function TulisanKeren() {
  const t = useT()
  const lang = useLang()
  const [text, setText] = useState('')
  const input = text || t('Tulisan Keren 2026', 'Fancy Text 2026')
  return (
    <div className="space-y-6">
      <textarea
        autoFocus
        rows={3}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={t('Ketik teks di sini…', 'Type your text here…')}
        className="w-full rounded-xl border bg-background p-3 text-base"
        aria-label={t('Teks', 'Text')}
      />
      <ul className="grid gap-2 sm:grid-cols-2">
        {STYLES.map((s) => {
          const out = s.convert(input)
          return (
            <li key={s.id} className="flex items-center justify-between gap-3 rounded-xl border bg-card px-3 py-2">
              <div className="min-w-0">
                <p className="font-mono text-[11px] text-muted-foreground">{t(...s.label)}</p>
                <p className="truncate text-lg">{out}</p>
              </div>
              <CopyButton text={out} variant="outline" />
            </li>
          )
        })}
      </ul>
      <p className="text-xs text-muted-foreground">
        {t(
          'Huruf ini adalah karakter Unicode terpisah, bukan gaya huruf, jadi pembaca layar dan pencarian mungkin tidak membacanya sebagai huruf biasa. Pakai secukupnya, misalnya untuk nama atau satu baris bio. ',
          "These are separate Unicode characters, not styling, so screen readers and search may not read them as normal letters. Use them sparingly, e.g. for a name or one line of a bio. ",
        )}
        <a className="text-brand-2 hover:underline" href={pageUrl('caption', lang)}>
          {t('Hitung karakter caption', 'Count caption characters')}
        </a>
      </p>
    </div>
  )
}
