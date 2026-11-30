import { useState } from 'react'
import { ArrowDownUp, Download } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { CopyButton } from '@/components/tool/CopyButton'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { Segmented } from '@/components/tool/Segmented'
import { TextFileButton } from '@/components/tool/TextFileButton'
import { downloadBlob } from '@/lib/download'
import { useT } from '@/lib/i18n'
import { useRoute } from '@/lib/route'
import { jsonToXml, xmlToJson } from './convert'

const area =
  'w-full resize-y rounded-xl border bg-background p-3 font-mono text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring'

export default function JsonXml() {
  const t = useT()
  const route = useRoute()
  const [toJson, setToJson] = useState(route.slug !== 'json-to-xml')
  const [input, setInput] = useState('')
  const [indent, setIndent] = useState(2)
  const [typed, setTyped] = useState(true)

  let out = ''
  let error = ''
  if (input.trim()) {
    try {
      out = toJson ? xmlToJson(input, { typed, indent }) : jsonToXml(input, { indent, root: 'root' })
    } catch (e) {
      error = e instanceof Error ? e.message : String(e)
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end gap-4">
        <Segmented
          label={t('Arah', 'Direction')}
          value={toJson ? 'json' : 'xml'}
          onChange={(v) => setToJson(v === 'json')}
          options={[
            { value: 'json', label: 'XML → JSON' },
            { value: 'xml', label: 'JSON → XML' },
          ]}
        />
        <Segmented
          label={t('Indentasi', 'Indent')}
          value={indent}
          onChange={setIndent}
          options={[
            { value: 2, label: '2' },
            { value: 4, label: '4' },
            { value: 0, label: t('Satu baris', 'One line') },
          ]}
        />
        {toJson && (
          <label className="flex items-center gap-2 pb-1.5 text-sm">
            <input type="checkbox" checked={typed} onChange={(e) => setTyped(e.target.checked)} className="size-4 accent-primary" />
            {t('Angka & true/false jadi tipe aslinya', 'Numbers & true/false get their own type')}
          </label>
        )}
      </div>
      <div className="space-y-2">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          rows={10}
          spellCheck={false}
          aria-label={t('Masukan', 'Input')}
          placeholder={toJson ? '<buku id="7">\n  <judul>Laut Bercerita</judul>\n  <tag>novel</tag>\n  <tag>sejarah</tag>\n</buku>' : '{"buku": {"@id": 7, "judul": "Laut Bercerita", "tag": ["novel", "sejarah"]}}'}
          className={area}
        />
        <div className="flex flex-wrap gap-2">
          <TextFileButton accept={toJson ? '.xml,text/xml,application/xml' : '.json,application/json'} onText={setInput} />
          <Button
            variant="outline"
            size="sm"
            disabled={!out}
            onClick={() => {
              setInput(out)
              setToJson(!toJson)
            }}
          >
            <ArrowDownUp />
            {t('Pakai hasil sebagai masukan', 'Use result as input')}
          </Button>
        </div>
      </div>
      {error && <ErrorNote message={error} />}
      {out && (
        <div className="space-y-2">
          <textarea readOnly value={out} rows={10} aria-label={t('Hasil', 'Result')} className={area} />
          <div className="flex flex-wrap gap-2">
            <CopyButton text={out} variant="outline" />
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                downloadBlob(new Blob([out], { type: toJson ? 'application/json' : 'application/xml' }), toJson ? 'data.json' : 'data.xml')
              }
            >
              <Download />
              {t('Unduh', 'Download')} {toJson ? '.json' : '.xml'}
            </Button>
          </div>
        </div>
      )}
      <p className="text-xs text-muted-foreground">
        {t(
          'Atribut XML jadi kunci "@nama", teks di samping elemen anak jadi "#text", dan elemen yang berulang jadi array. Arah sebaliknya memakai aturan yang sama.',
          'XML attributes become "@name" keys, text next to child elements becomes "#text", and repeated elements become arrays. The other direction uses the same rules.',
        )}
      </p>
    </div>
  )
}
