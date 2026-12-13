# @chalidade/pajak-umkm

A small-business tax calculator for any website: one `<script>` tag, one element. Enter monthly turnover and see the final 0.5% UMKM income tax (PP 55/2022) month by month, including the first Rp500 million of the year that individuals pay nothing on, and add or split VAT (PPN) on a price. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Small Business Tax Calculator](https://lab.covatom.com/pajak-umkm/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/pajak-umkm@0/dist/element.js"></script>

<small-business-tax-calculator></small-business-tax-calculator>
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
small-business-tax-calculator {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/pajak-umkm
```

```js
import '@chalidade/pajak-umkm/element' // registers <small-business-tax-calculator>
```

In React, `<small-business-tax-calculator theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { umkmYear, addVat, splitVat } from '@chalidade/pajak-umkm'

const y = umkmYear(Array(12).fill(60_000_000), 'individual')
y.tax  // 1100000: tax only starts in September, once the year passes Rp500 million
y.rows[8] // { month: 9, omzet: 60000000, cumulative: 540000000, taxable: 40000000, tax: 200000 }
y.overCeiling // false (the scheme ends above Rp4.8 billion a year)

addVat(100_000, 11)   // { base: 100000, vat: 11000, total: 111000 }
splitVat(111_000, 11) // { base: 100000, vat: 11000, total: 111000 } (floating point: round for display)
```

`umkmYear(omzet, payer, ratePct?, free?)` takes up to 12 monthly amounts; companies (`'company'`) get no tax-free band. `UMKM_RATE`, `UMKM_CEILING`, `UMKM_FREE_INDIVIDUAL` and `VAT_PRESETS` hold the rules as of `TAX_AS_OF`. This is an estimate, not tax advice.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
