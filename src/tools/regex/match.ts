export interface RegexJob {
  pattern: string
  flags: string
  text: string
  replace: string | null
}
export interface RegexMatch {
  index: number
  text: string
  groups: (string | undefined)[]
  named: Record<string, string | undefined> | null
}
export type RegexReply = { matches: RegexMatch[]; capped: boolean; replaced: string | null } | { error: string }

const MAX = 2000

/** All matches (at most 2000) and the replaced text. A pattern that backtracks forever blocks the caller: run it in a worker you can kill. */
export function runRegex({ pattern, flags, text, replace }: RegexJob): RegexReply {
  let re: RegExp
  try {
    re = new RegExp(pattern, flags.includes('g') ? flags : flags + 'g')
  } catch (err) {
    return { error: err instanceof Error ? err.message : String(err) }
  }
  const matches: RegexMatch[] = []
  let capped = false
  for (const m of text.matchAll(re)) {
    if (matches.length >= MAX) {
      capped = true
      break
    }
    matches.push({ index: m.index, text: m[0], groups: m.slice(1), named: m.groups ? { ...m.groups } : null })
    // Without "g" only the first match counts.
    if (!flags.includes('g')) break
  }
  const replaced = replace === null ? null : text.replace(new RegExp(pattern, flags), replace)
  return { matches, capped, replaced }
}

/** The name of each capture group in order (undefined for unnamed ones), read from the pattern itself. */
export function groupNames(pattern: string): (string | undefined)[] {
  const names: (string | undefined)[] = []
  let inClass = false
  for (let i = 0; i < pattern.length; i++) {
    const c = pattern[i]
    if (c === '\\') i++
    else if (inClass) inClass = c !== ']'
    else if (c === '[') inClass = true
    else if (c === '(') {
      if (pattern[i + 1] !== '?') names.push(undefined)
      else {
        const named = /^\?<([A-Za-z_$][\w$]*)>/.exec(pattern.slice(i + 1))
        if (named) names.push(named[1])
      }
    }
  }
  return names
}
