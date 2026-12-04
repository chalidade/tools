# @chalidade/weton

A Javanese calendar for any website: one `<script>` tag, one element. Pick a date to get its weton (day + pasaran), neptu, wuku and Javanese date, or pick a weton to list the next dates it falls on. A calendar only: no fortune-telling. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Weton Calculator](https://lab.covatom.com/weton/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/weton@0/dist/element.js"></script>

<weton-calculator></weton-calculator>
```

### Attributes

| Attribute | Value | Default |
| --- | --- | --- |
| `theme` | `auto` (follows the system), `light`, `dark` | `auto` |
| `lang` | `en` or `id`, the UI language | the visitor's browser language |

### Colors

The element uses Shadow DOM, so your site's CSS can't break it (and vice versa).
Change its accent colors with CSS variables:

```css
weton-calculator {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/weton
```

```js
import '@chalidade/weton/element' // registers <weton-calculator>
```

In React, `<weton-calculator theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { wetonOf, tanggalJawa, findWeton, jdn, fromJdn, HARI, PASARAN, BULAN_JAWA } from '@chalidade/weton'

const w = wetonOf(1945, 8, 17) // { hari: 5, pasaran: 0, neptu: 11, wuku: 22, … }
`${HARI[w.hari][0]} ${PASARAN[w.pasaran]}` // "Jumat Legi"
tanggalJawa(1945, 8, 17) // { day: 9, month: 8, year: 1876 }: 9 Pasa 1876

findWeton(5, 4, jdn(2026, 12, 2), 2).map(fromJdn) // the next two Jumat Kliwon
// [{ y: 2026, m: 12, d: 4 }, { y: 2027, m: 1, d: 8 }]
```

Days are indexed Sunday = 0 (`HARI` holds Indonesian and English names), pasaran Legi = 0. Months in `tanggalJawa` are 0-based indexes into `BULAN_JAWA`.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
