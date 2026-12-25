# @chalidade/catatan-keuangan

A money diary for any website: one `<script>` tag, one element. Income and spending by category and wallet, a monthly budget per category with a warning when it is passed, the last six months as a chart, photos of receipts, and export to Excel or a printable report. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Money Diary](https://lab.covatom.com/catatan-keuangan/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/catatan-keuangan@0/dist/element.js"></script>

<money-diary></money-diary>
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
money-diary {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/catatan-keuangan
```

```js
import '@chalidade/catatan-keuangan/element' // registers <money-diary>
```

In React, `<money-diary theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { summarize, walletBalances, lastMonths, parseReceipt } from '@chalidade/catatan-keuangan'

const entries = [
  { id: '1', createdAt: 0, date: '2027-01-05', type: 'in', amount: 5000000, category: 'Salary', wallet: 'Bank account', note: '' },
  { id: '2', createdAt: 0, date: '2027-01-06', type: 'out', amount: 85000, category: 'Groceries', wallet: 'Cash', note: '' },
]
summarize(entries)                // { income: 5000000, spending: 85000, byCategory: Map { 'Groceries' => 85000 } }
walletBalances(entries)           // Map { 'Bank account' => 5000000, 'Cash' => -85000 }
lastMonths(entries, '2027-01', 2)
// [{ month: '2026-12', income: 0, spending: 0 }, { month: '2027-01', income: 5000000, spending: 85000 }]

// Text you already have from a receipt (rupiah, day first):
parseReceipt('TOKO MAKMUR\n04/01/2027\nAQUA 600ML 2 3.500 7.000\nTOTAL 7.000')
// { store: 'TOKO MAKMUR', date: '2027-01-04', total: 7000, items: [{ name: 'AQUA 600ML', amount: 7000 }], text: '…' }
```

Amounts are in Indonesian rupiah. The element straightens and attaches a photo of a receipt; reading the amount out of the photo is only on lab.covatom.com, because the text reader would add 12 MB. Data is kept in the visitor's IndexedDB, on their device only, with backup to a file.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
