# @chalidade/token-listrik

A PLN prepaid electricity token calculator for any website: one `<script>` tag, one element. Pick the tariff class and the amount you pay, and see the kWh you get after the admin fee, street-lighting tax (PPJ) and VAT where it applies, plus how many days it lasts at your daily use. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [PLN Token Calculator](https://lab.covatom.com/token-listrik/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/token-listrik@0/dist/element.js"></script>

<pln-token-calculator></pln-token-calculator>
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
pln-token-calculator {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/token-listrik
```

```js
import '@chalidade/token-listrik/element' // registers <pln-token-calculator>
```

In React, `<pln-token-calculator theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { GOLONGAN, tokenKwh, daysLeft, DEFAULT_PPJ } from '@chalidade/token-listrik'

const g = GOLONGAN.find((g) => g.id === 'r1-1300') // { rate: 1444.7, ppn: false, … }
const r = tokenKwh({ amount: 100000, admin: 2500, rate: g.rate, ppjPct: DEFAULT_PPJ, ppnPct: 0 })
// { net: 97500, energy: 94660.19…, ppj: 2839.80…, ppn: 0, kwh: 65.52 }
daysLeft(r.kwh, 5) // 13.1 days at 5 kWh a day
```

Tariffs are PLN's as of `TARIF_AS_OF` (2025-03-01); VAT (`PPN_RATE`, 11%) applies only to classes with `ppn: true`. PPJ varies by region (`DEFAULT_PPJ` is 3%). kWh is rounded down to 2 decimals like a real token. An estimate: the token's printed kWh is what counts.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
