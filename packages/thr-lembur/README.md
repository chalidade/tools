# @chalidade/thr-lembur

An Indonesian THR (religious holiday allowance) and overtime pay calculator for any website: one `<script>` tag, one element. THR is one month's wage after 12 months of service, prorated from 1 month; overtime uses the hourly wage (monthly ÷ 173) and the legal multipliers for working days, rest days and public holidays, on a 5- or 6-day week, shown step by step. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [THR & Overtime Calculator](https://lab.covatom.com/thr-lembur/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/thr-lembur@0/dist/element.js"></script>

<thr-overtime-calculator></thr-overtime-calculator>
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
thr-overtime-calculator {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/thr-lembur
```

```js
import '@chalidade/thr-lembur/element' // registers <thr-overtime-calculator>
```

In React, `<thr-overtime-calculator theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { thr, hourlyWage, overtimeDay, tiers } from '@chalidade/thr-lembur'

thr(5_000_000, 6) // { amount: 2500000, fraction: 0.5, prorated: true }
hourlyWage(5_190_000) // 30000

overtimeDay(5_190_000, 'weekday', 5, 3)
// { steps: [{ hours: 1, mult: 1.5, pay: 45000 }, { hours: 2, mult: 2, pay: 120000 }], pay: 165000 }
```

`DayType` is `weekday`, `holiday` (rest day or public holiday) or `holidayShort` (a public holiday on the short day of a 6-day week). `tiers(day, weekDays)` gives the multiplier steps. Rules from Permenaker 6/2016 and PP 35/2021 as of `RULES_AS_OF`; a company agreement may give more.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
