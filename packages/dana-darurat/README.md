# @chalidade/dana-darurat

An emergency fund and retirement planner for any website: one `<script>` tag, one element. See how big an emergency fund to keep for a single person, a couple or a family, how many months your savings take to get there, and how much a month to put away for the retirement you want, with inflation and investment returns. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Emergency Fund & Retirement Planner](https://lab.covatom.com/dana-darurat/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/dana-darurat@0/dist/element.js"></script>

<emergency-fund-planner></emergency-fund-planner>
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
emergency-fund-planner {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/dana-darurat
```

```js
import '@chalidade/dana-darurat/element' // registers <emergency-fund-planner>
```

In React, `<emergency-fund-planner theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { EMERGENCY_MONTHS, monthsToReach, pension } from '@chalidade/dana-darurat'

EMERGENCY_MONTHS.married // [6, 9]: months of expenses to keep
monthsToReach(30_000_000, 5_000_000, 2_000_000, 4) // 13 months, saving 2 million a month at 4%

pension({ age: 30, retireAge: 55, untilAge: 80, expense: 8_000_000, inflationPct: 4, growPct: 7, payoutPct: 4, saved: 50_000_000 })
// { years: 25, expenseAtRetire: 21326690.65…, fund: 6341528928.84…, monthly: 7474965.57…, savedGrows: 286270910.46… }
```

`expense` is today's monthly spending; `growPct` is the yearly return while saving and `payoutPct` the return on the fund after retiring, until `untilAge`. `monthly` is what to invest each month from now. `monthsToReach` returns `null` when the target can never be reached; `pension` returns `null` for impossible input. Amounts are plain numbers in any currency.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
