import type { Config } from 'svgo/browser'

export type Preset = 'safe' | 'aggressive'

/** "Safe" keeps the viewBox and ids so the file still looks and scripts the same; "aggressive" also shortens ids and rounds to 1 decimal. */
export function svgoConfig(preset: Preset, precision: number): Config {
  const base = preset === 'safe' ? { cleanupIds: false } : {}
  return {
    multipass: true,
    floatPrecision: preset === 'safe' ? Math.max(precision, 3) : precision,
    plugins: [
      { name: 'preset-default', params: { overrides: base } },
      ...(preset === 'aggressive' ? (['removeDimensions'] as const) : []),
    ] as Config['plugins'],
  }
}

export const toDataUri = (svg: string) =>
  'data:image/svg+xml,' +
  encodeURIComponent(svg.replace(/"/g, "'"))
    .replace(/%20/g, ' ')
    .replace(/%3D/g, '=')
    .replace(/%3A/g, ':')
    .replace(/%2F/g, '/')
    .replace(/%22/g, "'")

const ATTRS: Record<string, string> = {
  class: 'className',
  'xlink:href': 'xlinkHref',
  'xml:space': 'xmlSpace',
  'clip-path': 'clipPath',
  'clip-rule': 'clipRule',
  'fill-rule': 'fillRule',
  'fill-opacity': 'fillOpacity',
  'stroke-width': 'strokeWidth',
  'stroke-linecap': 'strokeLinecap',
  'stroke-linejoin': 'strokeLinejoin',
  'stroke-miterlimit': 'strokeMiterlimit',
  'stroke-dasharray': 'strokeDasharray',
  'stroke-dashoffset': 'strokeDashoffset',
  'stroke-opacity': 'strokeOpacity',
  'stop-color': 'stopColor',
  'stop-opacity': 'stopOpacity',
  'font-family': 'fontFamily',
  'font-size': 'fontSize',
  'font-weight': 'fontWeight',
  'text-anchor': 'textAnchor',
  'color-interpolation-filters': 'colorInterpolationFilters',
  'flood-color': 'floodColor',
  'flood-opacity': 'floodOpacity',
  'enable-background': 'enableBackground',
  'xmlns:xlink': 'xmlnsXlink',
}

/** SVG markup → a React component source (attributes camelCased, style strings to objects). */
export function toJsx(svg: string, name = 'Icon'): string {
  let out = svg.replace(/<\?xml[^>]*\?>/g, '').replace(/<!--[\s\S]*?-->/g, '').replace(/<!DOCTYPE[^>]*>/gi, '').trim()
  out = out.replace(/\s([a-zA-Z_:][-\w:.]*)=("[^"]*"|'[^']*')/g, (_m, attr: string, val: string) => {
    if (attr === 'style') {
      const body = val.slice(1, -1)
      const obj = body
        .split(';')
        .map((d) => d.trim())
        .filter(Boolean)
        .map((d) => {
          const i = d.indexOf(':')
          const k = d.slice(0, i).trim().replace(/-([a-z])/g, (_, c: string) => c.toUpperCase())
          return `${k}: ${JSON.stringify(d.slice(i + 1).trim())}`
        })
        .join(', ')
      return ` style={{ ${obj} }}`
    }
    return ` ${ATTRS[attr] ?? attr.replace(/^(data-|aria-)/, '$1').replace(/:([a-z])/g, (_, c: string) => c.toUpperCase())}=${val}`
  })
  out = out.replace(/<svg\b([^>]*)>/, '<svg$1 {...props}>')
  return `export default function ${name}(props) {\n  return (\n    ${out}\n  )\n}\n`
}

export const componentName = (file: string) => {
  const base = file.replace(/\.svg$/i, '').replace(/[^a-zA-Z0-9]+(.)?/g, (_, c: string | undefined) => (c ? c.toUpperCase() : ''))
  const n = base.charAt(0).toUpperCase() + base.slice(1)
  return /^[A-Z]/.test(n) ? n : 'Icon'
}
