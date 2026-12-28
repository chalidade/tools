# @chalidade/rab-sederhana

A construction cost estimate for any website: one `<script>` tag, one element. Work items in groups, quantity times unit price, overhead and VAT, then an Excel file or a printed page. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Simple Bill of Quantities](https://lab.covatom.com/rab-sederhana/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/rab-sederhana@0/dist/element.js"></script>

<bill-of-quantities></bill-of-quantities>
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
bill-of-quantities {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/rab-sederhana
```

```js
import '@chalidade/rab-sederhana/element' // registers <bill-of-quantities>
```

In React, `<bill-of-quantities theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { itemTotal, sectionTotal, totals, roman } from '@chalidade/rab-sederhana'

const masonry = {
  id: 'a',
  name: 'Masonry',
  items: [
    { id: '1', name: 'Half-brick wall', unit: 'm²', qty: '85', price: '165000' },
    { id: '2', name: 'Plaster', unit: 'm²', qty: '170,5', price: '75.000' },
  ],
}
itemTotal(masonry.items[1]) // 12787500
sectionTotal(masonry)       // 26812500
totals([masonry], { overhead: 10, vat: 11 })
// { subtotal: 26812500, overhead: 2681250, vat: 3244312.5, total: 32738062.5, rounded: 32739000 }
roman(4)                    // 'IV'
```

`qty` and `price` are strings as typed: `1,5`, `1.5` and `75.000` are all understood, and an empty or invalid one counts as 0. `overhead` and `vat` are percentages; `rounded` goes up to the next thousand. The element shows amounts in rupiah and keeps the estimate in the visitor's `localStorage`. The starting prices are only an illustration.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
