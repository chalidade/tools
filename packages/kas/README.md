# @chalidade/kas

A cash book for any website: one `<script>` tag, one element. For a class, a neighbourhood or an office: tick who paid their dues each month or week, record money in and out, run fair arisan (rotating savings) draws, and share the report through WhatsApp, as an image, in print or in Excel. **Everything runs in the visitor's browser** and nothing is sent anywhere by itself. The WhatsApp button opens WhatsApp with the report filled in; the visitor sends it.

This is the [Group Cash Book](https://lab.covatom.com/kas/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/kas@0/dist/element.js"></script>

<group-cash-book></group-cash-book>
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
group-cash-book {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/kas
```

```js
import '@chalidade/kas/element' // registers <group-cash-book>
```

In React, `<group-cash-book theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { totals, periodKey, shiftPeriod, periodLabel, report } from '@chalidade/kas'

const fund = {
  id: '1', createdAt: 0, name: 'Class fund', kind: 'kas', members: ['Ani', 'Budi', 'Citra'], dues: 20000, period: 'bulan',
  paid: { '2027-01': ['Ani', 'Citra'] },
  cash: [{ id: 'c', date: '2027-01-09', type: 'out', amount: 15000, note: 'Markers' }],
  draws: [],
}
totals(fund)                                // { dues: 40000, cashIn: 0, cashOut: 15000, balance: 25000 }
periodKey('minggu', new Date(2027, 0, 1))   // '2026-W53': weeks follow ISO 8601
shiftPeriod('bulan', '2027-01', -1)         // '2026-12'
periodLabel('bulan', '2027-01', 'en-US')    // 'January 2027'

// A text report; the last argument picks the language from [Indonesian, English]
report(fund, '2027-01', 'en-US', (n) => `Rp ${n.toLocaleString('id-ID')}`, (id, en) => en)
```

`kind` is `'kas'` (cash fund) or `'arisan'`; `period` is `'bulan'` (month) or `'minggu'` (week). Amounts are in Indonesian rupiah. Data is kept in the visitor's IndexedDB, on their device only, with backup to a file.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
