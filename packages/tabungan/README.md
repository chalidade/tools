# @chalidade/tabungan

A savings and deposit calculator for any website: one `<script>` tag, one element. Enter a starting balance, a monthly top-up, the interest rate and the years, and see the final balance, interest earned (after the 20% Indonesian interest tax, optional) and a year-by-year table; or enter a target and get the monthly saving it needs. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Savings Calculator](https://lab.covatom.com/tabungan/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/tabungan@0/dist/element.js"></script>

<savings-calculator></savings-calculator>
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
savings-calculator {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/tabungan
```

```js
import '@chalidade/tabungan/element' // registers <savings-calculator>
```

In React, `<savings-calculator theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { project, monthlyForTarget } from '@chalidade/tabungan'

const r = project({ initial: 10_000_000, monthly: 1_000_000, ratePct: 5, years: 10, freq: 12, tax: true })
// { balance: 162158132.…, deposited: 130000000, interest: 32158132.…, rows: [10 yearly rows] }
r.rows[0] // { year: 1, deposited: 22000000, interest: 629878.30…, balance: 22629878.30… }

monthlyForTarget(100_000_000, 0, 5, 5, 12, true) // 1508318.87…: save this much a month for 5 years
```

`freq` is how many times a year interest is added (12 monthly, 4 quarterly, 1 yearly). With `tax: true` the interest is cut by `TAX_RATE` (20%) before it compounds. `project` returns `null` for empty or impossible input; `MAX_YEARS` is 100. Amounts are plain numbers in any currency.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
