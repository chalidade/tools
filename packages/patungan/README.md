# @chalidade/patungan

A bill splitter for any website: one `<script>` tag, one element. Split a bill equally or item by item (shared items split among the people who had them), add the service charge and tax in proportion, round each share up to the nearest 100, 500 or 1,000, and copy or share the summary. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Bill Splitter](https://lab.covatom.com/patungan/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/patungan@0/dist/element.js"></script>

<bill-splitter></bill-splitter>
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
bill-splitter {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/patungan
```

```js
import '@chalidade/patungan/element' // registers <bill-splitter>
```

In React, `<bill-splitter theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { splitBill, summaryText, apportion } from '@chalidade/patungan'

const people = [{ id: 1, name: 'Ani' }, { id: 2, name: 'Budi' }, { id: 3, name: 'Cici' }]
const s = splitBill({ mode: 'equal', people, items: [], equalTotal: 250000, servicePct: 5, taxPct: 10, rounding: 1000 })
s.grand // 288750
s.shares.map((x) => x.total) // [97000, 97000, 97000]
s.extra // 2250, left over after rounding up

apportion(100, [1, 1, 1]) // [34, 33, 33]: whole amounts that add up exactly
summaryText(s, { title: 'Dinner', rp: (n) => `Rp${n}`, labels: { subtotal: 'Subtotal', service: 'Service', tax: 'Tax', total: 'Total', extra: 'Extra', each: 'each' } })
```

In `items` mode, each item has a `price` and `who`, the ids of the people who shared it (empty means everyone); `equalTotal` is ignored. `splitBill` returns `null` when there is nobody to split between. `rounding` is `'exact'`, `100`, `500` or `1000`.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
