export type Lib = typeof import('sql-formatter')
export type Dialect = 'sql' | 'mysql' | 'postgresql' | 'sqlite' | 'transactsql' | 'bigquery'
export type Case = 'upper' | 'lower' | 'preserve'

/** Squeezes a query onto one line, keeping quoted text as it is and dropping comments. */
export function compact(sql: string) {
  const quoted = /('(?:[^']|'')*'|"(?:[^"]|"")*"|`[^`]*`|\[[^\]]*\])/
  return sql
    .split(quoted)
    .map((part, i) =>
      i % 2
        ? part
        : part
            .replace(/--[^\n]*|\/\*[\s\S]*?\*\//g, ' ')
            .replace(/\s+/g, ' ')
            .replace(/\( | \)| (?=[,;])/g, (m) => m.trim()),
    )
    .join('')
    .trim()
}

export interface SqlOptions {
  dialect?: Dialect
  keywordCase?: Case
  indent?: number
  /** One line, comments dropped. */
  compact?: boolean
}

export function formatWith(lib: Lib, sql: string, { dialect = 'sql', keywordCase = 'upper', indent = 2, compact: squeeze = false }: SqlOptions = {}) {
  const pretty = lib.format(sql, { language: dialect, keywordCase, tabWidth: indent, linesBetweenQueries: 1 })
  return squeeze ? compact(pretty) : pretty
}

/** Formats (or compacts) SQL; throws on a query the dialect cannot read. */
export async function formatSql(sql: string, options?: SqlOptions) {
  return formatWith(await import('sql-formatter'), sql, options)
}
