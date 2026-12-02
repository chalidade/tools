import { tr } from '@/lib/i18n'

export type YamlLib = typeof import('yaml')

/** Line and column of a JSON.parse error, from the "position N" in its message. */
function jsonErrorAt(text: string, message: string) {
  const pos = /position (\d+)/.exec(message)
  if (!pos) return message
  const before = text.slice(0, Number(pos[1]))
  const line = before.split('\n').length
  const col = Number(pos[1]) - before.lastIndexOf('\n')
  return tr(`Baris ${line}, kolom ${col}: ${message}`, `Line ${line}, column ${col}: ${message}`)
}

export function convert(lib: YamlLib, input: string, toJson: boolean, indent: number) {
  if (toJson) {
    // Several documents separated by "---" become an array.
    const docs = lib.parseAllDocuments(input, { prettyErrors: true })
    const list = Array.isArray(docs) ? docs : [docs]
    for (const d of list) {
      const err = d.errors[0]
      if (err) {
        const at = err.linePos?.[0]
        throw new Error(at ? tr(`Baris ${at.line}, kolom ${at.col}: `, `Line ${at.line}, column ${at.col}: `) + err.message.split('\n')[0].replace(/ at line \d+, column \d+:?$/, '') : err.message)
      }
    }
    const values = list.map((d) => d.toJS({ maxAliasCount: 1000 }))
    return { out: JSON.stringify(values.length === 1 ? values[0] : values, null, indent || undefined), docs: list.length }
  }
  let data: unknown
  try {
    data = JSON.parse(input)
  } catch (e) {
    throw new Error(jsonErrorAt(input, e instanceof Error ? e.message : String(e)))
  }
  return { out: lib.stringify(data, { indent: indent || 2, lineWidth: 0 }), docs: 1 }
}

/** YAML (several documents split by "---" become an array) to JSON text. Indent 0 = one line. */
export async function yamlToJson(input: string, indent = 2) {
  return convert(await import('yaml'), input, true, indent)
}

/** JSON text to YAML. */
export async function jsonToYaml(input: string, indent = 2) {
  return convert(await import('yaml'), input, false, indent)
}
