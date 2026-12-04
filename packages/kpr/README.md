# @chalidade/kpr

A mortgage calculator for any website: one `<script>` tag, one element. Fixed rate for the first years, then a floating rate, the monthly payment for both periods, total interest, a yearly table you can download as CSV, and the highest home price a monthly income can carry. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [KPR / Mortgage Calculator](https://lab.covatom.com/kpr/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/kpr@0/dist/element.js"></script>

<mortgage-calculator></mortgage-calculator>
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
mortgage-calculator {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/kpr
```

```js
import '@chalidade/kpr/element' // registers <mortgage-calculator>
```

In React, `<mortgage-calculator theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { buildMortgage, maxPrice, mortgageCsv } from '@chalidade/kpr'

const m = buildMortgage({ price: 500_000_000, downPct: 20, years: 15, fixedRate: 5, fixedYears: 3, floatRate: 11 })
// { down, loan, rows, years, fixedPayment, floatPayment, totalInterest, totalPaid }

const csv = mortgageCsv(m.rows) // one row per month
```

`buildMortgage` returns `null` for input it cannot compute (no loan left, zero years). Terms go up to `MAX_YEARS` (40).

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
